package handlers

import (
	"net/http"
	"realtime-demo/broadcaster"
	"time"

	"github.com/gin-gonic/gin"
)

func LongPollingHandler(b *broadcaster.Broadcaster) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Subscribe to the broadcaster
		ch := b.Subscribe()
		defer b.Unsubscribe(ch)

		// Set a timeout for long polling (e.g., 30 seconds)
		timeout := time.After(30 * time.Second)

		select {
		case msg := <-ch:
			c.JSON(http.StatusOK, msg)
		case <-timeout:
			c.Status(http.StatusNoContent)
		case <-c.Request.Context().Done():
			// Client disconnected
			return
		}
	}
}
