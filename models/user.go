package models

import (
	"context"
	"strconv"
	"time"
	"uuid"

	"go.laravel.com/auth"
)

type User struct {
	ID              int64      `json:"id"`
	Uuid            uuid.UUID  `json:"uuid"`
	Name            string     `json:"name"`
	Email           string     `json:"email"`
	EmailVerifiedAt *time.Time `json:"email_verified_at"`
	Password        string     `json:"-"`
	IsAdmin         bool       `json:"is_admin" db:",default"`
	RememberToken   *string    `json:"-"`
	DeletedAt       *time.Time `json:"deleted_at"`
	CreatedAt       time.Time  `json:"created_at"`
	UpdatedAt       time.Time  `json:"updated_at"`
}

func (u *User) Creating(ctx context.Context) error {
	if u.Uuid == uuid.Nil() {
		u.Uuid = uuid.NewV7()
	}

	return nil
}

func (u User) AuthIdentifier() string {
	return strconv.FormatInt(u.ID, 10)
}

func (u User) AuthPassword() string {
	return u.Password
}

func (u User) AuthRememberToken() string {
	if u.RememberToken == nil {
		return ""
	}

	return *u.RememberToken
}

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}
