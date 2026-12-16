package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/loginas"
	"app/handlers/users"
	"app/handlers/welcome"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", welcome.Show)

	// route.Get("/dashboard", func(r *web.Request) *web.Response {
	//     return web.Text("Hello World")
	// })

	// route.Inertia("/dashboard", "Dashboard")
	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Inertia("/dashboard", "Dashboard").Name("dashboard")
		route.Post("/logout", users.Logout).Name("logout")

		// for users routes
		route.Prefix("/users").Group(func(route *routing.Router) {
			route.Get("/", users.Index).Name("users.index")
			route.Get("/{user:uuid}", users.Show).Name("users.show")
			// route.Get("/create", users.Create).Name("users.create")
			// route.Post("/", users.Store).Name("users.store")
			// route.Get("/{id}/edit", users.Edit).Name("users.edit")
			// route.Put("/{id}", users.Update).Name("users.update")
			// route.Delete("/{id}", users.Destroy).Name("users.destroy")
		})
	})

	// authentication routes
	route.Get("/login", users.LoginPage).Name("login")
	route.Post("/login", users.Login)
	route.Get("/register", users.RegisterPage).Name("register")

	// passwordless login for development; never registered outside APP_ENV=local
	if cfg.App.Env == config.Local {
		route.Get("/loginas", loginas.Create).Name("loginas")
		route.Post("/loginas", loginas.Store)
		route.Get("/loginas/account", loginas.Show)
	}

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
