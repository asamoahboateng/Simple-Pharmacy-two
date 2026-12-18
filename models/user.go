package models

import (
	"context"
	"strconv"
	"strings"
	"time"
	"uuid"

	permission "github.com/spatie/laravel-permission-go"
	"go.laravel.com/auth"
	"go.laravel.com/str"
)

type User struct {
	ID              int64      `json:"id"`
	Uuid            uuid.UUID  `json:"uuid"`
	Name            string     `json:"name"`
	Slug            string     `json:"slug"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	IsAdmin         bool       `json:"is_admin" db:",default"`
	RememberToken   *string    `json:"-"`
	DeletedAt       *time.Time `json:"deleted_at"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func (u *User) Creating(ctx context.Context) error {
	if u.Uuid == uuid.Nil() {
		u.Uuid = uuid.NewV7()
	}
	if u.Slug == "" {
		u.Slug = str.Slug(u.Name)
	}

	return nil
}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}

func (u *User) GetUserInitials() string {
	if u == nil {
		return ""
	}

	initials := ""
	for _, part := range strings.Fields(u.Name) {
		initials += string([]rune(part)[:1])
	}

	return strings.ToUpper(initials)
}

// RoleNames returns the names of the user's roles, or an empty list for guests.
func (u *User) RoleNames(ctx context.Context) ([]string, error) {
	if u == nil {
		return []string{}, nil
	}

	grants, err := permission.For(ctx, u)
	if err != nil {
		return nil, err
	}

	return grants.RoleNames(ctx)
}
