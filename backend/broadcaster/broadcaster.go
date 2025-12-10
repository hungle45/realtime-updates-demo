package broadcaster

import (
	"log"
	"sync"
)

type Message struct {
	Content   string `json:"content"`
	Timestamp int64  `json:"timestamp"`
}

type Broadcaster struct {
	subscribers map[chan Message]bool
	mu          sync.Mutex
}

func NewBroadcaster() *Broadcaster {
	return &Broadcaster{
		subscribers: make(map[chan Message]bool),
	}
}

func (b *Broadcaster) Subscribe() chan Message {
	b.mu.Lock()
	defer b.mu.Unlock()
	ch := make(chan Message, 10) // Buffer to prevent blocking
	b.subscribers[ch] = true
	return ch
}

func (b *Broadcaster) Unsubscribe(ch chan Message) {
	b.mu.Lock()
	defer b.mu.Unlock()
	if _, ok := b.subscribers[ch]; ok {
		delete(b.subscribers, ch)
		close(ch)
	}
}

func (b *Broadcaster) Broadcast(msg Message) {
	b.mu.Lock()
	defer b.mu.Unlock()
	log.Printf("Broadcasting message to %d subscribers", len(b.subscribers))
	for ch := range b.subscribers {
		select {
		case ch <- msg:
		default:
			log.Println("Subscriber buffer full, dropping message")
		}
	}
}
