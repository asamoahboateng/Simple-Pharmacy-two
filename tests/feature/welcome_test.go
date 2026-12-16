package feature_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestTheWelcomePageRenders(t *testing.T) {
	client := tests.New(t)

	client.Get("/").AssertOK().AssertInertia("Welcome").AssertProp("signedIn", false)
}

func TestTheWelcomePageKnowsWhenAUserIsSignedIn(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Get("/").AssertOK().AssertProp("signedIn", true)
}
