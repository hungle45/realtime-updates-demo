import React, { useState, useEffect } from 'react';
import { Card, Tag, Typography, Badge } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, SyncOutlined, ApiOutlined } from '@ant-design/icons';
import MessageList from './MessageList';

const { Paragraph } = Typography;

export default function SSE() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('connecting');

  useEffect(() => {
    const eventSource = new EventSource('http://localhost:8080/sse');

    eventSource.onopen = () => {
      setStatus('connected');
    };

    eventSource.onmessage = (event) => {
      if (event.data === 'connected') return;
      try {
        const msg = {
          content: event.data,
          timestamp: Date.now()
        };
        setMessages((prev) => [msg, ...prev].slice(0, 10));
      } catch (e) {
        console.error("SSE parse error", e);
      }
    };

    eventSource.onerror = (err) => {
      console.error("SSE error", err);
      setStatus('error');
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const getStatusTag = () => {
    switch (status) {
      case 'connected': return <Tag icon={<CheckCircleOutlined />} color="success">Connected</Tag>;
      case 'connecting': return <Tag icon={<SyncOutlined spin />} color="processing">Connecting</Tag>;
      case 'error': return <Tag icon={<CloseCircleOutlined />} color="error">Error</Tag>;
      default: return <Tag>Disconnected</Tag>;
    }
  };

  return (
    <Card 
      title={
        <span>
          <ApiOutlined style={{ marginRight: 8 }} />
          Server-Sent Events
          <Badge count={messages.length} showZero style={{ marginLeft: 12 }} />
        </span>
      }
      extra={getStatusTag()} 
      style={{ flex: 1, minWidth: '300px' }}
    >
      <MessageList messages={messages} />
      <Paragraph className="method-description" style={{marginTop: '24px'}}>
        <strong>How it works:</strong> Server pushes updates over a persistent HTTP connection. 
        One-way streaming from server to client, built into browsers.
      </Paragraph>
    </Card>
  );
}
