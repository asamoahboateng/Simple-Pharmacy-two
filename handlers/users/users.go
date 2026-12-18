package users

import (
	"context"
	"time"
	"uuid"

	permission "github.com/spatie/laravel-permission-go"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

// Row holds the fields shown for each user in resources/js/pages/Users/Index.tsx.
type Row struct {
	Uuid      uuid.UUID  `json:"uuid"`
	Initials  string     `json:"initials"`
	Name      string     `json:"name"`
	Email     string     `json:"email"`
	Roles     []string   `json:"roles"`
	IsAdmin   bool       `json:"is_admin"`
	DeletedAt *time.Time `json:"deleted_at"`
}

// Details holds the fields shown in resources/js/components/UserModal.tsx.
type Details struct {
	Row
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	CreatedAt       time.Time  `json:"created_at"`
}

func newRow(user *models.User, roles []string) Row {
	// A nil slice would reach the page as null rather than an empty list.
	if roles == nil {
		roles = []string{}
	}

	return Row{
		Uuid:      user.Uuid,
		Initials:  user.GetUserInitials(),
		Name:      user.Name,
		Email:     user.Email,
		Roles:     roles,
		IsAdmin:   user.IsAdmin,
		DeletedAt: user.DeletedAt,
	}
}

// Index lists every user, newest first (GET /users).
func Index(r *web.Request) *web.Response {
	users, err := model.Query[models.User]().Latest("created_at").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	roles, err := rolesByUser(r)
	if err != nil {
		return web.Fail(err)
	}

	rows := make([]Row, len(users))
	for i := range users {
		rows[i] = newRow(&users[i], roles[users[i].AuthIdentifier()])
	}

	return inertia.Render("Users/Index", inertia.Props{"users": rows})
}

// Show returns one user as JSON for the details modal (GET /users/{user:uuid}).
func Show(r *web.Request) *web.Response {
	user, err := model.FromRoute[models.User](r, "user")
	if err != nil {
		return web.Fail(err)
	}

	roles, err := user.RoleNames(r)
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(Details{
		Row:             newRow(&user, roles),
		EmailVerifiedAt: user.EmailVerifiedAt,
		CreatedAt:       user.CreatedAt,
	})
}

// rolesByUser maps user IDs to role names. It looks users up by role, so the
// number of queries doesn't grow with the number of users.
func rolesByUser(ctx context.Context) (map[string][]string, error) {
	roles, err := model.Query[permission.Role]().OrderBy("id").Get(ctx)
	if err != nil {
		return nil, err
	}

	names := map[string][]string{}
	for _, role := range roles {
		subjects, err := permission.From(ctx).AssignedToRole(ctx, permission.FromModel(role), role.GuardName, model.MorphName[models.User]())
		if err != nil {
			return nil, err
		}
		for _, subject := range subjects {
			names[subject.ID] = append(names[subject.ID], role.Name)
		}
	}

	return names, nil
}
