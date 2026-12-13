package models

import (
	"context"
	"time"
	"uuid"

	"go.laravel.com/auth"
)

type User struct {
	ID        uuid.UUID `json:"id"`
	ClerkID   string    `json:"-"`
	Name      string    `json:"name"`
	Email     *string   `json:"email"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`
}

func (u User) AuthIdentifier() string {
	return u.ID.String()
}

// Clerk owns credentials, so there is no password or remember token; these
// satisfy auth.Authenticatable, which auth.Via and ActingAs require.
func (u User) AuthPassword() string      { return "" }
func (u User) AuthRememberToken() string { return "" }

func CurrentUser(ctx context.Context) *User {
	return auth.User[User](ctx)
}
