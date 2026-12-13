// Package userservice serves the reprise.v1.UserService RPCs.
package userservice

import (
	"context"

	"connectrpc.com/connect"
	"google.golang.org/protobuf/types/known/timestamppb"

	reprisev1 "app/gen/reprise/v1"
	"app/models"
)

type Server struct{}

func (Server) GetMe(ctx context.Context, _ *connect.Request[reprisev1.GetMeRequest]) (*connect.Response[reprisev1.GetMeResponse], error) {
	return connect.NewResponse(&reprisev1.GetMeResponse{User: toProto(models.CurrentUser(ctx))}), nil
}

func toProto(u *models.User) *reprisev1.User {
	return &reprisev1.User{
		Id:        u.ID.String(),
		Name:      u.Name,
		Email:     u.Email,
		CreatedAt: timestamppb.New(u.CreatedAt),
		UpdatedAt: timestamppb.New(u.UpdatedAt),
	}
}
