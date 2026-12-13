package factories

import (
	"go.laravel.com/factory"

	"app/models"
)

var User = factory.New(func(fake *factory.Faker) models.User {
	return models.User{
		ClerkID: "user_" + fake.UUID(),
		Name:    fake.Name(),
		Email:   new(fake.Unique().Email()),
	}
})
