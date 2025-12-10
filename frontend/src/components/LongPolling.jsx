import React, { useState, useEffect, useRef } from 'react';
import { Card, Tag, Typography, Badge } from 'antd';
import { SyncOutlined, CheckCircleOutlined, CloseCircleOutlined, HourglassOutlined } from '@ant-design/icons';
import MessageList from './MessageList';

const { Paragraph } = Typography;

export default function LongPolling() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('disconnected');
  const isRunning = useRef(true);
  const lastTimestamp = useRef(null);

  useEffect(() => {
    isRunning.current = true;

    const poll = async () => {
      while (isRunning.current) {
        setStatus('waiting');
        try {
          const res = await fetch('http://localhost:8080/longpolling');
          if (res.status === 200) {
            const data = await res.json();
            setMessages((prev) => [data, ...prev].slice(0, 10));
            lastTimestamp.current = data.timestamp;
            setStatus('received');
            await new Promise(resolve => setTimeout(resolve, 100));
          } else if (res.status === 204) {
            // Timeout, immediately poll again
          }
        } catch (err) {
          console.error("Long polling error", err);
          setStatus('error');
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
      }
    };

    poll();

    return () => {
      isRunning.current = false;
    };
  }, []);

  const getStatusTag = () => {
    switch (status) {
      case 'waiting': return <Tag icon={<SyncOutlined spin />} color="processing">Waiting</Tag>;
      case 'received': return <Tag icon={<CheckCircleOutlined />} color="success">Received</Tag>;
      case 'error': return <Tag icon={<CloseCircleOutlined />} color="error">Error</Tag>;
      default: return <Tag>Disconnected</Tag>;
    }
  };

  return (
    <Card
      title={
        <span>
          <HourglassOutlined style={{ marginRight: 8 }} />
          Long Polling
          <Badge count={messages.length} showZero style={{ marginLeft: 12 }} />
        </span>
      }
      extra={getStatusTag()}
      style={{ flex: 1, minWidth: '300px' }}
    >
      <MessageList messages={messages} />
      <Paragraph className="method-description" style={{ marginTop: '24px' }}>
        <strong>How it works:</strong> Server holds the request open until a message arrives (up to 30s).
        More efficient than short polling, reduces unnecessary requests.
      </Paragraph>
    </Card>
  );
}
