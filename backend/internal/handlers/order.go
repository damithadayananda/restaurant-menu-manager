package handlers

import (
	"net/http"
	"restaurant-menu/backend/internal/models"
	"restaurant-menu/backend/internal/repository"

	"github.com/gin-gonic/gin"
)

type OrderHandler struct {
	repo repository.Repository
}

func NewOrderHandler(repo repository.Repository) *OrderHandler {
	return &OrderHandler{repo: repo}
}

type CreateOrderRequest struct {
	TableNumber string `json:"tableNumber" binding:"required"`
	Items       []struct {
		ItemID   string  `json:"itemId" binding:"required"`
		Name     string  `json:"name" binding:"required"`
		Price    float64 `json:"price" binding:"required"`
		Quantity int     `json:"quantity" binding:"required,min=1"`
	} `json:"items" binding:"required,min=1"`
}

func (h *OrderHandler) CreateOrder(c *gin.Context) {
	var req CreateOrderRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify all items exist and are enabled
	for _, item := range req.Items {
		menuItem, err := h.repo.GetItem(c.Request.Context(), item.ItemID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify item"})
			return
		}
		if menuItem == nil || !menuItem.Enabled {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid or disabled item"})
			return
		}
	}

	order := &models.Order{
		Items:       make([]models.OrderItem, len(req.Items)),
		Status:      models.OrderStatusProcessing,
		TableNumber: req.TableNumber,
	}

	for i, item := range req.Items {
		order.Items[i] = models.OrderItem{
			ItemID:   item.ItemID,
			Name:     item.Name,
			Price:    item.Price,
			Quantity: item.Quantity,
		}
	}

	if err := h.repo.CreateOrder(c.Request.Context(), order); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create order"})
		return
	}

	c.JSON(http.StatusCreated, order)
}

type UpdateOrderStatusRequest struct {
	Status models.OrderStatus `json:"status" binding:"required"`
}

func (h *OrderHandler) UpdateOrderStatus(c *gin.Context) {
	orderId := c.Param("orderId")
	var req UpdateOrderStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	// Verify order exists
	order, err := h.repo.GetOrder(c.Request.Context(), orderId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get order"})
		return
	}
	if order == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	if err := h.repo.UpdateOrderStatus(c.Request.Context(), orderId, req.Status); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update order status"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Order status updated successfully"})
}

func (h *OrderHandler) GetOrder(c *gin.Context) {
	orderId := c.Param("orderId")
	order, err := h.repo.GetOrder(c.Request.Context(), orderId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get order"})
		return
	}

	if order == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Order not found"})
		return
	}

	c.JSON(http.StatusOK, order)
}

func (h *OrderHandler) GetActiveOrders(c *gin.Context) {
	orders, err := h.repo.GetActiveOrders(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get active orders"})
		return
	}

	c.JSON(http.StatusOK, orders)
}

func (h *OrderHandler) GetOrdersByStatus(c *gin.Context) {
	status := models.OrderStatus(c.Param("status"))
	orders, err := h.repo.GetOrdersByStatus(c.Request.Context(), status)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get orders"})
		return
	}

	c.JSON(http.StatusOK, orders)
}

func (h *OrderHandler) GetAllOrders(c *gin.Context) {
	orders, err := h.repo.GetAllOrders(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get orders"})
		return
	}

	c.JSON(http.StatusOK, orders)
}
