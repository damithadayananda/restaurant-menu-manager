package repository

import (
	"context"
	"errors"
	"go.mongodb.org/mongo-driver/bson"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"
	"restaurant-menu/backend/internal/models"
	"time"
)

type MongoDBRepository struct {
	client     *mongo.Client
	database   *mongo.Database
	users      *mongo.Collection
	categories *mongo.Collection
	items      *mongo.Collection
	orders     *mongo.Collection
}

func NewMongoDBRepository(client *mongo.Client, databaseName string) *MongoDBRepository {
	db := client.Database(databaseName)
	return &MongoDBRepository{
		client:     client,
		database:   db,
		users:      db.Collection("users"),
		categories: db.Collection("categories"),
		items:      db.Collection("items"),
		orders:     db.Collection("orders"),
	}
}

// User operations
func (r *MongoDBRepository) CreateUser(ctx context.Context, user *models.User) error {
	user.CreatedAt = time.Now()
	user.UpdatedAt = time.Now()
	user.IsApproved = user.Role == models.RoleAdmin
	_, err := r.users.InsertOne(ctx, user)
	return err
}

func (r *MongoDBRepository) GetUserByUsername(ctx context.Context, username string) (*models.User, error) {
	var user models.User
	err := r.users.FindOne(ctx, bson.M{"username": username}).Decode(&user)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil
}

func (r *MongoDBRepository) GetUserByID(ctx context.Context, id string) (*models.User, error) {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, err
	}

	var user models.User
	err = r.users.FindOne(ctx, bson.M{"_id": objectID}).Decode(&user)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}
	return &user, nil
}

func (r *MongoDBRepository) GetPendingUsers(ctx context.Context) ([]*models.User, error) {
	cursor, err := r.users.Find(ctx, bson.M{"isApproved": false})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var users []*models.User
	if err = cursor.All(ctx, &users); err != nil {
		return nil, err
	}
	return users, nil
}

func (r *MongoDBRepository) ApproveUser(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}

	_, err = r.users.UpdateOne(
		ctx,
		bson.M{"_id": objectID},
		bson.M{
			"$set": bson.M{
				"isApproved": true,
				"updatedAt":  time.Now(),
			},
		},
	)
	return err
}

func (r *MongoDBRepository) RejectUser(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}

	_, err = r.users.DeleteOne(ctx, bson.M{"_id": objectID})
	return err
}

// Category operations
func (r *MongoDBRepository) CreateCategory(ctx context.Context, category *models.Category) error {
	category.CreatedAt = time.Now()
	category.UpdatedAt = time.Now()
	_, err := r.categories.InsertOne(ctx, category)
	return err
}

func (r *MongoDBRepository) UpdateCategory(ctx context.Context, category *models.Category) error {
	category.UpdatedAt = time.Now()
	_, err := r.categories.UpdateOne(
		ctx,
		bson.M{"_id": category.ID},
		bson.M{"$set": category},
	)
	return err
}

func (r *MongoDBRepository) DeleteCategory(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	_, err = r.categories.DeleteOne(ctx, bson.M{"_id": objectID})
	return err
}

func (r *MongoDBRepository) GetCategory(ctx context.Context, id string) (*models.Category, error) {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, err
	}

	var category models.Category
	err = r.categories.FindOne(ctx, bson.M{"_id": objectID}).Decode(&category)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}
	return &category, nil
}

func (r *MongoDBRepository) GetEnabledCategories(ctx context.Context) ([]*models.Category, error) {
	cursor, err := r.categories.Find(ctx, bson.M{"enabled": true})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var categories []*models.Category
	if err = cursor.All(ctx, &categories); err != nil {
		return nil, err
	}
	return categories, nil
}

func (r *MongoDBRepository) GetAllCategories(ctx context.Context, filter primitive.M) ([]*models.Category, error) {
	cursor, err := r.categories.Find(ctx, filter)
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var categories []*models.Category
	if err = cursor.All(ctx, &categories); err != nil {
		return nil, err
	}
	return categories, nil
}

