package main

import (
	"realtime-demo/broadcaster"
	"realtime-demo/handlers"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	b := broadcaster.NewBroadcaster()

	r := gin.Default()

	// CORS configuration
	config := cors.DefaultConfig()
	config.AllowAllOrigins = true
	config.AllowMethods = []string{"GET", "POST", "OPTIONS"}
	config.AllowHeaders = []string{"Content-Type"}
	r.Use(cors.New(config))

	// Handlers
	r.GET("/polling", handlers.PollingHandler(b))
	r.GET("/longpolling", handlers.LongPollingHandler(b))
	r.GET("/sse", handlers.SSEHandler(b))
	r.GET("/websocket", handlers.WebSocketHandler(b))
	r.POST("/webrtc", handlers.WebRTCHandler(b))

	// Broadcast endpoint
	r.POST("/broadcast", func(c *gin.Context) {
		var msg broadcaster.Message
		if err := c.ShouldBindJSON(&msg); err != nil {
			c.JSON(400, gin.H{"error": err.Error()})
			return
		}
		msg.Timestamp = time.Now().UnixMilli()
		b.Broadcast(msg)
		c.Status(200)
	})

	r.Run(":8080")
}
