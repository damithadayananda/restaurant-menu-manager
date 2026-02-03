package models

import (
	"time"

	"go.mongodb.org/mongo-driver/bson/primitive"
)

type Item struct {
	ID         primitive.ObjectID `bson:"_id,omitempty" json:"id,omitempty"`
	CategoryID primitive.ObjectID `bson:"categoryId" json:"categoryId"`
	Title      string             `bson:"name" json:"name"`
	ImageURL   string             `bson:"imageUrl" json:"imageUrl"`
	Price      float64            `bson:"price" json:"price"`
	Enabled    bool               `bson:"enabled" json:"enabled"`
	CreatedAt  time.Time          `bson:"createdAt" json:"createdAt"`
	UpdatedAt  time.Time          `bson:"updatedAt" json:"updatedAt"`
}
