package handlers

import (
	"net/http"
	"realtime-demo/broadcaster"

	"github.com/gin-gonic/gin"
)

// PollingHandler returns the latest message immediately (non-blocking)
func PollingHandler(b *broadcaster.Broadcaster) gin.HandlerFunc {
	var lastMessage *broadcaster.Message

	// Subscribe to broadcaster to keep track of latest message
	go func() {
		ch := b.Subscribe()
		for msg := range ch {
			msgCopy := msg
			lastMessage = &msgCopy
		}
	}()

	return func(c *gin.Context) {
		if lastMessage != nil {
			c.JSON(http.StatusOK, lastMessage)
		} else {
			c.Status(http.StatusNoContent)
		}
	}
}
