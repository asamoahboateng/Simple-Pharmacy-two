// Package users handles signing in, signing out and registering.
package users

import (
	"errors"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/inertia"
	"go.laravel.com/rate"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"
)

// LoginForm holds the fields sent by the login page. Each json tag must match
// the name of an input in resources/js/pages/Auth/Login.tsx.
type LoginForm struct {
	Email    string `json:"email" transform:"lowercase"`
	Password string `json:"password"`
	Remember bool   `json:"remember"`
}

// Rules lists the checks that r.Validate runs before Login uses the form.
func (f *LoginForm) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
		rule.Field(&f.Password, rule.Required),
	)
}

// LoginPage shows the login form (GET /login).
func LoginPage(r *web.Request) *web.Response {
	return inertia.Render("Auth/Login", inertia.Props{
		// Shows the "Log in as" link, on development machines only.
		"canLoginAs": config.From(r).App.Env == config.Local,
	})
}

// Login signs a user in with their email and password (POST /login).
func Login(r *web.Request) *web.Response {
	// Read the form and check it against Rules. On failure, the user goes back to
	// the form with a message under each invalid field.
	form, err := r.Validate[LoginForm]()
	if err != nil {
		return web.Fail(err)
	}

	// Allow 5 failed attempts a minute for each email and IP address, so nobody
	// can guess passwords quickly.
	limit := rate.PerMinute(5)
	key := "login:" + form.Email + "|" + r.IP()

	// Stop here if this email and IP address have already used up their attempts.
	if _, err := rate.Check(r, key, limit); err != nil {
		if tooMany, ok := errors.AsType[*rate.TooManyAttemptsError](err); ok {
			return web.Fail(tooMany.On("email", "Too many login attempts. Please try again in a minute."))
		}

		return web.Fail(err)
	}

	// Check the password and sign the user in. Only failures count towards the
	// limit.
	if err := auth.Attempt(r, form.Email, form.Password, form.Remember); err != nil {
		_ = rate.Hit(r, key, limit)

		return web.Fail(err)
	}

	// The login worked, so forget any earlier failures.
	_ = rate.Clear(r, key)

	// Go to the page the user first asked for, or else the dashboard.
	return auth.RedirectIntendedRoute("dashboard")
}

// RegisterPage shows the registration form (GET /register).
func RegisterPage(r *web.Request) *web.Response {
	return inertia.Render("Auth/Register")
}

// Logout ends the session and returns to the login page (POST /logout).
func Logout(r *web.Request) *web.Response {
	if err := auth.Logout(r); err != nil {
		return web.Fail(err)
	}

	return web.RedirectRoute("login")
}
