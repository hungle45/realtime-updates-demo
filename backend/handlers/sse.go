package handlers

import (
	"realtime-demo/broadcaster"

	"github.com/gin-gonic/gin"
)

func SSEHandler(b *broadcaster.Broadcaster) gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Writer.Header().Set("Content-Type", "text/event-stream")
		c.Writer.Header().Set("Cache-Control", "no-cache")
		c.Writer.Header().Set("Connection", "keep-alive")
		c.Writer.Header().Set("Access-Control-Allow-Origin", "*")

		ch := b.Subscribe()
		defer b.Unsubscribe(ch)

		// Notify the client that the connection is established
		c.SSEvent("message", "connected")
		c.Writer.Flush()

		for {
			select {
			case msg := <-ch:
				c.SSEvent("message", msg.Content)
				c.Writer.Flush()
			case <-c.Request.Context().Done():
				return
			}
		}
	}
}
