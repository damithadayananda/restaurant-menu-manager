package models

import (
	"time"
)

type CustomerPageSettings struct {
	HeroText       string        `json:"heroText" bson:"heroText"`
	LogoURL        string        `json:"logoUrl" bson:"logoUrl"`
	RestaurantName string        `json:"restaurantName" bson:"restaurantName"`
	OpeningHours   []OpeningHour `json:"openingHours" bson:"openingHours"`
	ContactInfo    ContactInfo   `json:"contactInfo" bson:"contactInfo"`
	SocialLinks    SocialLinks   `json:"socialLinks" bson:"socialLinks"`
	UpdatedAt      time.Time     `json:"updatedAt" bson:"updatedAt"`
}

type OpeningHour struct {
	Day       string `json:"day" bson:"day"`
	OpenTime  string `json:"openTime" bson:"openTime"`
	CloseTime string `json:"closeTime" bson:"closeTime"`
	IsClosed  bool   `json:"isClosed" bson:"isClosed"`
}

type ContactInfo struct {
	Phone    string `json:"phone" bson:"phone"`
	Email    string `json:"email" bson:"email"`
	Address  string `json:"address" bson:"address"`
	Location string `json:"location" bson:"location"`
}

type SocialLinks struct {
	Facebook  string `json:"facebook" bson:"facebook"`
	Instagram string `json:"instagram" bson:"instagram"`
	Twitter   string `json:"twitter" bson:"twitter"`
	LinkedIn  string `json:"linkedin" bson:"linkedin"`
} 