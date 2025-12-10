import React from 'react';
import { List, Typography, Empty } from 'antd';
import { InboxOutlined } from '@ant-design/icons';

const { Text } = Typography;

export default function MessageList({ messages }) {
  if (messages.length === 0) {
    return (
      <div style={{ 
        height: '200px', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        border: '1px dashed #d9d9d9',
        borderRadius: '8px',
        background: '#fafafa'
      }}>
        <Empty 
          image={<InboxOutlined style={{ fontSize: 48, color: '#bfbfbf' }} />}
          description={<Text type="secondary">No messages yet</Text>}
        />
      </div>
    );
  }

  return (
    <div style={{ 
      height: '200px', 
      overflowY: 'auto', 
      border: '1px solid #f0f0f0', 
      borderRadius: '8px', 
      padding: '12px',
      background: '#ffffff'
    }}>
      <List
        size="small"
        dataSource={messages}
        renderItem={(msg, index) => (
          <List.Item style={{ 
            animation: 'slideIn 0.3s ease-out',
            animationDelay: `${index * 0.05}s`,
            opacity: 0,
            animationFillMode: 'forwards'
          }}>
            <List.Item.Meta
              title={
                <Text type="secondary" style={{ fontSize: '11px' }}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </Text>
              }
              description={
                <Text strong style={{ fontSize: '14px' }}>
                  {msg.content}
                </Text>
              }
            />
          </List.Item>
        )}
      />
    </div>
  );
}
