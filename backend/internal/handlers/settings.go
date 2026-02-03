package handlers

import (
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"restaurant-menu/backend/internal/models"
	"restaurant-menu/backend/internal/repository"
)

type SettingsHandler struct {
	repo repository.Repository
}

func NewSettingsHandler(repo repository.Repository) *SettingsHandler {
	return &SettingsHandler{repo: repo}
}

func (h *SettingsHandler) GetCustomerPageSettings(c *gin.Context) {
	settings, err := h.repo.GetCustomerPageSettings(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to fetch settings"})
		return
	}

	c.JSON(http.StatusOK, settings)
}

func (h *SettingsHandler) UpdateCustomerPageSettings(c *gin.Context) {
	var settings models.CustomerPageSettings
	if err := c.ShouldBindJSON(&settings); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	settings.UpdatedAt = time.Now()

	if err := h.repo.UpdateCustomerPageSettings(c.Request.Context(), &settings); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Failed to update settings"})
		return
	}

	c.JSON(http.StatusOK, settings)
}
