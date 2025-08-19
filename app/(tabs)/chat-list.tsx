import React, { useState, useEffect } from 'react';
import { View, ScrollView, Pressable, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { useColorScheme } from '~/lib/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { auth, getUserChats, getUserProfile } from '~/firebaseConfig';

type ChatPreview = {
  id: string;
  name: string;
  lastMessage: string;
  lastMessageTime: number;
  unreadCount: number;
  participants: string[];
  isGroup: boolean;
};

export default function ChatListScreen() {
  const { colors, colorScheme } = useColorScheme();
  const router = useRouter();
  const user = auth.currentUser;
  
  const [chats, setChats] = useState<ChatPreview[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's chats
  useEffect(() => {
    if (!user) return;
    
    const fetchChats = async () => {
      setLoading(true);
      try {
        const userChats = await getUserChats(user.uid);
        console.log('📱 User chats:', userChats);
        
        // Convert to chat previews
        const chatPreviews: ChatPreview[] = [];
        
        for (const chat of userChats) {
          if (chat.participants.length === 2) {
            // Direct chat - get other participant's name
            const otherUserId = chat.participants.find(pid => pid !== user.uid);
            if (otherUserId) {
              const otherUserProfile = await getUserProfile(otherUserId);
              const chatPreview: ChatPreview = {
                id: chat.id,
                name: otherUserProfile?.fullName || 'Unknown User',
                lastMessage: chat.lastMessage || 'No messages yet',
                lastMessageTime: chat.lastMessageTime || chat.lastActivity,
                unreadCount: 0, // TODO: Calculate unread count
                participants: chat.participants,
                isGroup: false
              };
              chatPreviews.push(chatPreview);
            }
          } else {
            // Group chat
            const chatPreview: ChatPreview = {
              id: chat.id,
              name: chat.name || `Group (${chat.participants.length} members)`,
              lastMessage: chat.lastMessage || 'No messages yet',
              lastMessageTime: chat.lastMessageTime || chat.lastActivity,
              unreadCount: 0, // TODO: Calculate unread count
              participants: chat.participants,
              isGroup: true
            };
            chatPreviews.push(chatPreview);
          }
        }
        
        // Sort by last activity
        chatPreviews.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
        setChats(chatPreviews);
        
      } catch (error) {
        console.error('Error fetching chats:', error);
        Alert.alert('Error', 'Failed to load chats');
      } finally {
        setLoading(false);
      }
    };
    
    fetchChats();
  }, [user]);

  const formatTimeAgo = (timestamp: number) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  const handleChatPress = (chat: ChatPreview) => {
    if (chat.isGroup) {
      router.push(`/(tabs)/chat?groupId=${chat.id}&groupName=${chat.name}`);
    } else {
      const otherUserId = chat.participants.find(pid => pid !== user?.uid);
      if (otherUserId) {
        router.push(`/(tabs)/chat?partnerId=${otherUserId}&partnerName=${chat.name}`);
      }
    }
  };

  const handleNewChat = () => {
    // TODO: Navigate to user selection screen
    Alert.alert('New Chat', 'Feature coming soon!');
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.root, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text variant="subhead" color="tertiary" className="mt-3">Loading chats...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.root }}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      
      {/* Header */}
      <View style={{ 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        paddingHorizontal: 20, 
        paddingTop: 60,
        paddingBottom: 20,
        backgroundColor: colors.card, 
        borderBottomWidth: 1, 
        borderColor: colors.grey6,
      }}>
        <View style={{ flex: 1 }}>
          <Text variant="title2" className="font-bold" style={{ color: colors.foreground }}>
            Messages
          </Text>
          <Text variant="subhead" color="tertiary">
            {chats.length} conversation{chats.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <Pressable 
          onPress={handleNewChat}
          style={{ 
            padding: 12, 
            backgroundColor: colors.primary, 
            borderRadius: 24,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Ionicons name="add-outline" color="#fff" size={20} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {chats.length === 0 ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Ionicons name="chatbubbles-outline" size={64} color={colors.grey} />
            <Text variant="title3" className="font-medium mt-4" style={{ color: colors.foreground }}>
              No conversations yet
            </Text>
            <Text color="tertiary" className="text-center mt-2">
              Start chatting with study partners to see your conversations here
            </Text>
          </View>
        ) : (
          <View style={{ padding: 20 }}>
            {chats.map((chat) => (
              <Pressable
                key={chat.id}
                onPress={() => handleChatPress(chat)}
                style={{
                  backgroundColor: colors.card,
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: colors.grey6,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.05,
                  shadowRadius: 8,
                  elevation: 2,
                }}
              >
                <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
                  {/* Avatar */}
                  <View style={{ 
                    width: 48, 
                    height: 48, 
                    borderRadius: 24, 
                    backgroundColor: colors.primary, 
                    alignItems: 'center', 
                    justifyContent: 'center',
                  }}>
                    <Ionicons 
                      name={chat.isGroup ? 'people-outline' : 'person-outline'} 
                      color="#fff" 
                      size={24} 
                    />
                  </View>
                  
                  {/* Chat Info */}
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
                      <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
                        {chat.name}
                      </Text>
                      <Text variant="caption2" color="tertiary">
                        {formatTimeAgo(chat.lastMessageTime)}
                      </Text>
                    </View>
                    
                    <Text 
                      variant="caption1" 
                      color="tertiary" 
                      numberOfLines={2}
                      style={{ lineHeight: 18 }}
                    >
                      {chat.lastMessage}
                    </Text>
                    
                    {chat.unreadCount > 0 && (
                      <View style={{ 
                        backgroundColor: colors.primary, 
                        borderRadius: 10, 
                        paddingHorizontal: 8, 
                        paddingVertical: 2,
                        alignSelf: 'flex-start',
                        marginTop: 4
                      }}>
                        <Text variant="caption2" className="text-white font-bold">
                          {chat.unreadCount}
                        </Text>
                      </View>
                    )}
                  </View>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}


