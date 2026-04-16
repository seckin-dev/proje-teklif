'use client';

import { io, Socket } from 'socket.io-client';

let socket: Socket | null = null;

export function getSocket(userId: string): Socket {
  if (!socket) {
    socket = io(
      `${process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000'}/notifications`,
      {
        query: { userId },
        transports: ['websocket'],
        autoConnect: true,
      },
    );
  }
  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
}
