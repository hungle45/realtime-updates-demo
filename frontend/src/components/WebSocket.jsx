import React, { useState, useEffect, useRef } from 'react';
import { Card, Tag, Typography, Badge } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, SyncOutlined, SwapOutlined } from '@ant-design/icons';
import MessageList from './MessageList';

const { Paragraph } = Typography;

export default function WebSocketComp() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('connecting');
  const ws = useRef(null);

  useEffect(() => {
    ws.current = new WebSocket('ws://localhost:8080/websocket');

    ws.current.onopen = () => {
      setStatus('connected');
    };

    ws.current.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        setMessages((prev) => [msg, ...prev].slice(0, 10));
      } catch (e) {
        console.error("WS parse error", e);
      }
    };

    ws.current.onclose = () => {
      setStatus('disconnected');
    };

    ws.current.onerror = (err) => {
      console.error("WS error", err);
      setStatus('error');
    };

    return () => {
      if (ws.current) ws.current.close();
    };
  }, []);

  const getStatusTag = () => {
    switch (status) {
      case 'connected': return <Tag icon={<CheckCircleOutlined />} color="success">Connected</Tag>;
      case 'connecting': return <Tag icon={<SyncOutlined spin />} color="processing">Connecting</Tag>;
      case 'error': return <Tag icon={<CloseCircleOutlined />} color="error">Error</Tag>;
      default: return <Tag color="default">Disconnected</Tag>;
    }
  };

  return (
    <Card 
      title={
        <span>
          <SwapOutlined style={{ marginRight: 8 }} />
          WebSocket
          <Badge count={messages.length} showZero style={{ marginLeft: 12 }} />
        </span>
      }
      extra={getStatusTag()} 
      style={{ flex: 1, minWidth: '300px' }}
    >
      <MessageList messages={messages} />
      <Paragraph className="method-description" style={{marginTop: '24px'}}>
        <strong>How it works:</strong> Full-duplex bidirectional communication over a single TCP connection. 
        Real-time, low latency, perfect for chat and live updates.
      </Paragraph>
    </Card>
  );
}
