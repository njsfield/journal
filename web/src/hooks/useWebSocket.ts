import { useEffect } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from '../contexts/AuthContext';

let socket: Socket | null = null;

export function useWebSocket(onAnalysisUpdated: (data: any) => void) {
  const { user } = useAuth();

  useEffect(() => {
    if (!user) return;

    const notificationUrl = import.meta.env.VITE_NOTIFICATION_URL || 'http://localhost:3002';

    // Create socket connection
    socket = io(notificationUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('Socket.IO connected');
      socket?.emit('register', user.userId);
    });

    socket.on('disconnect', () => {
      console.log('Socket.IO disconnected');
    });

    socket.on('analysis.updated', (data) => {
      console.log('Received analysis.updated event:', data);
      onAnalysisUpdated(data);
    });

    return () => {
      socket?.off('analysis.updated');
      socket?.disconnect();
      socket = null;
    };
  }, [user, onAnalysisUpdated]);
}