// Item operations
func (r *MongoDBRepository) CreateItem(ctx context.Context, item *models.Item) error {
	item.CreatedAt = time.Now()
	item.UpdatedAt = time.Now()
	_, err := r.items.InsertOne(ctx, item)
	return err
}

func (r *MongoDBRepository) UpdateItem(ctx context.Context, item *models.Item) error {
	item.UpdatedAt = time.Now()
	_, err := r.items.UpdateOne(
		ctx,
		bson.M{"_id": item.ID},
		bson.M{"$set": item},
	)
	return err
}

func (r *MongoDBRepository) DeleteItem(ctx context.Context, id string) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}
	_, err = r.items.DeleteOne(ctx, bson.M{"_id": objectID})
	return err
}

func (r *MongoDBRepository) GetItem(ctx context.Context, id string) (*models.Item, error) {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, err
	}

	var item models.Item
	err = r.items.FindOne(ctx, bson.M{"_id": objectID}).Decode(&item)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}
	return &item, nil
}

func (r *MongoDBRepository) GetEnabledItemsByCategory(ctx context.Context, categoryID string) ([]*models.Item, error) {
	objectID, err := primitive.ObjectIDFromHex(categoryID)
	if err != nil {
		return nil, err
	}

	cursor, err := r.items.Find(ctx, bson.M{
		"categoryId": objectID,
		"enabled":    true,
	})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var items []*models.Item
	if err = cursor.All(ctx, &items); err != nil {
		return nil, err
	}
	return items, nil
}

func (r *MongoDBRepository) GetItemsByCategory(ctx context.Context, categoryID string) ([]*models.Item, error) {
	objectID, err := primitive.ObjectIDFromHex(categoryID)
	if err != nil {
		return nil, err
	}

	cursor, err := r.items.Find(ctx, bson.M{
		"categoryId": objectID,
	})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var items []*models.Item
	if err = cursor.All(ctx, &items); err != nil {
		return nil, err
	}
	return items, nil
}

func (r *MongoDBRepository) GetAllItems(ctx context.Context) ([]*models.Item, error) {
	cursor, err := r.items.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var items []*models.Item
	if err = cursor.All(ctx, &items); err != nil {
		return nil, err
	}
	return items, nil
}

// Order operations
func (r *MongoDBRepository) CreateOrder(ctx context.Context, order *models.Order) error {
	order.CreatedAt = time.Now()
	order.UpdatedAt = time.Now()
	_, err := r.orders.InsertOne(ctx, order)
	return err
}

func (r *MongoDBRepository) UpdateOrderStatus(ctx context.Context, id string, status models.OrderStatus) error {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return err
	}

	_, err = r.orders.UpdateOne(
		ctx,
		bson.M{"_id": objectID},
		bson.M{
			"$set": bson.M{
				"status":    status,
				"updatedAt": time.Now(),
			},
		},
	)
	return err
}

func (r *MongoDBRepository) GetOrder(ctx context.Context, id string) (*models.Order, error) {
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		return nil, err
	}

	var order models.Order
	err = r.orders.FindOne(ctx, bson.M{"_id": objectID}).Decode(&order)
	if err != nil {
		if errors.Is(err, mongo.ErrNoDocuments) {
			return nil, nil
		}
		return nil, err
	}
	return &order, nil
}

func (r *MongoDBRepository) GetActiveOrders(ctx context.Context) ([]*models.Order, error) {
	cursor, err := r.orders.Find(ctx, bson.M{
		"status": bson.M{
			"$in": []models.OrderStatus{
				models.OrderStatusNew,
				models.OrderStatusProcessing,
			},
		},
	})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var orders []*models.Order
	if err = cursor.All(ctx, &orders); err != nil {
		return nil, err
	}
	return orders, nil
}

func (r *MongoDBRepository) GetOrdersByStatus(ctx context.Context, status models.OrderStatus) ([]*models.Order, error) {
	cursor, err := r.orders.Find(ctx, bson.M{"status": status})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var orders []*models.Order
	if err = cursor.All(ctx, &orders); err != nil {
		return nil, err
	}
	return orders, nil
}

