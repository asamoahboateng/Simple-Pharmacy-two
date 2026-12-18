package feature_test

import (
	"testing"
	"time"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestGuestsAreSentToLoginFromTheUsersPage(t *testing.T) {
	client := tests.New(t)

	client.Get("/users").AssertRedirect("/login")
}

func TestSignedInUsersCanSeeTheUsersPage(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/users").AssertOK().AssertInertia("Users/Index").AssertProp("users.0.email", user.Email)
}

func TestTheUsersPageIncludesDeletedUsers(t *testing.T) {
	client := tests.New(t)
	deleted := client.Create(factories.User, func(user *models.User) {
		user.Name = "Ama Mensah"
		user.DeletedAt = new(time.Now())
	})

	client.ActingAs(&deleted).Get("/users").AssertOK().
		AssertProp("users.0.initials", "AM").
		AssertPropMissing("users.0.created_at")
}

func TestTheUsersPageListsEachUsersRoles(t *testing.T) {
	client := tests.New(t)
	admin := client.Create(factories.User, func(user *models.User) {
		user.Email = "admin@mail.com"
		user.CreatedAt = time.Now().Add(time.Hour)
	})
	client.Create(factories.User)
	client.Seed("roles")

	client.ActingAs(&admin).Get("/users").AssertOK().
		AssertProp("users.0.roles", []string{"admin", "staff"}).
		AssertProp("users.1.roles", []string{})
}
