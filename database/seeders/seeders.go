package seeders

import (
	"context"

	laravel "go.laravel.com"

	"app/database/factories"
	"app/models"
)

var All = []laravel.Seeder{
	{Name: "database", Run: database, WithoutEvents: true},
	{Name: "users", Run: users, WithoutEvents: true},
	{Name: "roles", Run: roles, WithoutEvents: true},
}

func database(ctx context.Context) error {
	// _, err := factories.User.CreateMany(ctx, 10)

	_, err := factories.User.Create(ctx, func(user *models.User) {
		user.Name = "Test Admin"
		user.Email = "admin@mail.com"
		user.IsAdmin = true
	})

	return err
}
