import React, { useMemo, useState, useEffect } from 'react';
import { View, ScrollView, Pressable, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { Section } from '~/components/Section';
import { Chip } from '~/components/Chip';
import { useColorScheme } from '~/lib/useColorScheme';
import { 
  auth, 
  getUserProfile, 
  updateUserProfile, 
  getUserStats,
  getAllCourses 
} from '~/firebaseConfig';
import { signOut } from 'firebase/auth';
import { COURSE_COLORS } from '~/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

type UserStats = {
  studyGroups: number;
  studySessions: number;
  studyPartners: number;
  hoursStudied: number;
};

type Course = {
  code: string;
  name: string;
  progress?: number;
};

function getInitials(name?: string | null) {
  if (!name) return 'U';
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? 'U';
  const last = parts[1]?.[0] ?? '';
  return (first + last).toUpperCase();
}

const USER_STATS: UserStats = {
  studyGroups: 3,
  studySessions: 12,
  studyPartners: 8,
  hoursStudied: 47,
};

const USER_COURSES: Course[] = [
  { code: 'DCIT 302', name: 'Human Computer Interaction', progress: 78 },
  { code: 'DCIT 301', name: 'Software Engineering', progress: 92 },
  { code: 'DCIT 303', name: 'Database Systems', progress: 65 },
];

const STUDY_PREFERENCES = [
  'Group Study', 'Library', 'Evenings', 'Online Study', 'Quiet Environment'
];

export default function ProfileTab() {
  const { colors, colorScheme } = useColorScheme();
  const router = useRouter();
  const user = auth.currentUser;
  
  const [userProfile, setUserProfile] = useState<any>(null);
  const [userStats, setUserStats] = useState<UserStats>({
    studyGroups: 0,
    studySessions: 0,
    studyPartners: 0,
    hoursStudied: 0,
  });
  const [userCourses, setUserCourses] = useState<Course[]>([]);
  const [availableCourses, setAvailableCourses] = useState<any[]>([]);
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  // Fetch user profile and data
  useEffect(() => {
    if (!user) return;
    
    const fetchUserData = async () => {
      setLoading(true);
      try {
        // Fetch user profile
        const profile = await getUserProfile(user.uid);
        if (profile) {
          setUserProfile(profile);
          setUserCourses(profile.courses || []);
          setSelectedPreferences(profile.preferences || []);
        }
        
        // Fetch user statistics
        const stats = await getUserStats(user.uid);
        setUserStats(stats);
        
        // Fetch available courses
        const courses = await getAllCourses();
        setAvailableCourses(courses);
        
      } catch (error) {
        console.error('Error fetching user data:', error);
        Alert.alert('Error', 'Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchUserData();
  }, [user]);

  const displayName = userProfile?.fullName || user?.displayName || 'User';
  const email = userProfile?.email || user?.email || 'email@example.com';
  const initials = useMemo(() => getInitials(displayName), [displayName]);

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive',
          onPress: () => signOut(auth)
        },
      ]
    );
  };

  const togglePreference = (preference: string) => {
    setSelectedPreferences(prev => 
      prev.includes(preference) 
        ? prev.filter(p => p !== preference)
        : [...prev, preference]
    );
  };

  const handleSaveProfile = async () => {
    if (!user || !userProfile) return;
    
    try {
      setLoading(true);
      
      const updates = {
        preferences: selectedPreferences,
        courses: userCourses,
        updatedAt: Date.now()
      };
      
      const success = await updateUserProfile(user.uid, updates);
      if (success) {
        Alert.alert('Success', 'Profile updated successfully!');
        setEditing(false);
      } else {
        throw new Error('Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const addCourse = (course: any) => {
    if (!userCourses.find(c => c.code === course.code)) {
      setUserCourses(prev => [...prev, { code: course.code, name: course.name }]);
    }
  };

  const removeCourse = (courseCode: string) => {
    setUserCourses(prev => prev.filter(c => c.code !== courseCode));
  };

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.root, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text variant="subhead" color="tertiary" className="mt-3">Loading profile...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.root }}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Enhanced Header */}
        <View style={{ 
          paddingHorizontal: 20, 
          paddingTop: 60, 
          paddingBottom: 32, 
          backgroundColor: colors.card,
          borderBottomLeftRadius: 24,
          borderBottomRightRadius: 24,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 8,
        }}>
          {/* Settings Button */}
          <View style={{ alignItems: 'flex-end', marginBottom: 20 }}>
            <Pressable 
              style={{ 
                padding: 10, 
                backgroundColor: colors.grey6, 
                borderRadius: 12 
              }}
              accessibilityRole="button"
            >
              <Ionicons name="settings-outline" size={20} color={colors.primary} />
            </Pressable>
          </View>

          {/* Profile Info */}
          <View style={{ alignItems: 'center', gap: 12 }}>
            <View style={{ position: 'relative' }}>
              <View
                style={{
                  width: 120,
                  height: 120,
                  borderRadius: 60,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: colors.primary,
                  shadowOpacity: 0.3,
                  shadowOffset: { width: 0, height: 8 },
                  shadowRadius: 16,
                  elevation: 12,
                }}
              >
                <Text variant="title1" className="text-white font-bold" style={{ fontSize: 42 }}>
                  {initials}
                </Text>
              </View>
              
              {/* Edit Avatar Button */}
              <Pressable 
                style={{ 
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colors.primary,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 3,
                  borderColor: colors.card,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  elevation: 4,
                }}
                accessibilityRole="button"
              >
                <Ionicons name="camera-outline" color="#fff" size={18} />
              </Pressable>
            </View>
            
            <View style={{ alignItems: 'center', gap: 4 }}>
              <Text variant="title2" className="font-bold" style={{ color: colors.foreground }}>
                {displayName}
              </Text>
              <Text variant="subhead" color="tertiary">{email}</Text>
              
              {/* Verification Badge */}
              <View style={{ 
                flexDirection: 'row', 
                alignItems: 'center', 
                gap: 4, 
                backgroundColor: '#16a34a20', 
                paddingHorizontal: 8, 
                paddingVertical: 4, 
                borderRadius: 12,
                marginTop: 4
              }}>
                <Ionicons name="checkmark-circle" size={16} color="#16a34a" />
                <Text variant="caption1" style={{ color: '#16a34a', fontWeight: '600' }}>
                  Verified Student
                </Text>
              </View>
            </View>
            
            {/* Action Buttons */}
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 16 }}>
              <Button 
                variant="primary" 
                className="px-6 py-3 rounded-xl flex-1"
                onPress={() => setEditing(!editing)}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name={editing ? "save-outline" : "person-outline"} color="#fff" size={16} />
                  <Text className="text-white font-semibold">{editing ? 'Save Profile' : 'Edit Profile'}</Text>
                </View>
              </Button>
              
              <Pressable 
                onPress={handleSignOut}
                style={{ 
                  paddingHorizontal: 20,
                  paddingVertical: 12,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: colors.grey6,
                  backgroundColor: colors.card,
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
                accessibilityRole="button"
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="log-out-outline" color={colors.foreground} size={16} />
                  <Text style={{ color: colors.foreground, fontWeight: '600' }}>Sign Out</Text>
                </View>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={{ padding: 20 }}>
          {/* Stats Cards */}
          <View style={{ 
            flexDirection: 'row', 
            gap: 12, 
            marginBottom: 20 
          }}>
            <StatCard 
              title="Study Groups" 
              value={userStats.studyGroups.toString()} 
              icon="people-outline" 
              color="#7c3aed" 
            />
            <StatCard 
              title="Sessions" 
              value={userStats.studySessions.toString()} 
              icon="calendar-outline" 
              color="#16a34a" 
            />
            <StatCard 
              title="Partners" 
              value={userStats.studyPartners.toString()} 
              icon="heart-outline" 
              color="#f59e0b" 
            />
          </View>

          {/* Study Preferences */}
          <Section title="Study Preferences">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {editing ? (
                // Show all available preferences when editing
                ['Group Study', 'Library', 'Evenings', 'Online Study', 'Quiet Environment', 'Morning Study', 'Weekend Study'].map((preference) => (
                  <Chip
                    key={preference}
                    label={preference}
                    selected={selectedPreferences.includes(preference)}
                    onPress={() => togglePreference(preference)}
                  />
                ))
              ) : (
                // Show only selected preferences when not editing
                selectedPreferences.map((preference) => (
                  <Chip
                    key={preference}
                    label={preference}
                    selected={true}
                    onPress={() => {}}
                  />
                ))
              )}
            </View>
          </Section>

          {/* About Me */}
          <Section title="About Me">
            <Pressable 
              style={{ 
                minHeight: 80,
                padding: 16,
                backgroundColor: colors.card,
                borderRadius: 12,
                borderWidth: 1,
                borderColor: colors.grey6,
                justifyContent: 'center'
              }}
              accessibilityRole="button"
            >
              <Text color="tertiary">
                Tell others about your study style and goals...
              </Text>
              <View style={{ 
                position: 'absolute',
                top: 12,
                right: 12
              }}>
                <Ionicons name="create-outline" size={16} color={colors.grey} />
              </View>
            </Pressable>
          </Section>

          {/* My Courses */}
          <Section title={`My Courses (${userCourses.length})`}>
            <View style={{ gap: 12 }}>
              {userCourses.map((course) => (
                <CourseCard 
                  key={course.code} 
                  course={course} 
                  editing={editing}
                  onRemove={editing ? removeCourse : undefined}
                />
              ))}
              
              {/* Add Course Button */}
              {editing && (
                <Pressable 
                  style={{ 
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 12,
                    padding: 16,
                    backgroundColor: colors.card,
                    borderRadius: 12,
                    borderWidth: 2,
                    borderColor: colors.grey6,
                    borderStyle: 'dashed'
                  }}
                  accessibilityRole="button"
                  onPress={() => {
                    // Show course selection modal
                    Alert.alert(
                      'Add Course',
                      'Select a course to add:',
                      availableCourses.slice(0, 5).map(course => ({
                        text: `${course.code} - ${course.name}`,
                        onPress: () => addCourse(course)
                      })).concat([
                        { text: 'Cancel', style: 'cancel' }
                      ])
                    );
                  }}
                >
                  <View style={{ 
                    width: 40, 
                    height: 40, 
                    borderRadius: 8, 
                    backgroundColor: colors.primary + '20', 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <Ionicons name="add-outline" size={24} color={colors.primary} />
                  </View>
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>
                    Add Course
                  </Text>
                </Pressable>
              )}
            </View>
          </Section>
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({ title, value, icon, color }: { title: string; value: string; icon: string; color: string }) {
  const { colors } = useColorScheme();
  
  return (
    <View style={{ 
      flex: 1, 
      backgroundColor: colors.card, 
      borderRadius: 16, 
      padding: 16, 
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.grey6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.05,
      shadowRadius: 8,
      elevation: 2,
    }}>
      <View style={{ 
        width: 32, 
        height: 32, 
        borderRadius: 16, 
        backgroundColor: color + '20', 
        alignItems: 'center', 
        justifyContent: 'center',
        marginBottom: 8
      }}>
        <Ionicons name={icon as any} color={color} size={18} />
      </View>
      <Text variant="title3" className="font-bold" style={{ color: colors.foreground }}>
        {value}
      </Text>
      <Text variant="caption1" color="tertiary" className="text-center">{title}</Text>
    </View>
  );
}

function CourseCard({ course, editing, onRemove }: { course: Course; editing?: boolean; onRemove?: (code: string) => void }) {
  const { colors, colorScheme } = useColorScheme();
  
  return (
    <View style={{ 
      flexDirection: 'row', 
      alignItems: 'center', 
      gap: 12, 
      padding: 16, 
      backgroundColor: colors.card,
      borderRadius: 12, 
      borderWidth: 1, 
      borderColor: colors.grey6,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 4,
      elevation: 1,
    }}>
      {/* Course Icon */}
      <View style={{ 
        width: 48, 
        height: 48, 
        borderRadius: 12, 
        backgroundColor: colorScheme === 'dark' 
          ? (COURSE_COLORS[course.code]?.dark || colors.primary)
          : (COURSE_COLORS[course.code]?.light || colors.primary),
        alignItems: 'center', 
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 2,
      }}>
        <Ionicons name="laptop-outline" color="#fff" size={20} />
      </View>
      
      {/* Course Info */}
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
            {course.code}
          </Text>
          {course.progress && (
            <View style={{ 
              backgroundColor: colors.primary + '20', 
              paddingHorizontal: 6, 
              paddingVertical: 2, 
              borderRadius: 8 
            }}>
              <Text variant="caption2" style={{ color: colors.primary, fontWeight: '700' }}>
                {course.progress}%
              </Text>
            </View>
          )}
        </View>
        <Text variant="caption1" color="tertiary" style={{ marginBottom: 8 }}>
          {course.name}
        </Text>
        
        {/* Progress Bar */}
        {course.progress && (
          <View style={{ 
            height: 4, 
            backgroundColor: colors.grey6, 
            borderRadius: 2,
            overflow: 'hidden'
          }}>
            <View style={{ 
              height: '100%', 
              width: `${course.progress}%`, 
              backgroundColor: colorScheme === 'dark' 
                ? (COURSE_COLORS[course.code]?.dark || colors.primary)
                : (COURSE_COLORS[course.code]?.light || colors.primary),
              borderRadius: 2
            }} />
          </View>
        )}
      </View>
      
      {/* More Options */}
      {editing && onRemove ? (
        <Pressable 
          style={{ 
            padding: 8, 
            borderRadius: 8,
            backgroundColor: '#dc2626',
          }}
          accessibilityRole="button"
          onPress={() => onRemove(course.code)}
        >
          <Ionicons name="trash-outline" size={16} color="#fff" />
        </Pressable>
      ) : (
        <Pressable 
          style={{ 
            padding: 8, 
            borderRadius: 8 
          }}
          accessibilityRole="button"
        >
          <Ionicons name="ellipsis-vertical" size={16} color={colors.grey} />
        </Pressable>
      )}
    </View>
  );
}


