// utils/socket.js
import { io } from 'socket.io-client';

const socket = io('http://10.20.142.200:3000', {
  transports: ['websocket'],
  autoConnect: true,
});

export default socket;