func (r *MongoDBRepository) GetAllOrders(ctx context.Context) ([]*models.Order, error) {
	collection := r.client.Database(r.database.Name()).Collection("orders")
	cursor, err := collection.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var orders []*models.Order
	if err := cursor.All(ctx, &orders); err != nil {
		return nil, err
	}

	return orders, nil
}

func (r *MongoDBRepository) GetAllUsers(ctx context.Context) ([]*models.User, error) {
	collection := r.client.Database(r.database.Name()).Collection("users")
	cursor, err := collection.Find(ctx, bson.M{})
	if err != nil {
		return nil, err
	}
	defer cursor.Close(ctx)

	var users []*models.User
	if err := cursor.All(ctx, &users); err != nil {
		return nil, err
	}

	return users, nil
}

func (r *MongoDBRepository) UpdateUserRole(ctx context.Context, userId string, role models.Role) error {
	collection := r.client.Database(r.database.Name()).Collection("users")
	objectID, err := primitive.ObjectIDFromHex(userId)
	if err != nil {
		return err
	}

	update := bson.M{
		"$set": bson.M{
			"role": role,
		},
	}

	_, err = collection.UpdateOne(ctx, bson.M{"_id": objectID}, update)
	return err
}

func (r *MongoDBRepository) UpdateUserStatus(ctx context.Context, userId string, isEnabled bool) error {
	collection := r.client.Database(r.database.Name()).Collection("users")
	objectID, err := primitive.ObjectIDFromHex(userId)
	if err != nil {
		return err
	}

	update := bson.M{
		"$set": bson.M{
			"isEnabled": isEnabled,
			"updatedAt": time.Now(),
		},
	}

	_, err = collection.UpdateOne(ctx, bson.M{"_id": objectID}, update)
	return err
}

// Settings operations
func (r *MongoDBRepository) GetCustomerPageSettings(ctx context.Context) (*models.CustomerPageSettings, error) {
	var settings models.CustomerPageSettings
	err := r.database.Collection("settings").FindOne(ctx, bson.M{"_id": "customer_page"}).Decode(&settings)
	if err != nil {
		if err == mongo.ErrNoDocuments {
			// Return default settings if none exist
			settings = models.CustomerPageSettings{
				HeroText:       "Welcome to Our Restaurant",
				LogoURL:        "/images/logo.png",
				RestaurantName: "Our Restaurant",
				OpeningHours: []models.OpeningHour{
					{Day: "Monday", OpenTime: "09:00", CloseTime: "22:00", IsClosed: false},
					{Day: "Tuesday", OpenTime: "09:00", CloseTime: "22:00", IsClosed: false},
					{Day: "Wednesday", OpenTime: "09:00", CloseTime: "22:00", IsClosed: false},
					{Day: "Thursday", OpenTime: "09:00", CloseTime: "22:00", IsClosed: false},
					{Day: "Friday", OpenTime: "09:00", CloseTime: "23:00", IsClosed: false},
					{Day: "Saturday", OpenTime: "10:00", CloseTime: "23:00", IsClosed: false},
					{Day: "Sunday", OpenTime: "10:00", CloseTime: "22:00", IsClosed: false},
				},
				ContactInfo: models.ContactInfo{
					Phone:    "+1234567890",
					Email:    "contact@restaurant.com",
					Address:  "123 Restaurant Street",
					Location: "https://maps.google.com",
				},
				SocialLinks: models.SocialLinks{
					Facebook:  "https://facebook.com/restaurant",
					Instagram: "https://instagram.com/restaurant",
					Twitter:   "https://twitter.com/restaurant",
					LinkedIn:  "https://linkedin.com/company/restaurant",
				},
				UpdatedAt: time.Now(),
			}
			return &settings, nil
		}
		return nil, err
	}
	return &settings, nil
}

func (r *MongoDBRepository) UpdateCustomerPageSettings(ctx context.Context, settings *models.CustomerPageSettings) error {
	settings.UpdatedAt = time.Now()
	_, err := r.database.Collection("settings").UpdateOne(
		ctx,
		bson.M{"_id": "customer_page"},
		bson.M{"$set": settings},
		options.Update().SetUpsert(true),
	)
	return err
}
