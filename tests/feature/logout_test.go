package feature_test

import (
	"testing"

	"app/database/factories"
	"app/tests"
)

func TestUsersCanLogOut(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).Post("/logout", nil).AssertRedirect("/login").AssertGuest()
	client.NewBrowser().Get("/dashboard").AssertRedirect("/login")
}
