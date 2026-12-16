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
