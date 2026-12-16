package seeders

import (
	"context"

	"app/database/factories"
)

func users(ctx context.Context) error {
	_, err := factories.User.CreateMany(ctx, 3)

	return err
}
