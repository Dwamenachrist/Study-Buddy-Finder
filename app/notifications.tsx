import React, { useState, useEffect } from 'react';
import { View, ScrollView, Pressable, StatusBar, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { useColorScheme } from '~/lib/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { 
  auth, 
  getUserInvitations, 
  updateInvitationStatus,
  createNotification,
  getUserNotifications,
  markNotificationAsRead
} from '~/firebaseConfig';

type Invite = {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  sessionData?: any;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: number;
  type: 'study_session' | 'study_group';
};

export default function NotificationsScreen() {
  const router = useRouter();
  const { colors, colorScheme } = useColorScheme();
  const user = auth.currentUser;
  
  const [invites, setInvites] = useState<Invite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    
      const fetchInvites = async () => {
    try {
      const userInvites = await getUserInvitations(user.uid);
      console.log(`📧 Found ${userInvites.length} invites for user`);
      
      // Map to our local Invite type
      const mappedInvites = userInvites.map(inv => ({
        id: inv.id,
        senderId: inv.senderId,
        receiverId: inv.receiverId,
        message: inv.message,
        sessionData: inv.sessionData,
        status: inv.status,
        createdAt: inv.createdAt,
        type: inv.type
      }));
      
      setInvites(mappedInvites);
    } catch (error) {
      console.error('Error fetching invites:', error);
    } finally {
      setLoading(false);
    }
  };
    
    fetchInvites();
  }, [user]);

  const handleInviteAction = async (invite: Invite, action: 'accepted' | 'declined') => {
    try {
      await updateInvitationStatus(invite.id, action);
      
      // Update local state
      setInvites(prev => prev.map(inv => 
        inv.id === invite.id ? { ...inv, status: action } : inv
      ));
      
      // Create notification for the sender
      await createNotification({
        userId: invite.senderId,
        type: 'study_session',
        title: action === 'accepted' ? '🎉 Invite Accepted!' : '😔 Invite Declined',
        message: action === 'accepted' 
          ? 'Your study session invitation was accepted!'
          : 'Your study session invitation was declined.',
        data: { inviteId: invite.id, receiverId: user?.uid },
        isRead: false
      });
      
      Alert.alert(
        action === 'accepted' ? '✅ Invite Accepted!' : '❌ Invite Declined',
        action === 'accepted' 
          ? 'Great! You can now coordinate your study session.'
          : 'No worries, maybe next time!'
      );
    } catch (error) {
      console.error('Error updating invite status:', error);
      Alert.alert('Error', 'Failed to update invite status');
    }
  };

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
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Pressable 
            onPress={() => router.back()}
            style={{ 
              padding: 8, 
              backgroundColor: colors.grey6, 
              borderRadius: 12 
            }}
            accessibilityRole="button"
          >
            <Ionicons name="chevron-back-outline" size={24} color={colors.foreground} />
          </Pressable>
          <View>
            <Text variant="title2" className="font-bold" style={{ color: colors.foreground }}>
              Notifications
            </Text>
            <Text variant="caption1" color="tertiary">
              {invites.filter(i => i.status === 'pending').length} pending invites
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      >
        {loading ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Ionicons name="notifications-outline" size={48} color={colors.grey} />
            <Text color="tertiary" className="mt-4">Loading notifications...</Text>
          </View>
        ) : invites.length === 0 ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <Ionicons name="notifications-outline" size={48} color={colors.grey} />
            <Text variant="title3" className="font-medium mt-4" style={{ color: colors.foreground }}>
              No notifications yet
            </Text>
            <Text color="tertiary" className="text-center mt-2">
              Study invitations and updates will appear here
            </Text>
          </View>
        ) : (
          <View style={{ gap: 16 }}>
            {invites.map((invite) => (
              <InviteCard 
                key={invite.id} 
                invite={invite} 
                onAccept={() => handleInviteAction(invite, 'accepted')}
                onDecline={() => handleInviteAction(invite, 'declined')}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

function InviteCard({ invite, onAccept, onDecline }: { 
  invite: Invite; 
  onAccept: () => void; 
  onDecline: () => void; 
}) {
  const { colors } = useColorScheme();
  
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'accepted': return '#16a34a';
      case 'declined': return '#dc2626';
      default: return colors.primary;
    }
  };
  
  const getStatusText = (status: string) => {
    switch (status) {
      case 'accepted': return '✅ Accepted';
      case 'declined': return '❌ Declined';
      default: return '⏳ Pending';
    }
  };

  return (
    <View style={{ 
      backgroundColor: colors.card, 
      borderRadius: 16, 
      padding: 20, 
      borderWidth: 1, 
      borderColor: colors.grey6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
        <View style={{ flex: 1 }}>
          <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
            📚 Study Session Invite
          </Text>
          <Text variant="caption1" color="tertiary">
                            {new Date(invite.createdAt).toLocaleDateString()} at {new Date(invite.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
        <View style={{ 
          paddingHorizontal: 12, 
          paddingVertical: 4, 
          borderRadius: 12, 
          backgroundColor: getStatusColor(invite.status) + '20' 
        }}>
          <Text variant="caption2" style={{ color: getStatusColor(invite.status), fontWeight: '600' }}>
            {getStatusText(invite.status)}
          </Text>
        </View>
      </View>
      
      <Text variant="body" style={{ color: colors.foreground, marginBottom: 12 }}>
        {invite.message}
      </Text>
      
      {invite.sessionData?.courses && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
          {invite.sessionData.courses.map((course: any, index: number) => (
            <View key={index} style={{ 
              paddingVertical: 4, 
              paddingHorizontal: 8, 
              borderRadius: 8, 
              backgroundColor: colors.primary + '20' 
            }}>
              <Text variant="caption2" style={{ color: colors.primary, fontWeight: '600' }}>
                {course.code}
              </Text>
            </View>
          ))}
        </View>
      )}
      
      {invite.status === 'pending' && (
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <Button 
            variant="secondary" 
            className="flex-1 py-3 rounded-xl"
            onPress={onDecline}
          >
            <Text className="font-semibold">Decline</Text>
          </Button>
          <Button 
            variant="primary" 
            className="flex-1 py-3 rounded-xl"
            onPress={onAccept}
          >
            <Text className="text-white font-semibold">Accept</Text>
          </Button>
        </View>
      )}
    </View>
  );
}
