package handlers

import (
	"log"
	"net/http"
	"realtime-demo/broadcaster"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		return true // Allow all origins for demo
	},
}

func WebSocketHandler(b *broadcaster.Broadcaster) gin.HandlerFunc {
	return func(c *gin.Context) {
		conn, err := upgrader.Upgrade(c.Writer, c.Request, nil)
		if err != nil {
			log.Println("Upgrade error:", err)
			return
		}
		defer conn.Close()

		// Subscribe to the broadcaster
		ch := b.Subscribe()
		defer b.Unsubscribe(ch)

		// Handle disconnection
		go func() {
			for {
				if _, _, err := conn.NextReader(); err != nil {
					conn.Close()
					break
				}
			}
		}()

		for msg := range ch {
			if err := conn.WriteJSON(msg); err != nil {
				log.Println("Write error:", err)
				break
			}
		}
	}
}
