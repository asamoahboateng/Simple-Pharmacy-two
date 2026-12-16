package feature_test

import (
	"testing"

	permission "github.com/spatie/laravel-permission-go"
	"go.laravel.com/model"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestRolesSeederGivesTheSuperAdminEveryRole(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *models.User) {
		user.Email = "admin@mail.com"
	})
	other := client.Create(factories.User)

	client.Seed("roles").Seed("roles")

	client.AssertDatabaseCount("roles", 2).AssertDatabaseCount("model_has_roles", 2)

	for _, test := range []struct {
		user models.User
		want bool
	}{{admin, true}, {other, false}} {
		for _, role := range []string{"admin", "staff"} {
			got, err := permission.HasRole(client.Context(), &test.user, permission.Name(role))
			if err != nil {
				t.Fatal(err)
			}
			if got != test.want {
				t.Errorf("%s has %s role = %t, want %t", test.user.Email, role, got, test.want)
			}
		}

		got, err := permission.Can(client.Context(), &test.user, permission.Name("dispense prescriptions"))
		if err != nil {
			t.Fatal(err)
		}
		if got != test.want {
			t.Errorf("%s can dispense prescriptions = %t, want %t", test.user.Email, got, test.want)
		}
	}
}

func TestRolesSeederRunsWithoutASuperAdmin(t *testing.T) {
	client := tests.New(t)

	client.Seed("roles")

	client.AssertDatabaseCount("roles", 2).AssertDatabaseEmpty("model_has_roles")
}

func TestAllSeedersRunTogether(t *testing.T) {
	client := tests.New(t)

	client.Seed()

	users, err := model.Query[models.User]().Get(client.Context())
	if err != nil {
		t.Fatal(err)
	}
	if len(users) != 4 {
		t.Fatalf("seeded %d users, want 4", len(users))
	}

	for _, user := range users {
		want := 1
		if user.Email == "admin@mail.com" {
			want = 2
		}

		roles, err := user.RoleNames(client.Context())
		if err != nil {
			t.Fatal(err)
		}
		if len(roles) != want {
			t.Errorf("%s has roles %v, want %d", user.Email, roles, want)
		}
	}
}
