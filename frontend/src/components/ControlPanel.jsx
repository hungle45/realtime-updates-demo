import React, { useState } from 'react';
import { Card, Input, Button, message as antMessage, Space } from 'antd';
import { SendOutlined, RocketOutlined } from '@ant-design/icons';

export default function ControlPanel() {
  const [msgContent, setMsgContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleBroadcast = async () => {
    if (!msgContent) {
      antMessage.warning('Please enter a message');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8080/broadcast', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: msgContent }),
      });
      if (res.ok) {
        antMessage.success('Message broadcasted to all channels!');
        setMsgContent('');
      } else {
        antMessage.error('Failed to send broadcast');
      }
    } catch (err) {
      antMessage.error('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card 
      className="control-panel-card"
      title={
        <Space>
          <RocketOutlined />
          <span>Broadcast Control Panel</span>
        </Space>
      }
    >
      <Space.Compact style={{ width: '100%' }} size="large">
        <Input
          value={msgContent}
          onChange={(e) => setMsgContent(e.target.value)}
          placeholder="Type your message here..."
          onPressEnter={handleBroadcast}
          size="large"
          style={{ flex: 1 }}
        />
        <Button 
          type="primary" 
          icon={<SendOutlined />} 
          loading={loading} 
          onClick={handleBroadcast}
          size="large"
        >
          Send Broadcast
        </Button>
      </Space.Compact>
    </Card>
  );
}
