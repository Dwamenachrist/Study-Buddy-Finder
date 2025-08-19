import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View, Pressable, StatusBar } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { Chip } from '~/components/Chip';
import { Section } from '~/components/Section';
import { useColorScheme } from '~/lib/useColorScheme';
import { auth, db } from '../firebaseConfig';
import { Ionicons } from '@expo/vector-icons';
import { doc, setDoc } from 'firebase/firestore';

const YEARS = ['First Year', 'Second Year', 'Third Year', 'Fourth Year', 'Fifth Year'];
const DEPARTMENTS = ['Computer Science', 'Engineering', 'Business', 'Arts', 'Science', 'Medicine', 'Law'];
const PREFS = ['Group Study', 'One-on-One', 'Online Study', 'Library'] as const;

function getInitials(name: string) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase();
}

export default function ProfileSetup() {
  const router = useRouter();
  const { colors, colorScheme } = useColorScheme();
  const params = useLocalSearchParams<{ name?: string }>();

  const [fullName, setFullName] = useState(params?.name || auth.currentUser?.displayName || '');
  const [year, setYear] = useState('');
  const [department, setDepartment] = useState('');
  const [about, setAbout] = useState('');
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSave = useMemo(() => fullName.trim().length > 1 && !!year && !!department, [fullName, year, department]);
  const initials = useMemo(() => getInitials(fullName || 'User'), [fullName]);

  function togglePref(p: string) {
    setSelectedPrefs((curr) => (curr.includes(p) ? curr.filter((x) => x !== p) : [...curr, p]));
  }

  async function onSave() {
    try {
      if (!auth.currentUser) {
        setError('You must be signed in');
        return;
      }
      if (!canSave) return;
      setLoading(true);
      setError(null);

      const uid = auth.currentUser.uid;
      const profile = {
        uid,
        fullName: fullName.trim(),
        year,
        department,
        preferences: selectedPrefs,
        about,
        updatedAt: Date.now(),
        email: auth.currentUser.email || '',
      };
      await setDoc(doc(db, 'users', uid), profile, { merge: true });

      router.replace('/course-selection');
    } catch (e: any) {
      setError(e?.message ?? 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.root }}>
      <StatusBar barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} backgroundColor="transparent" translucent />
      
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        {/* Enhanced Header */}
        <View style={{ 
          paddingHorizontal: 20, 
          paddingTop: 60, 
          paddingBottom: 20, 
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.grey6,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.05,
          shadowRadius: 8,
          elevation: 2,
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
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
            <View style={{ flex: 1 }}>
              <Text variant="title2" className="font-bold" style={{ color: colors.foreground }}>
                Complete Your Profile
              </Text>
              <Text variant="subhead" color="tertiary">
                Help others find you as a study partner
              </Text>
            </View>
          </View>
          
          {/* Progress Indicator */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1, height: 4, backgroundColor: colors.grey6, borderRadius: 2 }}>
              <View style={{ width: '50%', height: '100%', backgroundColor: colors.primary, borderRadius: 2 }} />
            </View>
            <Text variant="caption1" color="tertiary">Step 1 of 2</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Profile Photo Section */}
          <View style={{ alignItems: 'center', marginBottom: 24 }}>
            <View style={{ position: 'relative', marginBottom: 16 }}>
              <View style={{ 
                width: 120, 
                height: 120, 
                borderRadius: 60, 
                backgroundColor: colors.primary,
                alignItems: 'center', 
                justifyContent: 'center',
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: 0.3,
                shadowRadius: 16,
                elevation: 12,
              }}>
                <Text variant="title1" className="text-white font-bold" style={{ fontSize: 42 }}>
                  {initials}
                </Text>
              </View>
              
              {/* Camera Button */}
              <Pressable 
                style={{ 
                  position: 'absolute',
                  bottom: 0,
                  right: 0,
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  backgroundColor: colors.card,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: 3,
                  borderColor: colors.root,
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  elevation: 4,
                }}
                accessibilityRole="button"
              >
                <Ionicons name="camera-outline" color={colors.primary} size={18} />
              </Pressable>
            </View>
            
            <Button variant="secondary" className="px-6 py-2 rounded-xl">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Ionicons name="image-outline" color={colors.foreground} size={16} />
                <Text className="font-medium">Add Photo</Text>
              </View>
            </Button>
          </View>

          {/* Full Name Section */}
          <Section title="Personal Information">
            <View style={{ gap: 16 }}>
              <View>
                <Text variant="subhead" className="mb-2 font-medium" style={{ color: colors.foreground }}>
                  Full Name
                </Text>
                <View style={{ position: 'relative' }}>
                  <TextInput
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder="Enter your full name"
                    autoCapitalize="words"
                    style={{
                      borderWidth: 1,
                      borderRadius: 12,
                      paddingHorizontal: 48,
                      paddingVertical: 14,
                      fontSize: 16,
                      backgroundColor: colors.card,
                      color: colors.foreground,
                      borderColor: colors.grey6,
                    }}
                    placeholderTextColor={colors.grey}
                  />
                  <View style={{ 
                    position: 'absolute', 
                    left: 16, 
                    top: 0, 
                    bottom: 0, 
                    justifyContent: 'center' 
                  }}>
                    <Ionicons name="person-outline" size={20} color={colors.grey} />
                  </View>
                </View>
              </View>
            </View>
          </Section>

          {/* Academic Information */}
          <Section title="Academic Information">
            <View style={{ gap: 20 }}>
              {/* Year of Study */}
              <View>
                <Text variant="subhead" className="mb-3 font-medium" style={{ color: colors.foreground }}>
                  Year of Study
                </Text>
                <ScrollView 
                  horizontal 
                  showsHorizontalScrollIndicator={false} 
                  contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}
                >
                  {YEARS.map((y) => (
                    <Pressable
                      key={y}
                      onPress={() => setYear(y)}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 10,
                        borderRadius: 12,
                        backgroundColor: year === y ? colors.primary : colors.card,
                        borderWidth: 1,
                        borderColor: year === y ? colors.primary : colors.grey6,
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 1 },
                        shadowOpacity: 0.05,
                        shadowRadius: 2,
                        elevation: 1,
                      }}
                    >
                      <Text 
                        variant="subhead" 
                        className="font-medium"
                        style={{ color: year === y ? '#fff' : colors.foreground }}
                      >
                        {y}
                      </Text>
                    </Pressable>
                  ))}
                </ScrollView>
              </View>

              {/* Department */}
              <View>
                <Text variant="subhead" className="mb-3 font-medium" style={{ color: colors.foreground }}>
                  Department
                </Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {DEPARTMENTS.map((d) => (
                    <Chip key={d} label={d} selected={department === d} onPress={() => setDepartment(d)} />
                  ))}
                </View>
              </View>
            </View>
          </Section>

          {/* Study Preferences */}
          <Section title="Study Preferences">
            <Text variant="caption1" color="tertiary" className="mb-3">
              Select your preferred study methods
            </Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {PREFS.map((p) => (
                <Chip key={p} label={p} selected={selectedPrefs.includes(p)} onPress={() => togglePref(p)} />
              ))}
            </View>
          </Section>

          {/* About Me */}
          <Section title="About Me">
            <View style={{ position: 'relative' }}>
              <TextInput
                value={about}
                onChangeText={setAbout}
                placeholder="Tell others about your study style and goals..."
                multiline
                style={{
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingHorizontal: 16,
                  paddingVertical: 14,
                  paddingTop: 16,
                  fontSize: 16,
                  backgroundColor: colors.card,
                  color: colors.foreground,
                  borderColor: colors.grey6,
                  minHeight: 120,
                  textAlignVertical: 'top',
                }}
                placeholderTextColor={colors.grey}
              />
            </View>
          </Section>

          {/* Action Buttons */}
          <View style={{ gap: 12, marginTop: 8 }}>
            <Button
              variant={canSave ? 'primary' : 'secondary'}
              className="rounded-2xl py-4"
              onPress={canSave && !loading ? onSave : undefined}
              disabled={!canSave || loading}
              accessibilityRole="button"
              accessibilityLabel="Save Profile"
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {loading ? (
                  <Ionicons name="refresh-outline" size={18} color={canSave ? '#fff' : colors.foreground} />
                ) : (
                  <Ionicons name="checkmark-outline" size={18} color={canSave ? '#fff' : colors.foreground} />
                )}
                <Text className={`font-semibold ${canSave ? 'text-white' : ''}`}>
                  {loading ? 'Saving Profile...' : 'Save Profile'}
                </Text>
              </View>
            </Button>

            <Pressable 
              onPress={() => router.replace('/(tabs)/home')} 
              style={{ 
                paddingVertical: 12,
                alignItems: 'center'
              }}
              accessibilityRole="button" 
            >
              <Text color="primary" className="font-medium">Skip for now</Text>
            </Pressable>
          </View>

          {error && (
            <View style={{ 
              marginTop: 16,
              padding: 12,
              backgroundColor: '#ff475720',
              borderRadius: 8,
              borderWidth: 1,
              borderColor: '#ff4757',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8
            }}>
              <Ionicons name="alert-circle-outline" size={16} color="#ff4757" />
              <Text variant="caption1" style={{ color: '#ff4757', flex: 1 }}>
                {error}
              </Text>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}


