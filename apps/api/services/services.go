package services

import (
	"context"

	"github.com/clerk/clerk-sdk-go/v2"
	laravel "go.laravel.com"
	"go.laravel.com/config"
)

type Services struct {
	Clerk clerk.Backend
}

func New(env *config.Env, app *laravel.App) Services {
	return Services{Clerk: newClerk(env)}
}

func From(ctx context.Context) *Services {
	return laravel.ServicesOf[*Services](ctx)
}

// CLERK_API_URL is only set in tests, which point it at a fake Clerk server.
func newClerk(env *config.Env) clerk.Backend {
	cfg := &clerk.BackendConfig{Key: new(env.String("CLERK_SECRET_KEY", ""))}
	if url := env.String("CLERK_API_URL", ""); url != "" {
		cfg.URL = &url
	}

	return clerk.NewBackend(cfg)
}
