export const startAudioSession = (roomId, peerId) => {
  console.log(`🔊 Starting audio session in room ${roomId} with peer ${peerId}`);
  // TODO: integrate Agora/WebRTC here
  // Example: Agora.joinChannel(roomId, token, peerId);
};

export const endAudioSession = () => {
  console.log('🔕 Ending audio session');
  // TODO: leave channel, clean up streams
  // Example: Agora.leaveChannel();
};
