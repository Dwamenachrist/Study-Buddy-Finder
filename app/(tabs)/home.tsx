import React, { useState, useEffect } from 'react';
import { View, ScrollView, Pressable, StatusBar, ActivityIndicator, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { useColorScheme } from '~/lib/useColorScheme';
import { Chip } from '~/components/Chip';
import { COURSE_COLORS } from '~/theme/colors';
import { Ionicons, MaterialIcons, Feather } from '@expo/vector-icons';
import { 
  auth, 
  getUserProfile, 
  getStudyPartners, 
  getUserStudyGroups,
  createNotification,
  createInvitation,
  subscribeToUserNotifications,
  getUnreadNotificationsCount
} from '~/firebaseConfig';
import { initializeDatabase } from '~/utils/databaseInitializer';

type Partner = {
  id: string;
  fullName: string;
  courses: { code: string; name: string }[];
  preferences: string[];
  online?: boolean;
  department?: string;
};

type UserProfile = {
  id: string;
  fullName: string;
  courses: { code: string; name: string }[];
  preferences: string[];
  department: string;
  year: string;
  about?: string;
  completedSessions?: number;
  uid: string;
  email: string;
  updatedAt: number;
};

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

export default function HomeTab() {
  const router = useRouter();
  const { colors, colorScheme } = useColorScheme();
  const user = auth.currentUser;
  
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [studyPartners, setStudyPartners] = useState<Partner[]>([]);
  const [studyGroups, setStudyGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const userName = userProfile?.fullName?.split(' ')[0] || user?.displayName?.split(' ')[0] || 'Student';
  const userCourses = userProfile?.courses || [];
  const stats = {
    groups: studyGroups.length,
    sessions: userProfile?.completedSessions || 0,
    partners: studyPartners.length
  };

  useEffect(() => {
    if (!user) return;
    
    const fetchUserData = async () => {
      setLoading(true);
      try {
        // Initialize database with courses if needed
        await initializeDatabase();
        
        // Fetch user profile
        const profile = await getUserProfile(user.uid);
        console.log('🔍 User Profile:', profile);
        
        // If no profile exists, create a basic one
        if (!profile && user.displayName) {
          console.log('📝 Creating basic profile for new user');
          const basicProfile = {
            id: user.uid,
            uid: user.uid,
            fullName: user.displayName,
            email: user.email || '',
            courses: [],
            preferences: [],
            department: '',
            year: '',
            updatedAt: Date.now()
          };
          setUserProfile(basicProfile as UserProfile);
        } else {
          setUserProfile(profile as UserProfile);
        }
        
        // Fetch study partners based on user's courses
        if (profile?.courses?.length) {
          console.log('📚 User Courses:', profile.courses);
          const partners = await getStudyPartners(profile.courses, user.uid, 3);
          console.log('👥 Raw Partners:', partners);
          // Map to Partner type (getStudyPartners already excludes current user)
          const mappedPartners = partners.map(p => ({
            id: p.id,
            fullName: p.fullName || 'Unknown User',
            courses: p.courses || [],
            preferences: p.preferences || [],
            online: p.isOnline || false, // Use real online status
            department: p.department
          } as Partner));
          console.log('✅ Mapped Partners:', mappedPartners);
          setStudyPartners(mappedPartners);
        } else {
          console.log('❌ No courses found for user');
        }
        
        // Fetch user's study groups
        const groups = await getUserStudyGroups(user.uid);
        setStudyGroups(groups);
        
      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, [user]);

  // Subscribe to real notifications
  useEffect(() => {
    if (!user) return;
    
    const unsubscribe = subscribeToUserNotifications(user.uid, (newNotifications) => {
      setNotifications(newNotifications);
      setUnreadCount(newNotifications.filter(n => !n.isRead).length);
    });
    
    // Initial unread count
    getUnreadNotificationsCount(user.uid).then(setUnreadCount);
    
    return unsubscribe;
  }, [user]);

  return (
    <View style={{ flex: 1, backgroundColor: colors.root }}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'light-content'} backgroundColor="transparent" translucent />
      {/* Hero Header */}
      <View style={{ 
          paddingHorizontal: 20, 
          paddingTop: 60, 
          paddingBottom: 24, 
          backgroundColor: colors.primary,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 8,
        }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
            <View style={{ flex: 1 }}>
              <Text variant="caption1" className="text-white/80 mb-1">Welcome back! 👋</Text>
              <Text variant="title2" className="text-white font-bold">{userName}</Text>
              <Text variant="subhead" className="text-white/90 mt-1">Ready to study smarter today?</Text>
            </View>
            <Pressable 
              onPress={() => {
                console.log('📱 Opening notifications screen');
                router.push('/notifications');
              }} 
              style={{ position: 'relative', padding: 12, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 16 }}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
            >
              <Ionicons name="notifications-outline" color="#fff" size={24} />
              {unreadCount > 0 && (
                <View style={{ position: 'absolute', top: 8, right: 8, backgroundColor: '#ff4757', borderRadius: 8, paddingHorizontal: 6, paddingVertical: 2 }}>
                  <Text className="text-white" variant="caption2" style={{ fontSize: 10, fontWeight: '700' }}>{unreadCount}</Text>
                </View>
              )}
            </Pressable>
          </View>
          
          {/* Quick Stats */}
          <View style={{ flexDirection: 'row', gap: 16 }}>
            <StatCard title="Study Groups" value={stats.groups.toString()} icon="people-outline" />
            <StatCard title="Sessions" value={stats.sessions.toString()} icon="calendar-outline" />
            <StatCard title="Partners" value={stats.partners.toString()} icon="heart-outline" />
          </View>
        </View>
      
      <ScrollView 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 32 }}
        style={{ marginTop: 16 }}
      >
        

        {/* Study Partner Matches */}
        <View style={{ padding: 20 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <View>
              <Text variant="title3" className="font-bold" style={{ color: colors.foreground }}>Study Partner Matches</Text>
              <Text variant="caption1" color="tertiary">
                {loading ? 'Finding matches...' : `${studyPartners.length} perfect matches found`}
              </Text>
            </View>
            <Pressable 
              onPress={() => router.push('/(tabs)/matches')} 
              accessibilityRole="button"
              style={{ paddingVertical: 8, paddingHorizontal: 12, backgroundColor: colors.card, borderRadius: 20, borderWidth: 1, borderColor: colors.grey6 }}
            >
              <Text color="primary" className="font-semibold">See all</Text>
            </Pressable>
          </View>

          {loading ? (
            <View style={{ alignItems: 'center', padding: 40 }}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text variant="caption1" color="tertiary" style={{ marginTop: 12 }}>
                Loading your study matches...
              </Text>
            </View>
          ) : studyPartners.length > 0 ? (
            <View style={{ gap: 12 }}>
                          {studyPartners.map((partner) => (
              <PartnerCard 
                key={partner.id} 
                partner={partner} 
                userProfile={userProfile}
                onChat={() => router.push('/(tabs)/chat')} 
              />
            ))}
            </View>
          ) : (
            <View style={{ 
              alignItems: 'center', 
              padding: 32,
              backgroundColor: colors.card,
              borderRadius: 16,
              borderWidth: 2,
              borderColor: colors.grey6,
              borderStyle: 'dashed'
            }}>
              <Ionicons name="people-outline" size={32} color={colors.grey} />
              <Text variant="subhead" className="font-medium mt-2" style={{ color: colors.foreground }}>
                No matches yet
              </Text>
              <Text variant="caption1" color="tertiary" className="text-center mt-1">
                {userProfile?.courses?.length ? 
                  'We\'ll find more matches as other students join your courses' :
                  'Add your courses first to find study partners with similar interests'
                }
              </Text>
              <Button 
                variant="primary" 
                className="mt-4 px-6 py-2 rounded-xl"
                onPress={() => router.push(userProfile?.courses?.length ? '/(tabs)/matches' : '/course-selection')}
              >
                <Text className="text-white font-semibold">
                  {userProfile?.courses?.length ? 'Find Partners' : 'Add Courses'}
                </Text>
              </Button>
            </View>
          )}
        </View>

        {/* Quick Actions Grid */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text variant="title3" className="font-bold mb-4" style={{ color: colors.foreground }}>Quick Actions</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            <ActionCard 
              title="Find Partners" 
              subtitle="Discover study buddies"
              icon="search-outline" 
              color="#7c3aed"
              onPress={() => router.push('/(tabs)/matches')} 
            />
            <ActionCard 
              title="Create Group" 
              subtitle="Start a study group"
              icon="people-outline" 
              color="#16a34a"
              onPress={() => router.push('/(tabs)/groups')} 
            />
            <ActionCard 
              title="Schedule Session" 
              subtitle="Book study time"
              icon="calendar-outline" 
              color="#f59e0b"
              onPress={() => router.push('/schedule-session')} 
            />
            <ActionCard 
              title="My Courses" 
              subtitle="Manage subjects"
              icon="library-outline" 
              color="#0ea5e9"
              onPress={() => router.push('/course-selection')} 
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: string }) {
  const getIcon = () => {
    switch (icon) {
      case 'people-outline': return <Ionicons name="people-outline" color="#fff" size={20} />;
      case 'calendar-outline': return <Ionicons name="calendar-outline" color="#fff" size={20} />;
      case 'heart-outline': return <Ionicons name="heart-outline" color="#fff" size={20} />;
      default: return <Ionicons name="star-outline" color="#fff" size={20} />;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 16, padding: 16, alignItems: 'center' }}>
      {getIcon()}
      <Text variant="title3" className="text-white font-bold mt-1">{value}</Text>
      <Text variant="caption1" className="text-white/80">{title}</Text>
    </View>
  );
}

function PartnerCard({ partner, userProfile, onChat }: { partner: Partner; userProfile: UserProfile | null; onChat: () => void }) {
  const { colors, colorScheme } = useColorScheme();
  const router = useRouter();
  
  return (
    <Pressable
      onPress={() => {
        // Show partner profile details
        Alert.alert(
          `👤 ${partner.fullName}`,
          `Department: ${partner.department}\nPreferences: ${partner.preferences.join(', ')}\nCourses: ${partner.courses.map(c => c.code).join(', ')}`,
          [
            { text: 'Close' },
            { text: 'View Profile', onPress: () => {
              console.log(`Viewing profile of ${partner.fullName}`);
              // In a full app, this would navigate to a detailed profile screen
            }}
          ]
        );
      }}
      style={{ 
        backgroundColor: colors.card, 
        borderRadius: 16, 
        padding: 16, 
        borderWidth: 1, 
        borderColor: colors.grey6,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
      }}
      accessibilityRole="button"
      accessibilityLabel={`View ${partner.fullName}'s profile`}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <View style={{ position: 'relative' }}>
          <View style={{ 
            width: 52, 
            height: 52, 
            borderRadius: 26, 
            backgroundColor: colors.primary, 
            alignItems: 'center', 
            justifyContent: 'center',
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 4,
          }}>
            <Text variant="title3" className="text-white font-bold">{getInitials(partner.fullName || 'User')}</Text>
          </View>
          {partner.online && (
            <View style={{ 
              position: 'absolute', 
              bottom: 2, 
              right: 2, 
              width: 16, 
              height: 16, 
              borderRadius: 8, 
              backgroundColor: '#16a34a', 
              borderWidth: 2, 
              borderColor: colors.card 
            }} />
          )}
        </View>
        
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>{partner.fullName}</Text>
            {partner.online && <Text variant="caption2" className="text-green-600 font-semibold">● Online</Text>}
          </View>
          
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 }}>
            {(partner.courses || []).slice(0, 3).map((course, index) => {
              const courseCode = typeof course === 'string' ? course : course.code;
              return (
                <View key={`${courseCode}-${index}`} style={{ 
                  paddingVertical: 3, 
                  paddingHorizontal: 8, 
                  borderRadius: 12, 
                  backgroundColor: colorScheme === 'dark' 
                    ? (COURSE_COLORS[courseCode]?.dark || colors.primary)
                    : (COURSE_COLORS[courseCode]?.light || colors.primary)
                }}>
                  <Text variant="caption2" className="text-white font-semibold">{courseCode}</Text>
                </View>
              );
            })}
            {(partner.courses || []).length > 3 && (
              <View style={{ 
                paddingVertical: 3, 
                paddingHorizontal: 8, 
                borderRadius: 12, 
                backgroundColor: colors.grey6
              }}>
                <Text variant="caption2" style={{ color: colors.foreground, fontWeight: '600' }}>
                  +{(partner.courses || []).length - 3}
                </Text>
              </View>
            )}
          </View>
          
          <Text variant="caption1" color="tertiary">
            Prefers: {(partner.preferences || []).join(', ') || 'Any study method'}
          </Text>
        </View>
        
        <View style={{ gap: 8 }}>
          <Pressable 
            onPress={() => {
              // Create or navigate to chat with this specific partner
              Alert.alert(
                `💬 Chat with ${partner.fullName}`,
                'Start a conversation about your studies!',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { 
                    text: 'Start Chat', 
                    onPress: () => {
                      console.log(`Starting chat with ${partner.fullName}`);
                      // Navigate to chat with partner ID
                      router.push({
                        pathname: '/(tabs)/chat',
                        params: { partnerId: partner.id, partnerName: partner.fullName }
                      });
                    }
                  }
                ]
              );
            }}
            style={{ 
              padding: 10, 
              backgroundColor: colors.grey6, 
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            accessibilityRole="button"
            accessibilityLabel={`Chat with ${partner.fullName}`}
          >
            <Ionicons name="chatbubble-outline" color={colors.primary} size={20} />
          </Pressable>
          <Pressable
            onPress={() => {
              // Show invite to study session modal
              Alert.alert(
                `📚 Invite ${partner.fullName}`,
                'Send a study session invitation!',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { 
                    text: 'Send Invite', 
                    onPress: async () => {
                      console.log(`Sending invite to ${partner.fullName}`);
                      
                      try {
                        // Create study session invitation using our new database functions
                        const inviteId = await createInvitation({
                          senderId: auth.currentUser!.uid,
                          receiverId: partner.id,
                          type: 'study_session',
                          message: `Hi ${partner.fullName}! Let's study together for our shared courses.`,
                          status: 'pending',
                          sessionData: {
                            title: 'Study Session',
                            description: 'Let\'s study together!',
                            subject: userProfile?.courses?.find((course: { code: string; name: string }) => 
                              partner.courses.some(pc => 
                                (typeof pc === 'string' ? pc : pc.code) === course.code
                              )
                            )?.name || 'General Study',
                            participants: [auth.currentUser!.uid, partner.id],
                            createdBy: auth.currentUser!.uid,
                            status: 'scheduled' as const,
                            scheduledTime: Date.now() + (24 * 60 * 60 * 1000), // Tomorrow
                            duration: 120, // 2 hours
                            location: 'To be decided'
                          }
                        });
                        
                        // Create notification for the sender
                        await createNotification({
                          userId: auth.currentUser!.uid,
                          type: 'study_session',
                          title: '📚 Study Session Invite Sent',
                          message: `Your invitation to ${partner.fullName} has been delivered!`,
                          data: { inviteId, partnerId: partner.id, partnerName: partner.fullName },
                          isRead: false
                        });
                        
                        // Create notification for the receiver
                        await createNotification({
                          userId: partner.id,
                          type: 'group_invite',
                          title: '📚 New Study Session Invitation',
                          message: `${userProfile?.fullName || 'Someone'} invited you to a study session!`,
                          data: { inviteId, senderId: auth.currentUser!.uid, senderName: userProfile?.fullName },
                          isRead: false
                        });
                        
                        Alert.alert(
                          '✅ Invitation Sent!',
                          `Study session invitation sent to ${partner.fullName}. They'll receive it in their notifications!`,
                          [
                            { text: 'OK' },
                            { 
                              text: 'View Notifications', 
                              onPress: () => router.push('/notifications')
                            }
                          ]
                        );
                      } catch (error) {
                        console.error('Failed to send invite:', error);
                        Alert.alert('Error', 'Failed to send invitation. Please try again.');
                      }
                    }
                  }
                ]
              );
            }}
            style={{
              backgroundColor: colors.primary,
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            accessibilityRole="button"
            accessibilityLabel={`Invite ${partner.fullName} to study`}
          >
            <Text className="text-white font-semibold">Invite</Text>
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function ActionCard({ title, subtitle, icon, color, onPress }: { title: string; subtitle: string; icon: string; color: string; onPress: () => void }) {
  const { colors } = useColorScheme();
  
  const getIcon = () => {
    switch (icon) {
      case 'search-outline': return <Ionicons name="search-outline" color={color} size={24} />;
      case 'people-outline': return <Ionicons name="people-outline" color={color} size={24} />;
      case 'calendar-outline': return <Ionicons name="calendar-outline" color={color} size={24} />;
      case 'library-outline': return <Ionicons name="library-outline" color={color} size={24} />;
      default: return <Ionicons name="apps-outline" color={color} size={24} />;
    }
  };
  
  return (
    <Pressable 
      onPress={onPress} 
      accessibilityRole="button"
      accessibilityLabel={title}
      style={{ 
        flexBasis: '48%', 
        backgroundColor: colors.card, 
        borderWidth: 1, 
        borderColor: colors.grey6, 
        borderRadius: 16, 
        padding: 20, 
        alignItems: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
        minHeight: 100,
      }}
    >
      <View style={{ 
        width: 44, 
        height: 44, 
        borderRadius: 22, 
        backgroundColor: color + '20', 
        alignItems: 'center', 
        justifyContent: 'center',
        marginBottom: 12
      }}>
        {getIcon()}
      </View>
      <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>{title}</Text>
      <Text variant="caption1" color="tertiary" style={{ marginTop: 2 }}>{subtitle}</Text>
    </Pressable>
  );
}