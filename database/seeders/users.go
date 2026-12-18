package seeders

import (
	"context"
	"errors"
	"math/rand/v2"

	permission "github.com/spatie/laravel-permission-go"
	laravel "go.laravel.com"
	"go.laravel.com/db"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
)

// The roles created by the roles seeder, and the account that receives all of them.
const (
	adminRole       = "admin"
	staffRole       = "staff"
	superAdminEmail = "admin@mail.com"
)

// allRoles lists every role to create. Fake users get one of these at random.
var allRoles = []string{adminRole, staffRole}

// adminPermissions lists every permission granted to the admin role.
// Add a name here and rerun the roles seeder to create and grant it.
var adminPermissions = []string{
	// Dashboard
	"view dashboard",

	// Prescriptions
	"view prescriptions",
	"create prescriptions",
	"edit prescriptions",
	"delete prescriptions",
	"dispense prescriptions",

	// Point of sale
	"view sales",
	"create sales",
	"refund sales",

	// Stock
	"view stock",
	"receive stock",
	"adjust stock",

	// Reports and shift ledger
	"view reports",
	"view ledger",
	"manage ledger",

	// Users and roles
	"view users",
	"create users",
	"edit users",
	"delete users",
	"manage roles",
}

// users adds three fake users for development, each with a random role.
// Each run adds three more.
func users(ctx context.Context) error {
	// The roles must exist before they can be assigned.
	if err := laravel.CallSeeder(ctx, "roles"); err != nil {
		return err
	}

	created, err := factories.User.CreateMany(ctx, 3)
	if err != nil {
		return err
	}

	for i := range created {
		role := allRoles[rand.IntN(len(allRoles))]
		if err := permission.AssignRole(ctx, &created[i], permission.Name(role)); err != nil {
			return err
		}
	}

	return nil
}

// roles creates every role, grants the admin role its permissions, and assigns
// all roles to the super admin.
// It is safe to run more than once.
func roles(ctx context.Context) error {
	// Create any missing roles. "web" is the guard used for session logins.
	registrar := permission.From(ctx)
	for _, name := range allRoles {
		if _, err := registrar.FindOrCreateRole(ctx, name, "web"); err != nil {
			return err
		}
	}

	// Create any missing permissions, then grant them all to the admin role.
	for _, name := range adminPermissions {
		created, err := registrar.FindOrCreatePermission(ctx, name, "web")
		if err != nil {
			return err
		}
		if err := registrar.GivePermissionToRole(ctx, permission.Name(adminRole), "web", permission.FromModel(created)); err != nil {
			return err
		}
	}

	// Find the super admin. If the account does not exist, there is nothing to assign.
	admin, err := model.Query[models.User]().WhereEq("email", superAdminEmail).First(ctx)
	var notFound *db.NotFoundError
	if errors.As(err, &notFound) {
		return nil
	}
	if err != nil {
		return err
	}

	// Assign every role. AssignRole skips any the user already has.
	for _, name := range allRoles {
		if err := permission.AssignRole(ctx, &admin, permission.Name(name)); err != nil {
			return err
		}
	}

	return nil
}
