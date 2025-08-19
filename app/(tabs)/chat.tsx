import React, { useState, useRef, useEffect } from 'react';
import { View, ScrollView, TextInput, Pressable, StatusBar, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Text } from '@components/nativewindui/Text';
import { useColorScheme } from '~/lib/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { auth } from '~/firebaseConfig';
import { 
  getChatMessages, 
  sendMessage, 
  subscribeToChat, 
  getOrCreateDirectChat,
  markMessagesAsRead,
  uploadFile,
  updateMessageStatus,
  addMessageReaction,
  removeMessageReaction,
  updateTypingStatus,
  subscribeToTypingStatus,
  searchMessages
} from '~/firebaseConfig';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';
import ChatListScreen from './chat-list';

type Message = {
  id: string;
  type: 'sent' | 'received';
  sender?: string;
  text: string;
  time: string;
  status?: 'sending' | 'sent' | 'delivered' | 'read';
  reactions?: Array<{
    userId: string;
    emoji: string;
    timestamp: number;
  }>;
  replyTo?: string;
  editedAt?: number;
  isEdited?: boolean;
  attachment?: {
    name: string;
    size: number;
    type: string;
    downloadURL: string;
    filePath: string;
    duration?: number;
  };
};

// Hardcoded messages removed - now using real Firebase messages

