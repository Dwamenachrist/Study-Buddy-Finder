import React, { useState, useEffect } from 'react';
import { View, ScrollView, Pressable, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { Section } from '~/components/Section';
import { Chip } from '~/components/Chip';
import { useColorScheme } from '~/lib/useColorScheme';
import { COURSE_COLORS } from '~/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { 
  auth, 
  getUserStudyGroups, 
  createStudyGroup, 
  joinStudyGroup,
  leaveStudyGroup,
  deleteStudyGroup,
  getAllCourses
} from '~/firebaseConfig';

type StudyGroup = {
  id: string;
  name: string;
  subject: string;
  description: string;
  members: string[];
  memberCount: number;
  maxMembers: number;
  createdBy: string;
  isOwner: boolean;
  isPrivate: boolean;
  lastActivity: number;
  createdAt: number;
  tags?: string[];
};

export default function GroupsTab() {
  const { colors, colorScheme } = useColorScheme();
  const router = useRouter();
  const user = auth.currentUser;
  
  const [myGroups, setMyGroups] = useState<StudyGroup[]>([]);
  const [discoverGroups, setDiscoverGroups] = useState<StudyGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState<string>('All');
  const [courses, setCourses] = useState<any[]>([]);

  const filters = ['All', 'Active', 'Open', 'My Groups'];

  // Fetch user's study groups and available courses
  useEffect(() => {
    if (!user) return;
    
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch user's study groups
        const userGroups = await getUserStudyGroups(user.uid);
        console.log('📚 User Study Groups:', userGroups);
        
        // Map to our local StudyGroup type
        const mappedGroups = userGroups.map(group => ({
          id: group.id,
          name: group.name,
          subject: group.subject,
          description: group.description,
          members: group.members,
          memberCount: group.members.length,
          maxMembers: group.maxMembers,
          createdBy: group.createdBy,
          isOwner: group.createdBy === user.uid,
          isPrivate: group.isPrivate,
          lastActivity: group.lastActivity,
          createdAt: group.createdAt,
          tags: [group.subject] // Use subject as tag for now
        }));
        
        setMyGroups(mappedGroups);
        
        // Fetch available courses for group creation
        const availableCourses = await getAllCourses();
        setCourses(availableCourses);
        
        // For now, we'll create some sample discoverable groups
        // In a real app, this would fetch from a public groups collection
        setDiscoverGroups([]);
        
      } catch (error) {
        console.error('Error fetching study groups:', error);
        Alert.alert('Error', 'Failed to load study groups');
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [user]);

  // Handle group actions
  const handleJoinGroup = async (groupId: string) => {
    if (!user) return;
    
    try {
      await joinStudyGroup(groupId, user.uid);
      Alert.alert('Success', 'You have joined the study group!');
      // Refresh groups
      const userGroups = await getUserStudyGroups(user.uid);
      // Update state...
    } catch (error) {
      console.error('Error joining group:', error);
      Alert.alert('Error', 'Failed to join group');
    }
  };

  const handleLeaveGroup = async (groupId: string) => {
    if (!user) return;
    
    try {
      await leaveStudyGroup(groupId, user.uid);
      Alert.alert('Success', 'You have left the study group');
      // Refresh groups
      const userGroups = await getUserStudyGroups(user.uid);
      // Update state...
    } catch (error) {
      console.error('Error leaving group:', error);
      Alert.alert('Error', 'Failed to leave group');
    }
  };

  const handleDeleteGroup = async (groupId: string) => {
    if (!user) return;
    
    Alert.alert(
      'Delete Group',
      'Are you sure you want to delete this group? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteStudyGroup(groupId);
              Alert.alert('Success', 'Group deleted successfully');
              // Refresh groups
              const userGroups = await getUserStudyGroups(user.uid);
              // Update state...
            } catch (error) {
              console.error('Error deleting group:', error);
              Alert.alert('Error', 'Failed to delete group');
            }
          }
        }
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.root }}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      
              <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {loading ? (
          <View style={{ alignItems: 'center', padding: 40 }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text variant="subhead" color="tertiary" className="mt-3">Loading study groups...</Text>
          </View>
        ) : (
          <>
            {/* Header */}
            <View style={{ 
              paddingHorizontal: 20, 
              paddingTop: 60, 
              paddingBottom: 20, 
              backgroundColor: colors.card,
              borderBottomWidth: 1,
              borderBottomColor: colors.grey6,
            }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <View style={{ flex: 1 }}>
              <Text variant="title2" className="font-bold" style={{ color: colors.foreground }}>
                Study Groups
              </Text>
              <Text variant="subhead" color="tertiary">
                Join groups, collaborate, and learn together
              </Text>
            </View>
            <Button 
              variant="primary" 
              className="px-4 py-3 rounded-xl"
              onPress={() => {/* Handle create group */}}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="add-outline" color="#fff" size={18} />
                <Text className="text-white font-semibold">Create Group</Text>
              </View>
            </Button>
          </View>

          {/* Filter Chips */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            {filters.map((filter) => (
              <Chip
                key={filter}
                label={filter}
                selected={activeFilter === filter}
                onPress={() => setActiveFilter(filter)}
              />
            ))}
          </View>
        </View>

        <View style={{ padding: 20 }}>
          {/* My Groups Section */}
          <Section title={`My Groups (${myGroups.length})`}>
            <View style={{ gap: 12 }}>
              {myGroups.length === 0 ? (
                <View style={{ alignItems: 'center', padding: 20 }}>
                  <Ionicons name="people-outline" size={48} color={colors.grey} />
                  <Text variant="title3" className="font-medium mt-3" style={{ color: colors.foreground }}>
                    No study groups yet
                  </Text>
                  <Text color="tertiary" className="text-center mt-2">
                    Create your first study group to get started
                  </Text>
                  <Button 
                    variant="primary" 
                    className="mt-4 rounded-xl py-3"
                    onPress={() => {/* TODO: Navigate to create group */}}
                  >
                    <Text className="text-white font-semibold">Create Group</Text>
                  </Button>
                </View>
              ) : (
                myGroups.map((group) => (
                  <MyGroupCard 
                    key={group.id} 
                    group={group} 
                    onChat={() => router.push('/(tabs)/chat')} 
                    onManage={() => {/* Handle manage */}}
                    onLeave={() => handleLeaveGroup(group.id)}
                    onDelete={() => handleDeleteGroup(group.id)}
                  />
                ))
              )}
            </View>
          </Section>

          {/* Discover Groups Section */}
          <Section title={`Discover Groups (${discoverGroups.length})`}>
            <View style={{ gap: 12 }}>
              {discoverGroups.length === 0 ? (
                <View style={{ alignItems: 'center', padding: 20 }}>
                  <Ionicons name="search-outline" size={48} color={colors.grey} />
                  <Text variant="title3" className="font-medium mt-3" style={{ color: colors.foreground }}>
                    No public groups available
                  </Text>
                  <Text color="tertiary" className="text-center mt-2">
                    Check back later for new study groups
                  </Text>
                </View>
              ) : (
                discoverGroups.map((group) => (
                  <DiscoverGroupCard 
                    key={group.id} 
                    group={group} 
                    onJoin={() => handleJoinGroup(group.id)}
                  />
                ))
              )}
            </View>
          </Section>
        </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function MyGroupCard({ group, onChat, onManage, onLeave, onDelete }: { 
  group: StudyGroup; 
  onChat: () => void; 
  onManage: () => void;
  onLeave: () => void;
  onDelete: () => void;
}) {
  const { colors, colorScheme } = useColorScheme();
  
  const getStatusColor = () => {
    return group.isPrivate ? '#dc2626' : '#16a34a';
  };

  const getCourseIcon = (subject: string) => {
    if (subject.includes('DCIT')) return 'laptop-outline';
    if (subject.includes('MATH')) return 'calculator-outline';
    if (subject.includes('PHYS')) return 'nuclear-outline';
    return 'book-outline';
  };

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

  return (
    <View style={{ 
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
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        {/* Group Icon */}
        <View style={{ position: 'relative' }}>
          <View style={{ 
            width: 56, 
            height: 56, 
            borderRadius: 16, 
            backgroundColor: colors.primary, 
            alignItems: 'center', 
            justifyContent: 'center',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 4,
          }}>
            <Ionicons name={getCourseIcon(group.subject)} color="#fff" size={28} />
          </View>
          
          {/* Owner Crown */}
          {group.isOwner && (
            <View style={{ 
              position: 'absolute', 
              top: -4, 
              right: -4, 
              backgroundColor: colors.primary, 
              borderRadius: 8, 
              padding: 2 
            }}>
              <Ionicons name="crown" color="#fff" size={12} />
            </View>
          )}
        </View>
        
        {/* Group Info */}
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
              {group.name}
            </Text>
            {group.isOwner && (
              <View style={{ 
                backgroundColor: '#fbbf24', 
                paddingHorizontal: 6, 
                paddingVertical: 2, 
                borderRadius: 8 
              }}>
                <Text variant="caption2" className="text-white font-bold">Owner</Text>
              </View>
            )}
          </View>
          
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="people-outline" size={14} color={colors.grey} />
              <Text variant="caption1" color="tertiary">{group.memberCount} members</Text>
            </View>
            <View style={{ 
              paddingHorizontal: 8, 
              paddingVertical: 3, 
              borderRadius: 12, 
              backgroundColor: getStatusColor() + '20'
            }}>
              <Text variant="caption2" style={{ color: getStatusColor(), fontWeight: '700' }}>
                {group.isPrivate ? 'Private' : 'Public'}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="time-outline" size={14} color={colors.grey} />
              <Text variant="caption2" color="tertiary">{formatTimeAgo(group.lastActivity)}</Text>
            </View>
          </View>
          
          <Text variant="caption1" color="tertiary" className="mb-2">
            {group.description}
          </Text>
          
          {/* Tags */}
          {group.tags && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {group.tags.map((tag) => (
                <View key={tag} style={{ 
                  paddingVertical: 2, 
                  paddingHorizontal: 6, 
                  borderRadius: 8, 
                  backgroundColor: colors.grey6
                }}>
                  <Text variant="caption2" color="tertiary" className="font-medium">{tag}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
        
        {/* Action Buttons */}
        <View style={{ gap: 8, alignItems: 'flex-end' }}>
          <Pressable 
            onPress={onChat}
            style={{ 
              padding: 10, 
              backgroundColor: colors.grey6, 
              borderRadius: 12,
              alignItems: 'center',
              justifyContent: 'center'
            }}
            accessibilityRole="button"
            accessibilityLabel="Chat"
          >
            <Ionicons name="chatbubble-outline" color={colors.primary} size={20} />
          </Pressable>
          
          {!group.isOwner && (
            <Pressable 
              onPress={onLeave}
              style={{ 
                padding: 10, 
                backgroundColor: '#dc2626', 
                borderRadius: 12,
                alignItems: 'center',
                justifyContent: 'center'
              }}
              accessibilityRole="button"
              accessibilityLabel="Leave Group"
            >
              <Ionicons name="exit-outline" color="#fff" size={20} />
            </Pressable>
          )}
          
          {group.isOwner && (
            <>
              <Pressable 
                onPress={onManage}
                style={{ 
                  padding: 10, 
                  backgroundColor: colors.grey6, 
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                accessibilityRole="button"
                accessibilityLabel="Manage"
              >
                <Ionicons name="settings-outline" color={colors.primary} size={20} />
              </Pressable>
              
              <Pressable 
                onPress={onDelete}
                style={{ 
                  padding: 10, 
                  backgroundColor: '#dc2626', 
                  borderRadius: 12,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                accessibilityRole="button"
                accessibilityLabel="Delete Group"
              >
                <Ionicons name="trash-outline" color="#fff" size={20} />
              </Pressable>
            </>
          )}
        </View>
      </View>
    </View>
  );
}

function DiscoverGroupCard({ group, onJoin }: { group: StudyGroup; onJoin: () => void }) {
  const { colors, colorScheme } = useColorScheme();
  
  const getCourseIcon = (course?: string) => {
    if (course?.includes('DCIT')) return 'laptop-outline';
    if (course?.includes('MATH')) return 'calculator-outline';
    if (course?.includes('PHYS')) return 'nuclear-outline';
    return 'book-outline';
  };

  return (
    <View style={{ 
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
    }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        {/* Group Icon */}
        <View style={{ 
          width: 56, 
          height: 56, 
          borderRadius: 16, 
                      backgroundColor: colors.primary, 
          alignItems: 'center', 
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
          elevation: 4,
        }}>
                      <Ionicons name={getCourseIcon(group.subject)} color="#fff" size={28} />
        </View>
        
        {/* Group Info */}
        <View style={{ flex: 1 }}>
          <Text variant="subhead" className="font-bold mb-1" style={{ color: colors.foreground }}>
            {group.name}
          </Text>
          
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Ionicons name="people-outline" size={14} color={colors.grey} />
              <Text variant="caption1" color="tertiary">{group.memberCount} members</Text>
            </View>
            <View style={{ 
              paddingHorizontal: 8, 
              paddingVertical: 3, 
              borderRadius: 12, 
              backgroundColor: '#16a34a20'
            }}>
              <Text variant="caption2" style={{ color: '#16a34a', fontWeight: '700' }}>
                {group.isPrivate ? 'Private' : 'Public'}
              </Text>
            </View>
          </View>
          
          <Text variant="caption1" color="tertiary" className="mb-2">
            {group.description}
          </Text>
          
          {/* Tags */}
          {group.tags && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
              {group.tags.slice(0, 3).map((tag) => (
                <View key={tag} style={{ 
                  paddingVertical: 2, 
                  paddingHorizontal: 6, 
                  borderRadius: 8, 
                  backgroundColor: colors.grey6
                }}>
                  <Text variant="caption2" color="tertiary" className="font-medium">{tag}</Text>
                </View>
              ))}
              {group.tags.length > 3 && (
                <Text variant="caption2" color="tertiary">+{group.tags.length - 3} more</Text>
              )}
            </View>
          )}
        </View>
        
        {/* Join Button */}
        <Button variant="primary" className="px-4 py-2 rounded-xl" onPress={onJoin}>
          <Text className="text-white font-semibold">Join</Text>
        </Button>
      </View>
    </View>
  );
}


