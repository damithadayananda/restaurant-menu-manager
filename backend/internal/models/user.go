package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Role string

const (
	RoleAdmin          Role = "admin"
	RoleRestaurantOwner Role = "restaurant-owner"
	RoleChef           Role = "chef"
	RoleSystemAdmin    Role = "system-admin"
)

type User struct {
	ID           primitive.ObjectID `bson:"_id,omitempty" json:"id,omitempty"`
	Username     string            `bson:"username" json:"username"`
	PasswordHash string            `bson:"passwordHash" json:"-"`
	Role         Role              `bson:"role" json:"role"`
	IsApproved   bool              `bson:"isApproved" json:"isApproved"`
	IsEnabled    bool              `bson:"isEnabled" json:"isEnabled"`
	CreatedAt    time.Time         `bson:"createdAt" json:"createdAt"`
	UpdatedAt    time.Time         `bson:"updatedAt" json:"updatedAt"`
}

func (u *User) IsAdmin() bool {
	return u.Role == RoleAdmin
}

func (u *User) IsRestaurantOwner() bool {
	return u.Role == RoleRestaurantOwner
}

func (u *User) IsChef() bool {
	return u.Role == RoleChef
}

func (u *User) IsSystemAdmin() bool {
	return u.Role == RoleSystemAdmin
}

func (u *User) CanAccessMenuConfig() bool {
	return u.IsAdmin() || u.IsRestaurantOwner()
}

func (u *User) CanAccessOrders() bool {
	return u.IsAdmin() || u.IsRestaurantOwner() || u.IsChef()
} 