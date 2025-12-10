import React, { useState, useEffect, useRef } from 'react';
import { Card, Tag, Typography, Badge } from 'antd';
import { SyncOutlined, CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import MessageList from './MessageList';

const { Paragraph } = Typography;

export default function ShortPolling() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('disconnected');
  const [lastMessageId, setLastMessageId] = useState(null);

  useEffect(() => {
    setStatus('polling');
    
    // Poll every 1 second
    const interval = setInterval(async () => {
      try {
        const res = await fetch('http://localhost:8080/polling');
        if (res.status === 200) {
          const data = await res.json();
          // Only add if it's a new message
          if (data.timestamp !== lastMessageId) {
            setMessages((prev) => [data, ...prev].slice(0, 10));
            setLastMessageId(data.timestamp);
            setStatus('received');
            // Reset to polling after a brief moment
            setTimeout(() => setStatus('polling'), 500);
          }
        }
      } catch (err) {
        console.error("Polling error", err);
        setStatus('error');
      }
    }, 1000); // Poll every 1 second

    return () => {
      clearInterval(interval);
    };
  }, [lastMessageId]);

  const getStatusTag = () => {
    switch (status) {
      case 'polling': return <Tag icon={<SyncOutlined spin />} color="processing">Polling</Tag>;
      case 'received': return <Tag icon={<CheckCircleOutlined />} color="success">Received</Tag>;
      case 'error': return <Tag icon={<CloseCircleOutlined />} color="error">Error</Tag>;
      default: return <Tag>Disconnected</Tag>;
    }
  };

  return (
    <Card 
      title={
        <span>
          <ClockCircleOutlined style={{ marginRight: 8 }} />
          Short Polling
          <Badge count={messages.length} showZero style={{ marginLeft: 12 }} />
        </span>
      }
      extra={getStatusTag()} 
      style={{ flex: 1, minWidth: '300px' }}
    >
      <MessageList messages={messages} />
      <Paragraph className="method-description" style={{marginTop: '24px'}}>
        <strong>How it works:</strong> Client sends requests every 1 second to check for new messages. 
        Simple but inefficient due to constant polling.
      </Paragraph>
    </Card>
  );
}
