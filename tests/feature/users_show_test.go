package feature_test

import (
	"testing"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestSignedInUsersCanFetchOneUser(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User, func(user *models.User) {
		user.Name = "Ama Mensah"
		user.Email = "admin@mail.com"
	})
	client.Seed("roles")

	client.ActingAs(&user).GetJSON("/users/" + user.Uuid.String()).AssertOK().AssertJSON(map[string]any{
		"name":     "Ama Mensah",
		"initials": "AM",
		"email":    "admin@mail.com",
		"roles":    []string{"admin", "staff"},
	})
}

func TestFetchingAnUnknownUserIsNotFound(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).GetJSON("/users/0198c2a0-0000-7000-8000-000000000000").AssertNotFound()
	client.ActingAs(&user).GetJSON("/users/create").AssertNotFound()
}

func TestGuestsCannotFetchAUser(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.GetJSON("/users/" + user.Uuid.String()).AssertStatus(401)
}
