package feature_test

import (
	"testing"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreSentToLoginFromTheDashboard(t *testing.T) {
	client := tests.New(t)

	client.Get("/dashboard").AssertRedirect("/login")
}

func TestSignedInUsersCanSeeTheDashboard(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/dashboard").AssertOK().AssertInertia("Dashboard")
}

func TestTheDashboardReceivesTheUsersRoles(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *models.User) {
		user.Email = "admin@mail.com"
	})
	client.Seed("roles")

	client.ActingAs(&admin).Get("/dashboard").AssertOK().AssertProp("auth.user_role", []string{"admin", "staff"})
}
