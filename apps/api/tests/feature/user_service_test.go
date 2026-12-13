package feature_test

import (
	"crypto/rand"
	"crypto/rsa"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/go-jose/go-jose/v4"
	"github.com/go-jose/go-jose/v4/jwt"
	"go.laravel.com/db"
	"go.laravel.com/laraveltest"

	"app/database/factories"
	"app/models"
	"app/tests"
)

const getMe = "/api/reprise.v1.UserService/GetMe"

func TestGetMeReturnsTheSignedInUser(t *testing.T) {
	client := tests.New(t)
	user := client.Create(factories.User)

	client.ActingAs(&user).PostJSON(getMe, map[string]any{}).AssertOK().AssertJSONPath("user.id", user.ID.String())
}

func TestGetMeRequiresAToken(t *testing.T) {
	clerk := newFakeClerk(t)
	client := tests.New(t, clerk.env())

	client.PostJSON(getMe, map[string]any{}).AssertUnauthorized()
}

func TestGetMeRejectsATokenClerkDidNotSign(t *testing.T) {
	clerk := newFakeClerk(t)
	client := tests.New(t, clerk.env())
	forger := newFakeClerk(t)

	client.WithToken(forger.token("user_123")).PostJSON(getMe, map[string]any{}).AssertUnauthorized()
}

func TestGetMeFindsTheUserByTheirClerkID(t *testing.T) {
	clerk := newFakeClerk(t)
	client := tests.New(t, clerk.env())
	user := client.Create(factories.User, func(u *models.User) { u.ClerkID = "user_123" })

	client.WithToken(clerk.token("user_123")).PostJSON(getMe, map[string]any{}).AssertOK().AssertJSONPath("user.id", user.ID.String())
	client.AssertDatabaseCount("users", 1)
}

func TestGetMeCreatesAUserTheFirstTimeTheySignIn(t *testing.T) {
	clerk := newFakeClerk(t)
	clerk.users["user_123"] = map[string]any{
		"id":                       "user_123",
		"first_name":               "Ada",
		"last_name":                "Lovelace",
		"primary_email_address_id": "idn_1",
		"email_addresses": []map[string]any{
			{"id": "idn_0", "email_address": "old@example.com"},
			{"id": "idn_1", "email_address": "ada@example.com"},
		},
	}
	client := tests.New(t, clerk.env())

	client.WithToken(clerk.token("user_123")).PostJSON(getMe, map[string]any{}).AssertOK().
		AssertJSONPath("user.name", "Ada Lovelace").
		AssertJSONPath("user.email", "ada@example.com")
	client.AssertDatabaseHas("users", db.Values{"clerk_id": "user_123", "email": "ada@example.com"})
}

// fakeClerk serves the two Clerk API endpoints the app calls, the signing
// keys and user profiles, and signs session tokens with its own key.
type fakeClerk struct {
	server *httptest.Server
	key    *rsa.PrivateKey
	users  map[string]map[string]any
}

func newFakeClerk(t *testing.T) *fakeClerk {
	t.Helper()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	c := &fakeClerk{key: key, users: map[string]map[string]any{}}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /jwks", func(w http.ResponseWriter, _ *http.Request) {
		jwk := jose.JSONWebKey{Key: &key.PublicKey, KeyID: "test", Algorithm: string(jose.RS256), Use: "sig"}
		writeJSON(w, map[string]any{"keys": []jose.JSONWebKey{jwk}})
	})
	mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
		user, ok := c.users[r.PathValue("id")]
		if !ok {
			http.NotFound(w, r)
			return
		}
		writeJSON(w, user)
	})
	c.server = httptest.NewServer(mux)
	t.Cleanup(c.server.Close)

	return c
}

func (c *fakeClerk) env() laraveltest.Option {
	return laraveltest.Env(map[string]string{"CLERK_API_URL": c.server.URL, "CLERK_SECRET_KEY": "sk_test"})
}

func (c *fakeClerk) token(subject string) string {
	signer, err := jose.NewSigner(
		jose.SigningKey{Algorithm: jose.RS256, Key: c.key},
		(&jose.SignerOptions{}).WithHeader("kid", "test"),
	)
	if err != nil {
		panic(err)
	}
	now := time.Now()
	token, err := jwt.Signed(signer).Claims(jwt.Claims{
		Issuer:   "https://fake.clerk.accounts.dev",
		Subject:  subject,
		IssuedAt: jwt.NewNumericDate(now),
		Expiry:   jwt.NewNumericDate(now.Add(time.Minute)),
	}).Serialize()
	if err != nil {
		panic(err)
	}

	return token
}

func writeJSON(w http.ResponseWriter, v any) {
	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(v)
}
