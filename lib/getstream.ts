import { StreamChat } from 'stream-chat';

// GetStream configuration
export const STREAM_API_KEY = 'chac68atcgsa';
// Never expose API secret in client apps. Kept here previously for testing.
export const STREAM_API_SECRET = '' as unknown as string;

// Initialize Stream Chat client (client-side)
export const streamClient = StreamChat.getInstance(STREAM_API_KEY);

// Server-side client is not available on Expo client. Tokens must come from your backend.
export const serverClient = undefined as unknown as any;

// Helper function to connect user
export const connectUser = async (userId: string, userToken: string) => {
  try {
    await streamClient.connectUser(
      {
        id: userId,
        name: userId, // You can customize this
      },
      userToken
    );
    console.log('✅ User connected to GetStream');
    return true;
  } catch (error) {
    console.error('❌ Error connecting to GetStream:', error);
    return false;
  }
};

// Helper function to disconnect user
export const disconnectUser = async () => {
  try {
    await streamClient.disconnectUser();
    console.log('✅ User disconnected from GetStream');
    return true;
  } catch (error) {
    console.error('❌ Error disconnecting from GetStream:', error);
    return false;
  }
};

// Helper function to create channel
export const createChannel = async (channelType: string, channelId: string, members: string[]) => {
  try {
    const channel = streamClient.channel(channelType, channelId, {
      members,
    });
    
    await channel.watch();
    console.log('✅ Channel created:', channelId);
    return channel;
  } catch (error) {
    console.error('❌ Error creating channel:', error);
    return null;
  }
};

// Helper function to get channel
export const getChannel = async (channelType: string, channelId: string) => {
  try {
    const channel = streamClient.channel(channelType, channelId);
    await channel.watch();
    return channel;
  } catch (error) {
    console.error('❌ Error getting channel:', error);
    return null;
  }
};

// Generate user token (in production, this should be done server-side)
export const generateUserToken = (userId: string) => {
  // For development with Stream maker plan and dev mode enabled on the app,
  // you can use dev tokens. In production you MUST fetch a token from backend.
  try {
    const token = streamClient.devToken(userId);
    return token;
  } catch (e) {
    return null;
  }
};
