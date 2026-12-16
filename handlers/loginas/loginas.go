// Package loginas signs a developer in as any user without a password. Its
// routes must only be registered when APP_ENV is local.
package loginas

import (
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type Lookup struct {
	Email string `json:"email" transform:"lowercase"`
}

type Account struct {
	Name *string `json:"name"`
}

type Form struct {
	Email string `json:"email" transform:"lowercase"`
}

func (f *Form) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Email, rule.Required, rule.Email),
	)
}

func Create(r *web.Request) *web.Response {
	return inertia.Render("Auth/LoginAs")
}

func Show(r *web.Request) *web.Response {
	lookup, err := r.Query[Lookup]()
	if err != nil {
		return web.Fail(err)
	}

	user, err := model.Query[models.User]().Where("email", "=", lookup.Email).First(r)
	if db.IsNotFound(err) {
		return web.JSON(Account{})
	}
	if err != nil {
		return web.Fail(err)
	}

	return web.JSON(Account{Name: &user.Name})
}

func Store(r *web.Request) *web.Response {
	form, err := r.Validate[Form]()
	if err != nil {
		return web.Fail(err)
	}

	user, err := model.Query[models.User]().Where("email", "=", form.Email).First(r)
	if db.IsNotFound(err) {
		return web.Invalid("email", "No account uses this email.")
	}
	if err != nil {
		return web.Fail(err)
	}

	if err := auth.Login(r, &user, false); err != nil {
		return web.Fail(err)
	}

	return auth.RedirectIntendedRoute("dashboard")
}
