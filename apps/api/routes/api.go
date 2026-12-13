package routes

import (
	"net/http"

	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/gen/reprise/v1/reprisev1connect"
	"app/handlers/clerkauth"
	"app/handlers/userservice"
)

func API(route *routing.Router, cfg *config.Config) {
	route.Get("/version", version)

	route.Middleware(clerkauth.Verify, auth.Via(clerkauth.User)).Group(func(route *routing.Router) {
		path, handler := reprisev1connect.NewUserServiceHandler(userservice.Server{})
		rpc(route, path, handler)
	})
}

// rpc mounts a Connect service under /api. Connect routes on the full path, so
// the /api prefix is stripped before the request reaches the service.
func rpc(route *routing.Router, path string, handler http.Handler) {
	route.Handle("POST "+path+"{procedure}", http.StripPrefix("/api", handler))
}

func version(*web.Request) *web.Response {
	return web.JSON(map[string]string{"laravel": laravel.Version})
}
