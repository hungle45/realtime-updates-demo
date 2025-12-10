package handlers

import (
	"encoding/json"
	"log"
	"net/http"
	"realtime-demo/broadcaster"

	"github.com/gin-gonic/gin"
	"github.com/pion/webrtc/v3"
)

func WebRTCHandler(b *broadcaster.Broadcaster) gin.HandlerFunc {
	return func(c *gin.Context) {
		// Prepare the configuration
		config := webrtc.Configuration{
			ICEServers: []webrtc.ICEServer{
				{
					URLs: []string{"stun:stun.l.google.com:19302"},
				},
			},
		}

		// Create a new PeerConnection
		peerConnection, err := webrtc.NewPeerConnection(config)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		// Register data channel creation handling
		peerConnection.OnDataChannel(func(d *webrtc.DataChannel) {
			log.Printf("New DataChannel %s %d\n", d.Label(), d.ID())

			// Register channel opening handling
			d.OnOpen(func() {
				log.Println("Data channel is open")
				ch := b.Subscribe()

				// Handle cleanup on close
				d.OnClose(func() {
					b.Unsubscribe(ch)
					log.Println("Data channel closed")
				})

				// Send messages
				go func() {
					for msg := range ch {
						msgBytes, err := json.Marshal(msg)
						if err != nil {
							continue
						}
						if err := d.SendText(string(msgBytes)); err != nil {
							log.Println("DataChannel send error:", err)
							return
						}
					}
				}()
			})
		})

		// Parse the offer from the client
		var offer webrtc.SessionDescription
		if err := c.ShouldBindJSON(&offer); err != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
			return
		}

		// Set the remote SessionDescription
		if err := peerConnection.SetRemoteDescription(offer); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		// Create an answer
		answer, err := peerConnection.CreateAnswer(nil)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		// Create channel that is blocked until ICE Gathering is complete
		gatherComplete := webrtc.GatheringCompletePromise(peerConnection)

		// Sets the LocalDescription, and starts our UDP listeners
		if err := peerConnection.SetLocalDescription(answer); err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": err.Error()})
			return
		}

		// Block until ICE Gathering is complete
		<-gatherComplete

		// Output the answer
		c.JSON(http.StatusOK, peerConnection.LocalDescription())
	}
}
