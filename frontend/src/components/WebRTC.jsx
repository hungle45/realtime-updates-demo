import React, { useState, useEffect, useRef } from 'react';
import { Card, Tag, Typography, Badge } from 'antd';
import { CheckCircleOutlined, CloseCircleOutlined, SyncOutlined, GlobalOutlined } from '@ant-design/icons';
import MessageList from './MessageList';

const { Paragraph } = Typography;

export default function WebRTC() {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState('connecting');
  const pc = useRef(null);

  useEffect(() => {
    const startWebRTC = async () => {
      setStatus('connecting');
      pc.current = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }]
      });

      // Create Data Channel (Client Initiated)
      const dc = pc.current.createDataChannel("updates");
      
      dc.onopen = () => {
        console.log("DataChannel Open");
        setStatus('connected');
      };
      
      dc.onclose = () => {
        console.log("DataChannel Closed");
        setStatus('disconnected');
      };

      dc.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          setMessages((prev) => [msg, ...prev].slice(0, 10));
        } catch (err) {
          console.error("WebRTC parse error", err);
        }
      };

      // Create offer
      const offer = await pc.current.createOffer();
      await pc.current.setLocalDescription(offer);

      // Wait for ICE gathering to complete
      await new Promise((resolve) => {
        if (pc.current.iceGatheringState === 'complete') {
          resolve();
        } else {
          const checkState = () => {
            if (pc.current.iceGatheringState === 'complete') {
              pc.current.removeEventListener('icegatheringstatechange', checkState);
              resolve();
            }
          };
          pc.current.addEventListener('icegatheringstatechange', checkState);
        }
      });

      // Send offer to backend
      try {
        const res = await fetch('http://localhost:8080/webrtc', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(pc.current.localDescription),
        });

        if (!res.ok) throw new Error('Failed to get answer');

        const answer = await res.json();
        await pc.current.setRemoteDescription(answer);
      } catch (err) {
        console.error("WebRTC error", err);
        setStatus('error');
      }
    };

    startWebRTC();

    return () => {
      if (pc.current) pc.current.close();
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
          <GlobalOutlined style={{ marginRight: 8 }} />
          WebRTC
          <Badge count={messages.length} showZero style={{ marginLeft: 12 }} />
        </span>
      }
      extra={getStatusTag()} 
      style={{ flex: 1, minWidth: '300px' }}
    >
      <MessageList messages={messages} />
      <Paragraph className="method-description" style={{marginTop: '24px'}}>
        <strong>How it works:</strong> Peer-to-peer connection with DataChannel for real-time data transfer. 
        Ultra-low latency, commonly used for video/audio streaming.
      </Paragraph>
    </Card>
  );
}
