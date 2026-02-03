package main

import (
	"context"
	"github.com/gin-contrib/cors"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/mongo"
	"go.mongodb.org/mongo-driver/mongo/options"

	"restaurant-menu/backend/internal/handlers"
	"restaurant-menu/backend/internal/middleware"
	"restaurant-menu/backend/internal/repository"
)

func main() {
	// Connect to MongoDB
	ctx := context.Background()
	client, err := mongo.Connect(ctx, options.Client().ApplyURI("mongodb://localhost:27017"))
	if err != nil {
		log.Fatal(err)
	}
	defer client.Disconnect(ctx)

	// Initialize repository
	repo := repository.NewMongoDBRepository(client, "restaurant_menu")

	// Create Gin router
	router := gin.Default()

	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://localhost:8080"}, // Add your frontend URLs
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(repo)
	categoryHandler := handlers.NewCategoryHandler(repo)
	itemHandler := handlers.NewItemHandler(repo)
	orderHandler := handlers.NewOrderHandler(repo)
	userHandler := handlers.NewUserHandler(repo)
	settingsHandler := handlers.NewSettingsHandler(repo)

	// Public routes
	public := router.Group("/api/v1/public")
	{
		public.POST("/auth/login", authHandler.Login)
		public.POST("/auth/register", authHandler.Register)

		public.GET("/categories", categoryHandler.GetCategories)
		public.GET("/categories/:categoryId/items/enabled", itemHandler.GetEnabledItemsByCategory)

		public.GET("/items", itemHandler.GetEnabledMenuItems)
		public.POST("/orders", orderHandler.CreateOrder)
		public.GET("/settings/customer-page", settingsHandler.GetCustomerPageSettings)
	}

	// Admin routes
	admin := router.Group("/api/v1/admin")
	admin.Use(middleware.AuthMiddleware())
	{
		admin.GET("/users", authHandler.GetAllUsers)
		admin.GET("/users/pending", authHandler.GetPendingUsers)
		admin.POST("/users/:userId/approve", authHandler.ApproveUser)
		admin.POST("/users/:userId/reject", authHandler.RejectUser)
		admin.PUT("/users/:userId/role", authHandler.UpdateUserRole)
		admin.PUT("/users/:userId/status", authHandler.UpdateUserStatus)

		// Users
		admin.POST("/users", userHandler.CreateUser)

		// Settings
		admin.PUT("/settings/customer-page", settingsHandler.UpdateCustomerPageSettings)
	}

	// Protected routes
	protected := router.Group("/api/v1")
	protected.Use(middleware.AuthMiddleware())
	// Category routes (admin/restaurant-owner only)
	categories := protected.Group("/categories")
	categories.Use(middleware.RequireMenuAccess())
	{
		categories.POST("", categoryHandler.CreateCategory)
		categories.PUT("/:categoryId", categoryHandler.UpdateCategory)
		categories.DELETE("/:categoryId", categoryHandler.DeleteCategory)
		categories.GET("/:categoryId", categoryHandler.GetCategory)
		categories.GET("", categoryHandler.GetAllCategories)
		categories.GET("/:categoryId/items", itemHandler.GetItemsByCategory)
	}

	// Item routes (admin/restaurant-owner only)
	items := protected.Group("/items")
	items.Use(middleware.RequireMenuAccess())
	{
		items.POST("", itemHandler.CreateItem)
		items.PUT("/:itemId", itemHandler.UpdateItem)
		items.DELETE("/:itemId", itemHandler.DeleteItem)
		items.GET("/:itemId", itemHandler.GetItem)
		items.GET("", itemHandler.GetAllItems)
	}

	// Order routes (admin/restaurant-owner/chef)
	orders := protected.Group("/orders")
	orders.Use(middleware.RequireOrderAccess())
	{
		orders.GET("", orderHandler.GetAllOrders)
		orders.GET("/active", orderHandler.GetActiveOrders)
		orders.GET("/status/:status", orderHandler.GetOrdersByStatus)
		orders.GET("/:orderId", orderHandler.GetOrder)
		orders.PUT("/:orderId/status", orderHandler.UpdateOrderStatus)
	}

	// Start server
	srv := &http.Server{
		Addr:    ":8080",
		Handler: router,
	}

	// Start server in a goroutine
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// Wait for interrupt signal to gracefully shutdown the server
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit
	log.Println("Shutting down server...")

	// Create a deadline for server shutdown
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatal("Server forced to shutdown:", err)
	}

	log.Println("Server exiting")
}