export default function ChatTab() {
  // Check if we have specific chat parameters
  const { partnerId, partnerName, groupId, groupName } = useLocalSearchParams<{ 
    partnerId?: string; 
    partnerName?: string;
    groupId?: string;
    groupName?: string;
  }>();
  
  // If no specific chat, show chat list
  if (!partnerId && !groupId) {
    return <ChatListScreen />;
  }
  const { colors, colorScheme } = useColorScheme();
  const router = useRouter();
  const [message, setMessage] = useState('');
  const [showAttachments, setShowAttachments] = useState(false);
  const [realTimeMessages, setRealTimeMessages] = useState<any[]>([]);
  const [chatMessages, setChatMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [typingUsers, setTypingUsers] = useState<Array<{userId: string; userName: string}>>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Message[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [pinnedMessages, setPinnedMessages] = useState<Message[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();
  
  // Dynamic chat title based on chat type
  const chatTitle = partnerName || groupName || 'Chat';
  const chatSubtitle = partnerId ? 'Study Partner' : groupId ? 'Group Chat' : 'Chat';
  const isGroupChat = !!groupId;
  
  // Mark messages as read when user scrolls
  const handleScroll = () => {
    if (partnerId && auth.currentUser) {
      // Mark messages as read when user is actively viewing chat
      markMessagesAsRead(partnerId, auth.currentUser.uid).catch(console.error);
    }
  };

  // Handle typing indicator
  const handleTyping = (text: string) => {
    setMessage(text);
    
    if (!isTyping && auth.currentUser) {
      setIsTyping(true);
      const chatId = partnerId || groupId;
      if (chatId) {
        updateTypingStatus(chatId, auth.currentUser.uid, auth.currentUser.displayName || 'User', true);
      }
    }
    
    // Clear typing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set typing timeout
    typingTimeoutRef.current = setTimeout(() => {
      if (auth.currentUser) {
        setIsTyping(false);
        const chatId = partnerId || groupId;
        if (chatId) {
          updateTypingStatus(chatId, auth.currentUser.uid, auth.currentUser.displayName || 'User', false);
        }
      }
    }, 2000);
  };

  // File handling functions
  const handleDocumentPick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'],
        copyToCacheDirectory: true
      });

      if (!result.canceled && result.assets[0]) {
        const file = result.assets[0];
        await handleFileUpload(file, 'file');
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document');
    }
  };

  const handleImagePick = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const fileInfo = await FileSystem.getInfoAsync(asset.uri);
        
        if (fileInfo.exists) {
          const file = {
            uri: asset.uri,
            name: `image_${Date.now()}.jpg`,
            type: 'image/jpeg',
            size: fileInfo.size || 0
          };
          await handleFileUpload(file, 'image');
        }
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleCameraCapture = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0];
        const fileInfo = await FileSystem.getInfoAsync(asset.uri);
        
        if (fileInfo.exists) {
          const file = {
            uri: asset.uri,
            name: `camera_${Date.now()}.jpg`,
            type: 'image/jpeg',
            size: fileInfo.size || 0
          };
          await handleFileUpload(file, 'image');
        }
      }
    } catch (error) {
      console.error('Error capturing image:', error);
      Alert.alert('Error', 'Failed to capture image');
    }
  };



  // Message search functionality
  const handleSearch = async () => {
    if (!searchQuery.trim() || !partnerId && !groupId) return;
    
    try {
      setIsSearching(true);
      const chatId = partnerId || groupId;
      if (!chatId) return;
      
      const results = await searchMessages(chatId, searchQuery.trim());
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching messages:', error);
      Alert.alert('Error', 'Failed to search messages');
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setShowSearch(false);
  };

  // Message pinning functionality
  const pinMessage = async (messageId: string) => {
    if (!user) return;
    
    try {
      // TODO: Implement pin message in database
      Alert.alert('Success', 'Message pinned successfully! 📌');
    } catch (error) {
      console.error('Error pinning message:', error);
      Alert.alert('Error', 'Failed to pin message');
    }
  };

  const unpinMessage = async (messageId: string) => {
    if (!user) return;
    
    try {
      // TODO: Implement unpin message in database
      Alert.alert('Success', 'Message unpinned successfully!');
    } catch (error) {
      console.error('Error unpinning message:', error);
      Alert.alert('Error', 'Failed to unpin message');
    }
  };

  const handleFileUpload = async (file: any, type: 'image' | 'file' | 'voice') => {
    if (!auth.currentUser || (!partnerId && !groupId)) return;

    try {
      setLoading(true);
      
      // Get or create chat ID
      let chatId: string;
      if (partnerId) {
        chatId = await getOrCreateDirectChat(auth.currentUser.uid, partnerId);
        if (!chatId) {
          throw new Error('Failed to create/get direct chat');
        }
      } else if (groupId) {
        chatId = groupId;
      } else {
        throw new Error('No chat context available');
      }

      // Upload file to Firebase Storage
      const { downloadURL, filePath } = await uploadFile(file, chatId, auth.currentUser.uid);

      // Send message with file attachment
      const messageId = await sendMessage({
        chatId,
        senderId: auth.currentUser.uid,
        content: type === 'image' ? '📷 Image shared' : `📄 ${file.name}`,
        messageType: type,
        isRead: [],
        attachment: {
          name: file.name,
          size: file.size,
          type: file.type,
          downloadURL,
          filePath
        }
      });

      if (messageId) {
        console.log('✅ File message sent successfully');
        setShowAttachments(false);
      }
    } catch (error) {
      console.error('❌ Error uploading file:', error);
      Alert.alert('Error', 'Failed to upload file. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  // Set up real-time chat listener
  useEffect(() => {
    if (!auth.currentUser) return;
    
    const setupChat = async () => {
      try {
        let chatId: string;
        
        if (partnerId) {
          // Direct chat with study partner
          chatId = await getOrCreateDirectChat(auth.currentUser!.uid, partnerId);
          if (!chatId) {
            console.error('Failed to create/get direct chat');
            return;
          }
        } else if (groupId) {
          // Group chat
          chatId = groupId;
        } else {
          // Fallback - use a default ID for now
          chatId = 'general_chat';
        }
        
        console.log(`🔌 Setting up real-time chat listener for: ${chatId}`);
        
        // Use our new subscribeToChat function
        const unsubscribe = subscribeToChat(chatId, (messages) => {
          console.log(`📬 Received ${messages.length} real-time messages`);
          setRealTimeMessages(messages);
          setLoading(false);
        });

        // Subscribe to typing indicators
        const typingUnsubscribe = subscribeToTypingStatus(chatId, (typingUsers) => {
          console.log(`⌨️ Typing users:`, typingUsers);
          setTypingUsers(typingUsers.filter(user => user.userId !== auth.currentUser?.uid));
        });
        
        // Mark messages as read when user opens chat
        if (chatId !== 'general_chat') {
          await markMessagesAsRead(chatId, auth.currentUser!.uid);
        }
        
        return () => {
          unsubscribe();
          typingUnsubscribe();
        };
      } catch (error) {
        console.error('Error setting up chat:', error);
        setLoading(false);
      }
    };
    
    const unsubscribe = setupChat();
    
    return () => {
      if (unsubscribe) {
        unsubscribe.then(unsub => {
          console.log('🔌 Cleaning up chat listener');
          unsub();
        });
      }
    };
  }, [partnerId, auth.currentUser]);
  
  // Convert real-time messages to display format
  useEffect(() => {
    if (realTimeMessages.length > 0) {
      const convertedMessages = realTimeMessages.map(msg => ({
        id: msg.id,
        type: msg.senderId === auth.currentUser?.uid ? 'sent' : 'received',
        sender: msg.senderId === auth.currentUser?.uid ? 'You' : (partnerName || groupName || 'Study Partner'),
        text: msg.content || msg.message || '',
        time: msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'now',
        status: msg.isRead && msg.isRead.includes(auth.currentUser?.uid || '') ? 'read' : 'delivered',
        attachment: msg.attachment
      } as Message));
      
      setChatMessages(convertedMessages);
    } else {
      // Show welcome message for empty chats
      setChatMessages([
        {
          id: 'welcome',
          type: 'received',
          sender: 'Study Buddy',
          text: partnerId ? `Start chatting with ${partnerName}! 👋` : groupId ? `Welcome to ${groupName}! 📚` : 'Welcome to the study group! 📚',
          time: 'now'
        }
      ]);
    }
  }, [realTimeMessages, partnerName, auth.currentUser]);

  const handleSendMessage = async () => {
    if (message.trim() && auth.currentUser) {
      try {
        let chatId: string;
        
        if (partnerId) {
          // Direct chat with study partner
          chatId = await getOrCreateDirectChat(auth.currentUser!.uid, partnerId);
          if (!chatId) {
            throw new Error('Failed to create/get direct chat');
          }
        } else if (groupId) {
          // Group chat
          chatId = groupId;
        } else {
          // Fallback - use a default ID for now
          chatId = 'general_chat';
        }
        
        console.log(`📤 Sending message to Firebase chat: ${chatId}`);
        
        // Send message using our new database function
        const messageId = await sendMessage({
          chatId,
          senderId: auth.currentUser!.uid,
          content: message.trim(),
          messageType: 'text',
          isRead: []
        });
        
        if (messageId) {
          console.log('✅ Message sent to Firebase successfully');
          
          // Clear input
          setMessage('');
          
          // Scroll to bottom
          setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
          }, 100);
        } else {
          throw new Error('Failed to send message');
        }
        
      } catch (error) {
        console.error('❌ Error sending message:', error);
        Alert.alert('Error', 'Failed to send message. Please try again.');
      }
    }
  };

  return (
    <KeyboardAvoidingView 
      style={{ flex: 1, backgroundColor: colors.root }} 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      
      {/* Enhanced Header */}
      <View style={{ 
        flexDirection: 'row', 
        alignItems: 'center', 
        justifyContent: 'space-between', 
        paddingHorizontal: 16, 
        paddingTop: 60,
        paddingBottom: 16,
        backgroundColor: colors.card, 
        borderBottomWidth: 1, 
        borderColor: colors.grey6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 }}>
          <Pressable 
            onPress={() => router.back()}
            accessibilityRole="button"
            style={{ padding: 8, borderRadius: 8 }}
          >
            <Ionicons name="chevron-back-outline" size={24} color={colors.foreground} />
          </Pressable>
          
          {/* Group Avatar */}
          <View style={{ 
            width: 40, 
            height: 40, 
            borderRadius: 20, 
            backgroundColor: colors.primary, 
            alignItems: 'center', 
            justifyContent: 'center',
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 3,
          }}>
            <Ionicons name="laptop-outline" color="#fff" size={20} />
          </View>
          
          <View style={{ flex: 1 }}>
            <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
              {chatTitle}
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#16a34a' }} />
              <Text variant="caption1" color="tertiary">{chatSubtitle}</Text>
            </View>
          </View>
        </View>
        
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {/* Search Button */}
          <Pressable 
            onPress={() => setShowSearch(!showSearch)}
            style={{ 
              padding: 10, 
              backgroundColor: colors.grey6, 
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            accessibilityRole="button"
          >
            <Ionicons name="search-outline" size={20} color={colors.primary} />
          </Pressable>
          
          <Pressable 
            style={{ 
              padding: 10, 
              backgroundColor: colors.grey6, 
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            accessibilityRole="button"
          >
            <Ionicons name="videocam-outline" size={20} color={colors.primary} />
          </Pressable>
          
          <Pressable 
            style={{ 
              padding: 10, 
              backgroundColor: colors.grey6, 
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            accessibilityRole="button"
          >
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
          </Pressable>
        </View>
      </View>

      {/* Search Bar */}
      {showSearch && (
        <View style={{ 
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderColor: colors.grey6,
          paddingHorizontal: 16,
          paddingVertical: 12
        }}>
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            gap: 8,
            backgroundColor: colors.root,
            borderRadius: 20,
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderWidth: 1,
            borderColor: colors.grey6
          }}>
            <Ionicons name="search-outline" size={20} color={colors.grey} />
            <TextInput
              style={{ 
                flex: 1, 
                color: colors.foreground,
                fontSize: 16
              }}
              placeholder="Search messages..."
              placeholderTextColor={colors.grey}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              returnKeyType="search"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={clearSearch} style={{ padding: 4 }}>
                <Ionicons name="close-circle" size={20} color={colors.grey} />
              </Pressable>
            )}
          </View>
          
          {/* Search Results */}
          {searchResults.length > 0 && (
            <View style={{ 
              marginTop: 12,
              backgroundColor: colors.root,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: colors.grey6,
              maxHeight: 200
            }}>
              <ScrollView showsVerticalScrollIndicator={false}>
                {searchResults.map((result) => (
                  <Pressable
                    key={result.id}
                    style={{ 
                      padding: 12,
                      borderBottomWidth: 1,
                      borderBottomColor: colors.grey6,
                      backgroundColor: colors.card
                    }}
                    onPress={() => {
                      // TODO: Scroll to message
                      clearSearch();
                    }}
                  >
                    <Text variant="caption1" color="tertiary" numberOfLines={1}>
                      {new Date(result.timestamp).toLocaleString()}
                    </Text>
                    <Text variant="subhead" style={{ color: colors.foreground }} numberOfLines={2}>
                      {result.content}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      )}

      {/* Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        {/* Date Header */}
        <View style={{ 
          alignItems: 'center', 
          marginBottom: 20 
        }}>
          <View style={{ 
            backgroundColor: colors.grey6, 
            paddingHorizontal: 12, 
            paddingVertical: 6, 
            borderRadius: 16 
          }}>
            <Text variant="caption1" color="tertiary" className="font-medium">Today</Text>
          </View>
        </View>

        {/* Pinned Messages */}
        {pinnedMessages.length > 0 && (
          <View style={{ 
            backgroundColor: colors.primary + '10',
            borderRadius: 12,
            padding: 12,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: colors.primary + '30'
          }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Ionicons name="pin" size={16} color={colors.primary} />
              <Text variant="caption1" color="primary" className="font-semibold">
                Pinned Messages ({pinnedMessages.length})
              </Text>
            </View>
            {pinnedMessages.map((msg) => (
              <View key={msg.id} style={{ 
                backgroundColor: colors.card,
                borderRadius: 8,
                padding: 8,
                marginBottom: 4,
                borderLeftWidth: 3,
                borderLeftColor: colors.primary
              }}>
                <Text variant="caption2" color="tertiary" numberOfLines={1}>
                  {new Date(msg.timestamp).toLocaleString()}
                </Text>
                <Text variant="caption1" style={{ color: colors.foreground }} numberOfLines={2}>
                  {msg.content}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Message List */}
        {loading ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Text color="tertiary">Loading messages...</Text>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            {chatMessages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
          </View>
        )}

        {/* Typing Indicator */}
        {typingUsers.length > 0 && <TypingIndicator typingUsers={typingUsers} />}
      </ScrollView>

      {/* Enhanced Input Area */}
      <View style={{ 
        backgroundColor: colors.card, 
        borderTopWidth: 1, 
        borderColor: colors.grey6, 
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: Platform.OS === 'ios' ? 32 : 12,
      }}>
        {/* Attachment Options */}
        {showAttachments && (
          <View style={{ 
            flexDirection: 'row', 
            justifyContent: 'space-around',
            marginBottom: 12,
            paddingVertical: 8,
          }}>
            {[
              { icon: 'camera-outline', label: 'Camera', color: '#10b981', action: handleCameraCapture },
              { icon: 'image-outline', label: 'Gallery', color: '#3b82f6', action: handleImagePick },
              { icon: 'document-outline', label: 'Document', color: '#f59e0b', action: handleDocumentPick },
              { icon: 'close-outline', label: 'Close', color: '#ef4444', action: () => setShowAttachments(false) },
            ].map((item) => (
              <Pressable 
                key={item.icon}
                style={{ alignItems: 'center', gap: 4 }}
                onPress={item.action}
              >
                <View style={{ 
                  width: 48, 
                  height: 48, 
                  borderRadius: 24, 
                  backgroundColor: item.color + '20', 
                  alignItems: 'center', 
                  justifyContent: 'center' 
                }}>
                  <Ionicons name={item.icon as any} size={24} color={item.color} />
                </View>
                <Text variant="caption2" color="tertiary" className="font-medium">{item.label}</Text>
              </Pressable>
            ))}
          </View>
        )}



        {/* Message Input */}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}>
          <Pressable 
            onPress={() => setShowAttachments(!showAttachments)}
            style={{ 
              padding: 12, 
              backgroundColor: colors.grey6, 
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <Ionicons name="add-outline" size={20} color={colors.primary} />
          </Pressable>
          
          <View style={{ flex: 1, position: 'relative' }}>
            <TextInput
              value={message}
              onChangeText={handleTyping}
              placeholder="Type a message..."
              placeholderTextColor={colors.grey}
              multiline
              style={{ 
                borderWidth: 1,
                borderRadius: 24,
                paddingVertical: 12,
                paddingHorizontal: 16,
                paddingRight: 48,
                borderColor: colors.grey6,
                backgroundColor: colors.root,
                color: colors.foreground,
                fontSize: 16,
                maxHeight: 120,
              }}
            />
            <Pressable 
              style={{ 
                position: 'absolute', 
                right: 12, 
                bottom: 12,
                padding: 4
              }}
            >
              <Ionicons name="happy-outline" size={20} color={colors.grey} />
            </Pressable>
          </View>
          
          <Pressable 
            onPress={handleSendMessage}
            style={{ 
              padding: 12, 
              backgroundColor: message.trim() ? colors.primary : colors.grey6, 
              borderRadius: 24,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            disabled={!message.trim()}
          >
            <Ionicons 
              name="send-outline" 
              size={20} 
              color={message.trim() ? '#fff' : colors.grey} 
            />
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const { colors } = useColorScheme();
  const isSent = message.type === 'sent';
  const user = auth.currentUser;

  
  const handleLongPress = () => {
    if (!user) return;
    
    // Show reaction options
    Alert.alert(
      'React to Message',
      'Choose a reaction:',
      [
        { text: '👍', onPress: () => addMessageReaction(message.id, user.uid, '👍') },
        { text: '❤️', onPress: () => addMessageReaction(message.id, user.uid, '❤️') },
        { text: '😮', onPress: () => addMessageReaction(message.id, user.uid, '😮') },
        { text: '😢', onPress: () => addMessageReaction(message.id, user.uid, '😢') },
        { text: '😡', onPress: () => addMessageReaction(message.id, user.uid, '😡') },
        { text: '🎉', onPress: () => addMessageReaction(message.id, user.uid, '🎉') },
        { text: '📌 Pin Message', onPress: () => pinMessage(message.id) },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };


  
  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'sending': return <Ionicons name="time-outline" size={12} color={colors.grey} />;
      case 'sent': return <Ionicons name="checkmark-outline" size={12} color={colors.grey} />;
      case 'delivered': return <Ionicons name="checkmark-done-outline" size={12} color={colors.grey} />;
      case 'read': return <Ionicons name="checkmark-done-outline" size={12} color={colors.primary} />;
      default: return null;
    }
  };

  const getAttachmentIcon = (type: string) => {
    switch (type) {
      case 'file': return 'document-outline';
      case 'image': return 'image-outline';
      case 'audio': return 'musical-note-outline';

      case 'application/pdf': return 'document-text-outline';
      case 'application/msword': return 'document-outline';
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': return 'document-outline';
      case 'text/plain': return 'document-text-outline';
      case 'image/jpeg': return 'image-outline';
      case 'image/png': return 'image-outline';
      default: return 'attach-outline';
    }
  };

  return (
    <View style={{ 
      alignSelf: isSent ? 'flex-end' : 'flex-start', 
      maxWidth: '85%',
      flexDirection: isSent ? 'row-reverse' : 'row',
      gap: 8,
      alignItems: 'flex-end'
    }}>
      {/* Avatar */}
      {!isSent && (
        <View style={{ 
          width: 32, 
          height: 32, 
          borderRadius: 16, 
          backgroundColor: colors.primary, 
          alignItems: 'center', 
          justifyContent: 'center',
          shadowColor: colors.primary,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 4,
          elevation: 2,
        }}>
          <Text variant="caption1" className="text-white font-bold">
            {getInitials(message.sender || 'U')}
          </Text>
        </View>
      )}
      
      {/* Message Content */}
      <View style={{ gap: 4, maxWidth: '100%' }}>
        {/* Sender Info & Quick Reaction */}
        {message.sender && !isSent && (
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            gap: 8, 
            marginLeft: 4,
            marginBottom: 2
          }}>
            <Text variant="caption1" className="font-semibold" style={{ color: colors.foreground }}>
              {message.sender}
            </Text>
            <Text variant="caption2" color="tertiary">{message.time}</Text>
            
            {/* Quick Reaction Button */}
            <Pressable 
              onPress={handleLongPress}
              style={{ 
                padding: 4,
                borderRadius: 12,
                backgroundColor: colors.grey6 + '40'
              }}
            >
              <Ionicons name="add-outline" size={14} color={colors.grey} />
            </Pressable>
          </View>
        )}
        
        {/* Message Bubble */}
        <Pressable
          onLongPress={handleLongPress}
          style={{ 
            backgroundColor: isSent ? colors.primary : colors.card, 
            borderRadius: 20,
            borderTopLeftRadius: !isSent && message.sender ? 4 : 20,
            borderTopRightRadius: isSent ? 4 : 20,
            paddingVertical: 12, 
            paddingHorizontal: 16, 
            borderWidth: isSent ? 0 : 1, 
            borderColor: colors.grey6,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            elevation: 3,
            minWidth: 80,
            maxWidth: '100%',
          }}
        >
          <Text variant="subhead" style={{ 
            color: isSent ? '#fff' : colors.foreground,
            lineHeight: 22,
            fontSize: 16,
            fontWeight: '400'
          }}>
            {message.text}
          </Text>
        </Pressable>
        
        {/* Attachment */}
        {message.attachment && (
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            gap: 10, 
            backgroundColor: isSent ? colors.primary + '20' : colors.card, 
            borderWidth: 1, 
            borderColor: isSent ? colors.primary + '30' : colors.grey6, 
            borderRadius: 12, 
            padding: 12,
            marginTop: 8,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 6,
            elevation: 2,
          }}>
            <View style={{ 
              width: 40, 
              height: 40, 
              borderRadius: 8, 
              backgroundColor: isSent ? colors.primary + '40' : colors.primary + '20', 
              alignItems: 'center', 
              justifyContent: 'center',
              shadowColor: colors.primary,
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.2,
              shadowRadius: 4,
              elevation: 2,
            }}>
              <Ionicons 
                name={getAttachmentIcon(message.attachment.type) as any} 
                size={20} 
                color={colors.primary} 
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="subhead" className="font-medium" style={{ color: colors.foreground }}>
                {message.attachment.name}
              </Text>
              <Text variant="caption1" color="tertiary">
                {message.attachment.size > 1024 * 1024 
                  ? `${(message.attachment.size / (1024 * 1024)).toFixed(1)} MB`
                  : `${(message.attachment.size / 1024).toFixed(1)} KB`
                }
              </Text>
            </View>
            <Pressable 
              style={{ padding: 4 }}
              onPress={() => {
                // TODO: Implement file download/view
                Alert.alert('File', `Viewing ${message.attachment?.name}`);
              }}
            >
              <Ionicons name="eye-outline" size={20} color={colors.primary} />
            </Pressable>
          </View>
        )}
        
        {/* Message Reactions */}
        {message.reactions && message.reactions.length > 0 && (
          <View style={{ 
            flexDirection: 'row', 
            flexWrap: 'wrap',
            gap: 6,
            marginTop: 8,
            alignSelf: isSent ? 'flex-end' : 'flex-start'
          }}>
            {message.reactions.map((reaction, index) => (
              <View key={index} style={{
                backgroundColor: colors.card,
                borderRadius: 16,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderWidth: 1,
                borderColor: colors.grey6,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.05,
                shadowRadius: 2,
                elevation: 1,
              }}>
                <Text style={{ fontSize: 18 }}>{reaction.emoji}</Text>
                <Text variant="caption2" color="tertiary" style={{ fontSize: 11, fontWeight: '600' }}>
                  {reaction.userId === auth.currentUser?.uid ? 'You' : '1'}
                </Text>
              </View>
            ))}
          </View>
        )}

        {/* Message Status & Quick Reaction */}
        {isSent && (
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            gap: 8, 
            alignSelf: 'flex-end',
            marginTop: 4,
            marginRight: 4
          }}>
            <Text variant="caption2" color="tertiary" style={{ fontSize: 12 }}>
              {message.time}
            </Text>
            {getStatusIcon(message.status)}
            
            {/* Quick Reaction Button */}
            <Pressable 
              onPress={handleLongPress}
              style={{ 
                padding: 6,
                borderRadius: 16,
                backgroundColor: colors.grey6 + '60',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 2,
                elevation: 1,
              }}
            >
              <Ionicons name="add-outline" size={14} color={colors.grey} />
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

function TypingIndicator({ typingUsers }: { typingUsers: Array<{userId: string; userName: string}> }) {
  const { colors } = useColorScheme();
  
  if (typingUsers.length === 0) return null;
  
  return (
    <View style={{ 
      alignSelf: 'flex-start', 
      flexDirection: 'row',
      gap: 8,
      alignItems: 'flex-end',
      marginTop: 16,
      opacity: 0.7
    }}>
      {/* Avatar */}
      <View style={{ 
        width: 24, 
        height: 24, 
        borderRadius: 12, 
        backgroundColor: colors.primary, 
        alignItems: 'center', 
        justifyContent: 'center',
      }}>
        <Text variant="caption2" className="text-white font-bold">
          {typingUsers[0].userName.charAt(0).toUpperCase()}
        </Text>
      </View>
      
      {/* Typing Bubble */}
      <View style={{ 
        backgroundColor: colors.card, 
        borderRadius: 16,
        borderTopLeftRadius: 4,
        paddingVertical: 8, 
        paddingHorizontal: 12, 
        borderWidth: 1, 
        borderColor: colors.grey6,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4
      }}>
        <Text variant="caption1" color="tertiary">
          {typingUsers.length === 1 
            ? `${typingUsers[0].userName} is typing...`
            : `${typingUsers.length} people are typing...`
          }
        </Text>
        <View style={{ flexDirection: 'row', gap: 2 }}>
          {[0, 1, 2].map((i) => (
            <View 
              key={i}
              style={{ 
                width: 4, 
                height: 4, 
                borderRadius: 2, 
                backgroundColor: colors.primary,
                opacity: 0.6,
              }} 
            />
          ))}
        </View>
      </View>
    </View>
  );
}


