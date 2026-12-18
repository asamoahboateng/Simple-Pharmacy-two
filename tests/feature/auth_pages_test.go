package feature_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestTheLoginPageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/login").AssertOK().AssertInertia("Auth/Login")
}

func TestTheRegisterPageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/register").AssertOK().AssertInertia("Auth/Register")
}

func TestTheAuthPagesKnowWhoIsSignedIn(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	for _, path := range []string{"/login", "/register"} {
		client.ActingAs(&user).Get(path).AssertOK().AssertProp("auth.user.name", user.Name)
	}
}
