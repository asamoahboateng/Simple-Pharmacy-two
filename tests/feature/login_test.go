package feature_test

import (
	"net/url"
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestUsersCanLogInWithTheirPassword(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}, "remember": {"1"}}).
		AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&user)
}

func TestUsersCantLogInWithTheWrongPassword(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.PostJSON("/login", map[string]string{"email": user.Email, "password": "wrong"}).
		AssertStatus(422).
		AssertGuest()
}

func TestRepeatedFailedLoginsAreBlocked(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	for range 5 {
		client.Post("/login", url.Values{"email": {user.Email}, "password": {"wrong"}}).AssertGuest()
	}

	client.Post("/login", url.Values{"email": {user.Email}, "password": {"password"}}).AssertGuest()
}
