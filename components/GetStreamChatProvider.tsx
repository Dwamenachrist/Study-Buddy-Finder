import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, Alert } from 'react-native';
import {
  Chat,
  Channel,
  ChannelList,
  MessageInput,
  MessageList,
  OverlayProvider,
  StreamChat as StreamChatType,
  useCreateChatClient,
} from 'stream-chat-expo';
import { STREAM_API_KEY, generateUserToken } from '../lib/getstream';

interface GetStreamChatProviderProps {
  children: React.ReactNode;
}

interface ChatScreenProps {
  channelId?: string;
  channelType?: string;
}

export const GetStreamChatProvider: React.FC<GetStreamChatProviderProps> = ({ children }) => {
  const [userId, setUserId] = useState('expo_user_' + Date.now());
  const [token, setToken] = useState<string | undefined>(undefined);

  useEffect(() => {
    const fixed = process.env.EXPO_PUBLIC_STREAM_USER_TOKEN;
    const fixedUserId = process.env.EXPO_PUBLIC_STREAM_USER_ID;
    const endpoint = process.env.EXPO_PUBLIC_STREAM_TOKEN_ENDPOINT || 'http://localhost:5050/token';
    if (fixed) {
      if (fixedUserId) setUserId(fixedUserId);
      setToken(fixed);
      return;
    }
    const init = async () => {
      if (endpoint) {
        try {
          const res = await fetch(`${endpoint}?user_id=${encodeURIComponent(userId)}`);
          const json = await res.json();
          if (json?.token) setToken(json.token);
        } catch (e) {
          // fallback
        }
      }
      if (!token) {
        const dev = generateUserToken(userId);
        setToken(dev || undefined);
      }
    };
    init();
  }, [userId]);

  const client = useCreateChatClient(
    token
      ? {
          apiKey: STREAM_API_KEY,
          userData: { id: userId, name: 'Expo Tester' },
          tokenOrProvider: token,
        }
      : undefined
  );

  if (!client) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0066FF" />
        <Text style={{ marginTop: 16, fontSize: 16 }}>Initializing Chat...</Text>
      </View>
    );
  }

  return (
    <OverlayProvider>
      <Chat client={client}>
        {children}
      </Chat>
    </OverlayProvider>
  );
};

// Main Chat Screen Component
export const GetStreamChatScreen: React.FC<ChatScreenProps> = ({ 
  channelId = 'general', 
  channelType = 'messaging' 
}) => {
  const [channel, setChannel] = useState<any>(null);
  const [client, setClient] = useState<any>(null);

  useEffect(() => {
    const initChannel = async () => {
      try {
        if (!channelId) return;

        // Get the StreamChat instance
        const stream = client;
        
        // Create or get channel
        const newChannel = stream.channel(channelType, channelId, {
          name: channelId === 'general' ? 'General Chat' : `Chat ${channelId}`,
          members: [stream.userID || ''],
        });

        if (newChannel) {
          await newChannel.watch();
          setChannel(newChannel);
          setClient(stream);
          console.log('✅ Channel initialized:', channelId);
        }
      } catch (error) {
        console.error('❌ Error initializing channel:', error);
      }
    };

    initChannel();
  }, [channelId, channelType]);

  if (!channel) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0066FF" />
        <Text style={{ marginTop: 16, fontSize: 16 }}>Loading Channel...</Text>
      </View>
    );
  }

  return (
    <Channel channel={channel}>
      <View style={{ flex: 1 }}>
        <MessageList />
        <MessageInput />
      </View>
    </Channel>
  );
};

// Channel List Component
export const GetStreamChannelList: React.FC = () => {
  const [channels, setChannels] = useState<any[]>([]);

  useEffect(() => {
    const loadChannels = async () => {
      try {
        // Get StreamChat instance
        const streamClient = StreamChat.getInstance(STREAM_API_KEY);
        
        // Get user's channels
        const filter = { members: { $in: [streamClient.userID || ''] } };
        const sort = [{ last_message_at: -1 }];
        
        const response = await streamClient.queryChannels(filter, sort, {
          limit: 20,
        });

        if (response) {
          setChannels(response);
        }
      } catch (error) {
        console.error('❌ Error loading channels:', error);
      }
    };

    loadChannels();
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <Text style={{ fontSize: 18, fontWeight: 'bold', padding: 16 }}>
        Your Chats
      </Text>
      {channels.map((channel) => (
        <View key={channel.cid} style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#eee' }}>
          <Text style={{ fontSize: 16, fontWeight: '600' }}>
            {channel.data?.name || channel.id}
          </Text>
          <Text style={{ fontSize: 14, color: '#666', marginTop: 4 }}>
            {channel.state.lastMessage?.text || 'No messages yet'}
          </Text>
        </View>
      ))}
    </View>
  );
};
