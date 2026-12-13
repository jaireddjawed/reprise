// Package clerkauth authenticates API requests with Clerk session tokens.
package clerkauth

import (
	"strings"

	"github.com/clerk/clerk-sdk-go/v2"
	clerkhttp "github.com/clerk/clerk-sdk-go/v2/http"
	"github.com/clerk/clerk-sdk-go/v2/jwks"
	clerkuser "github.com/clerk/clerk-sdk-go/v2/user"
	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
	"app/services"
)

// Verify checks the request's bearer token against Clerk's signing keys and
// stores its claims in the request context. Clerk's own middleware does the
// work because it caches the signing keys between requests.
var Verify = web.MiddlewareFunc(func(r *web.Request, next web.Next) *web.Response {
	backend := services.From(r).Clerk
	verify := clerkhttp.WithHeaderAuthorization(clerkhttp.JWKSClient(&jwks.Client{Backend: backend}))

	return web.WrapMiddleware(verify).Handle(r, next)
})

// User is the request guard for routes behind Verify. It finds the user by
// their Clerk ID, creating them from their Clerk profile on first sight.
func User(r *web.Request) (*models.User, error) {
	claims, ok := clerk.SessionClaimsFromContext(r.Context())
	if !ok {
		return nil, nil
	}

	user, err := model.Query[models.User]().Where("clerk_id", "=", claims.Subject).First(r)
	if found, err := auth.Found(&user, err); found != nil || err != nil {
		return found, err
	}

	users := &clerkuser.Client{Backend: services.From(r).Clerk}
	profile, err := users.Get(r, claims.Subject)
	if err != nil {
		return nil, err
	}

	user, _, err = model.FirstOrCreate[models.User](r,
		db.Values{"clerk_id": profile.ID},
		db.Values{"name": fullName(profile), "email": primaryEmail(profile)},
	)

	return &user, err
}

func fullName(u *clerk.User) string {
	var parts []string
	for _, part := range []*string{u.FirstName, u.LastName} {
		if part != nil && *part != "" {
			parts = append(parts, *part)
		}
	}

	return strings.Join(parts, " ")
}

func primaryEmail(u *clerk.User) *string {
	for _, email := range u.EmailAddresses {
		if u.PrimaryEmailAddressID != nil && email.ID == *u.PrimaryEmailAddressID {
			return &email.EmailAddress
		}
	}

	return nil
}
