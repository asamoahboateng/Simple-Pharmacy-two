package feature_test

import (
	"net/url"
	"testing"

	"go.laravel.com/laraveltest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

func TestDevelopersCanLogInAsAUserByEmail(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{"APP_ENV": "local"}))
	user := client.Create(factories.User)

	client.Get("/login").AssertProp("canLoginAs", true)
	client.Get("/loginas").AssertOK().AssertInertia("Auth/LoginAs")
	client.Post("/loginas", url.Values{"email": {user.Email}}).
		AssertRedirect("/dashboard").
		AssertAuthenticatedAs(&user)
	client.Get("/loginas").AssertOK().AssertProp("auth.user.name", user.Name)
}

func TestLogInAsRejectsAnUnknownEmail(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{"APP_ENV": "local"}))

	client.PostJSON("/loginas", map[string]string{"email": "nobody@example.com"}).
		AssertStatus(422).
		AssertGuest()
}

func TestLogInAsShowsTheAccountName(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{"APP_ENV": "local"}))
	user := client.Create(factories.User, func(user *models.User) {
		user.Name = "Ama Mensah"
	})

	client.GetJSON("/loginas/account?email=" + url.QueryEscape(user.Email)).
		AssertOK().
		AssertJSON(map[string]any{"name": "Ama Mensah"})
	client.GetJSON("/loginas/account?email=nobody@example.com").
		AssertOK().
		AssertJSON(map[string]any{"name": nil})
}

func TestLogInAsIsUnavailableInProduction(t *testing.T) {
	client := tests.New(t, laraveltest.Env(map[string]string{
		"APP_ENV": "production",
		"APP_URL": "http://example.com",
	}))
	user := client.Create(factories.User)

	client.Get("/login").AssertProp("canLoginAs", false)
	client.Get("/loginas").AssertNotFound()
	client.GetJSON("/loginas/account?email=" + url.QueryEscape(user.Email)).AssertNotFound()
	client.Post("/loginas", url.Values{"email": {user.Email}}).AssertNotFound()
}
