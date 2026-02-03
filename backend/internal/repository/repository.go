package repository

import (
	"context"
	"go.mongodb.org/mongo-driver/bson/primitive"
	"restaurant-menu/backend/internal/models"
)

type Repository interface {
	// User operations
	CreateUser(ctx context.Context, user *models.User) error
	GetUserByUsername(ctx context.Context, username string) (*models.User, error)
	GetUserByID(ctx context.Context, id string) (*models.User, error)
	GetPendingUsers(ctx context.Context) ([]*models.User, error)
	ApproveUser(ctx context.Context, id string) error
	RejectUser(ctx context.Context, id string) error
	GetAllUsers(ctx context.Context) ([]*models.User, error)
	UpdateUserRole(ctx context.Context, userId string, role models.Role) error
	UpdateUserStatus(ctx context.Context, userId string, isEnabled bool) error

	// Category operations
	CreateCategory(ctx context.Context, category *models.Category) error
	UpdateCategory(ctx context.Context, category *models.Category) error
	DeleteCategory(ctx context.Context, id string) error
	GetCategory(ctx context.Context, id string) (*models.Category, error)
	GetEnabledCategories(ctx context.Context) ([]*models.Category, error)
	GetAllCategories(ctx context.Context, filter primitive.M) ([]*models.Category, error)

	// Item operations
	CreateItem(ctx context.Context, item *models.Item) error
	UpdateItem(ctx context.Context, item *models.Item) error
	DeleteItem(ctx context.Context, id string) error
	GetItem(ctx context.Context, id string) (*models.Item, error)
	GetEnabledItemsByCategory(ctx context.Context, categoryID string) ([]*models.Item, error)
	GetItemsByCategory(ctx context.Context, categoryID string) ([]*models.Item, error)
	GetAllItems(ctx context.Context) ([]*models.Item, error)

	// Order operations
	CreateOrder(ctx context.Context, order *models.Order) error
	UpdateOrderStatus(ctx context.Context, id string, status models.OrderStatus) error
	GetOrder(ctx context.Context, id string) (*models.Order, error)
	GetActiveOrders(ctx context.Context) ([]*models.Order, error)
	GetOrdersByStatus(ctx context.Context, status models.OrderStatus) ([]*models.Order, error)
	GetAllOrders(ctx context.Context) ([]*models.Order, error)

	// Settings operations
	GetCustomerPageSettings(ctx context.Context) (*models.CustomerPageSettings, error)
	UpdateCustomerPageSettings(ctx context.Context, settings *models.CustomerPageSettings) error
}
