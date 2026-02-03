package handlers

import (
	"net/http"
	"restaurant-menu/backend/internal/models"
	"restaurant-menu/backend/internal/repository"

	"github.com/gin-gonic/gin"
	"go.mongodb.org/mongo-driver/bson/primitive"
)

type ItemHandler struct {
	repo repository.Repository
}

func NewItemHandler(repo repository.Repository) *ItemHandler {
	return &ItemHandler{repo: repo}
}

type CreateItemRequest struct {
	CategoryID string  `json:"categoryId" binding:"required"`
	Title      string  `json:"name" binding:"required"`
	ImageURL   string  `json:"imageURL" binding:"required"`
	Price      float64 `json:"price" binding:"required"`
}

func (h *ItemHandler) CreateItem(c *gin.Context) {
	var req CreateItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	categoryID, err := primitive.ObjectIDFromHex(req.CategoryID)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid category ID"})
		return
	}

	// Verify category exists
	category, err := h.repo.GetCategory(c.Request.Context(), req.CategoryID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to verify category"})
		return
	}
	if category == nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Category not found"})
		return
	}

	item := &models.Item{
		CategoryID: categoryID,
		Title:      req.Title,
		ImageURL:   req.ImageURL,
		Price:      req.Price,
		Enabled:    true,
	}

	if err := h.repo.CreateItem(c.Request.Context(), item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create item"})
		return
	}

	c.JSON(http.StatusCreated, item)
}

type UpdateItemRequest struct {
	Title      string  `json:"name"`
	ImageURL   string  `json:"imageURL"`
	Price      float64 `json:"price"`
	Enabled    bool    `json:"enabled"`
	CategoryID string  `json:"categoryId"`
}

func (h *ItemHandler) UpdateItem(c *gin.Context) {
	itemId := c.Param("itemId")
	_, err := primitive.ObjectIDFromHex(itemId)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item ID"})
		return
	}

	var req UpdateItemRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	item, err := h.repo.GetItem(c.Request.Context(), itemId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get item"})
		return
	}

	if item == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Item not found"})
		return
	}

	if req.Title != "" {
		item.Title = req.Title
	}
	if req.ImageURL != "" {
		item.ImageURL = req.ImageURL
	}
	if req.Price != 0 {
		item.Price = req.Price
	}
	item.Enabled = req.Enabled

	if req.CategoryID != item.CategoryID.String() {
		categoryID, err := primitive.ObjectIDFromHex(req.CategoryID)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid category ID"})
			return
		}
		item.CategoryID = categoryID
	}

	if err := h.repo.UpdateItem(c.Request.Context(), item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update item"})
		return
	}

	c.JSON(http.StatusOK, item)
}

func (h *ItemHandler) DeleteItem(c *gin.Context) {
	itemId := c.Param("itemId")
	if err := h.repo.DeleteItem(c.Request.Context(), itemId); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete item"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Item deleted successfully"})
}

func (h *ItemHandler) GetItem(c *gin.Context) {
	itemId := c.Param("itemId")
	item, err := h.repo.GetItem(c.Request.Context(), itemId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get item"})
		return
	}

	if item == nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Item not found"})
		return
	}

	c.JSON(http.StatusOK, item)
}

func (h *ItemHandler) GetEnabledItemsByCategory(c *gin.Context) {
	categoryId := c.Param("categoryId")
	items, err := h.repo.GetEnabledItemsByCategory(c.Request.Context(), categoryId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get items"})
		return
	}

	c.JSON(http.StatusOK, items)
}

func (h *ItemHandler) GetItemsByCategory(c *gin.Context) {
	categoryId := c.Param("categoryId")
	items, err := h.repo.GetItemsByCategory(c.Request.Context(), categoryId)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get items"})
		return
	}

	c.JSON(http.StatusOK, items)
}

func (h *ItemHandler) GetAllItems(c *gin.Context) {
	items, err := h.repo.GetAllItems(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to get items"})
		return
	}

	c.JSON(http.StatusOK, items)
}

// GetMenuItems handles GET /api/v1/admin/items
func (h *ItemHandler) GetMenuItems(c *gin.Context) {
	items, err := h.repo.GetAllItems(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch menu items"})
		return
	}
	c.JSON(http.StatusOK, items)
}

// GetEnabledMenuItems handles GET /api/v1/public/items
func (h *ItemHandler) GetEnabledMenuItems(c *gin.Context) {
	// Get category ID from query parameter if provided
	categoryID := c.Query("categoryId")
	var items []*models.Item
	var err error

	if categoryID != "" {
		// Validate category ID
		_, err := primitive.ObjectIDFromHex(categoryID)
		if err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid category ID"})
			return
		}
		items, err = h.repo.GetEnabledItemsByCategory(c.Request.Context(), categoryID)
	} else {
		// If no category specified, get all enabled items
		allItems, err := h.repo.GetAllItems(c.Request.Context())
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch menu items"})
			return
		}
		// Filter enabled items
		for _, item := range allItems {
			if item.Enabled {
				items = append(items, item)
			}
		}
	}

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch menu items"})
		return
	}
	c.JSON(http.StatusOK, items)
}

// CreateMenuItem handles POST /api/v1/admin/items
func (h *ItemHandler) CreateMenuItem(c *gin.Context) {
	var item models.Item
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	// Set default enabled status if not provided
	item.Enabled = true

	if err := h.repo.CreateItem(c.Request.Context(), &item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to create menu item"})
		return
	}

	c.JSON(http.StatusCreated, item)
}

// UpdateMenuItem handles PUT /api/v1/admin/items/:id
func (h *ItemHandler) UpdateMenuItem(c *gin.Context) {
	id := c.Param("id")
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item ID"})
		return
	}

	var item models.Item
	if err := c.ShouldBindJSON(&item); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid request body"})
		return
	}

	item.ID = objectID
	if err := h.repo.UpdateItem(c.Request.Context(), &item); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update menu item"})
		return
	}

	c.JSON(http.StatusOK, item)
}

// DeleteMenuItem handles DELETE /api/v1/admin/items/:id
func (h *ItemHandler) DeleteMenuItem(c *gin.Context) {
	id := c.Param("id")
	objectID, err := primitive.ObjectIDFromHex(id)
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Invalid item ID"})
		return
	}

	if err := h.repo.DeleteItem(c.Request.Context(), objectID.Hex()); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to delete menu item"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Menu item deleted successfully"})
}
