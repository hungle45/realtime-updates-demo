import React from 'react';
import { Layout, Typography, Space } from 'antd';
import { ThunderboltOutlined } from '@ant-design/icons';
import ControlPanel from './components/ControlPanel';
import ShortPolling from './components/ShortPolling';
import LongPolling from './components/LongPolling';
import SSE from './components/SSE';
import WebSocketComp from './components/WebSocket';
import WebRTC from './components/WebRTC';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;

function App() {
  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'space-between',
        padding: '0 48px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <ThunderboltOutlined style={{ fontSize: '36px', color: '#1890ff' }} />
          <Title level={1}>Realtime Updates Demo</Title>
        </div>
        <Text type="secondary" style={{ fontSize: '14px', fontWeight: 500 }}>
          5 Methods Compared
        </Text>
      </Header>
      
      <Content style={{ padding: '48px' }}>
        <Space direction="vertical" size="large" style={{ width: '100%' }}>
          <div className="intro-section">
            <Title level={3}>Compare Real-Time Communication Methods</Title>
            <Text type="secondary" style={{ fontSize: '16px', lineHeight: 1.8 }}>
              Send a broadcast message and observe how different real-time communication protocols deliver it. 
              Each method has unique characteristics, trade-offs, and use cases. Watch the latency, connection behavior, 
              and efficiency of each approach in action.
            </Text>
          </div>
          
          <ControlPanel />
          
          <div className="grid">
            <ShortPolling />
            <LongPolling />
            <SSE />
            <WebSocketComp />
            <WebRTC />
          </div>
        </Space>
      </Content>
      
      <Footer style={{ textAlign: 'center' }}>
        <Text type="secondary">
          Built with <strong>Go (Gin)</strong> + <strong>React</strong> + <strong>WebRTC</strong> • 
          Demonstrating modern real-time communication patterns
        </Text>
      </Footer>
    </Layout>
  );
}

export default App;
