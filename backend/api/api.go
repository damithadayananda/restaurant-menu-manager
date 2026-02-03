package api

import (
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"restaurant-menu/backend/internal/handlers"
	"restaurant-menu/backend/internal/middleware"
	"restaurant-menu/backend/internal/models"
	"restaurant-menu/backend/internal/repository"
)

func Init(router *gin.Engine, repo *repository.MongoDBRepository) {

	// Initialize handlers
	authHandler := handlers.NewAuthHandler(repo)
	categoryHandler := handlers.NewCategoryHandler(repo)
	itemHandler := handlers.NewItemHandler(repo)
	orderHandler := handlers.NewOrderHandler(repo)

	// CORS

	router.Use(cors.New(cors.Config{
		AllowOrigins:     []string{"http://localhost:3000", "http://localhost:8080"}, // Add your frontend URLs
		AllowMethods:     []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
	}))

	// Public routes
	public := router.Group("/api/v1/public")
	{
		// Auth routes
		public.POST("/auth/login", authHandler.Login)
		public.POST("/auth/register", authHandler.Register)

		// Public menu routes
		public.GET("/categories", categoryHandler.GetEnabledCategories)
		public.GET("/categories/:categoryId/items/enabled", itemHandler.GetEnabledItemsByCategory)
		public.POST("/orders", orderHandler.CreateOrder)
	}

	// Protected routes
	protected := router.Group("/api/v1")
	protected.Use(middleware.AuthMiddleware())
	{
		// Admin-only routes
		admin := protected.Group("/admin")
		admin.Use(middleware.RequireRole(models.RoleAdmin))
		{
			admin.GET("/users", authHandler.GetAllUsers)
			admin.GET("/users/pending", authHandler.GetPendingUsers)
			admin.POST("/users/:userId/approve", authHandler.ApproveUser)
			admin.POST("/users/:userId/reject", authHandler.RejectUser)
			admin.PUT("/users/:userId/role", authHandler.UpdateUserRole)
			admin.PUT("/users/:userId/status", authHandler.UpdateUserStatus)
		}

		// User management routes (admin only)
		//users := protected.Group("/users")
		//users.Use(middleware.RequireRole(models.RoleAdmin))
		//{
		//	users.GET("", authHandler.GetAllUsers)
		//	users.PUT("/:userId/role", authHandler.UpdateUserRole)
		//}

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
	}

}
