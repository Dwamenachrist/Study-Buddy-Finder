import React, { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View, Pressable, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { Section } from '~/components/Section';
import { useColorScheme } from '~/lib/useColorScheme';
import { auth, db } from '../firebaseConfig';
import { COURSE_COLORS } from '~/theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { doc, setDoc } from 'firebase/firestore';

type Course = { code: string; name: string };

const POPULAR: Course[] = [
  { code: 'DCIT 304', name: 'Computer Networks' },
  { code: 'DCIT 305', name: 'Web Development' },
  { code: 'MATH 201', name: 'Calculus II' },
];

export default function CourseSelection() {
  const router = useRouter();
  const { colors, colorScheme } = useColorScheme();

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canAdd = useMemo(() => code.trim().length > 0 && name.trim().length > 0, [code, name]);

  const getCourseIcon = (courseCode: string) => {
    if (courseCode.includes('DCIT')) return 'laptop-outline';
    if (courseCode.includes('MATH')) return 'calculator-outline';
    if (courseCode.includes('PHYS')) return 'nuclear-outline';
    if (courseCode.includes('CHEM')) return 'flask-outline';
    return 'book-outline';
  };

  function addCourse(c: Course) {
    if (!c.code || !c.name) return;
    setCourses((prev) => {
      const exists = prev.some((x) => x.code.toLowerCase() === c.code.toLowerCase());
      if (exists) return prev;
      return [...prev, { code: c.code.trim(), name: c.name.trim() }];
    });
  }

  function removeCourse(codeToRemove: string) {
    setCourses((prev) => prev.filter((c) => c.code !== codeToRemove));
  }

  async function onContinue() {
    try {
      if (!auth.currentUser) return;
      setLoading(true);
      setError(null);
      const uid = auth.currentUser.uid;
      await setDoc(
        doc(db, 'users', uid),
        { courses },
        { merge: true }
      );
      router.replace('/(tabs)/home');
    } catch (e: any) {
      setError(e?.message ?? 'Failed to save courses');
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
                Select Your Courses
              </Text>
              <Text variant="subhead" color="tertiary">
                Choose courses to find study partners
              </Text>
            </View>
          </View>
          
          {/* Progress Indicator */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1, height: 4, backgroundColor: colors.grey6, borderRadius: 2 }}>
              <View style={{ width: '100%', height: '100%', backgroundColor: colors.primary, borderRadius: 2 }} />
            </View>
            <Text variant="caption1" color="tertiary">Step 2 of 2</Text>
          </View>
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Add Your Course Section */}
          <Section title="Add Your Course">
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
              <View style={{ gap: 16 }}>
                <View>
                  <Text variant="subhead" className="mb-2 font-medium" style={{ color: colors.foreground }}>
                    Course Code
                  </Text>
                  <View style={{ position: 'relative' }}>
                    <TextInput
                      value={code}
                      onChangeText={setCode}
                      placeholder="e.g., DCIT 302"
                      autoCapitalize="characters"
                      style={{ 
                        borderWidth: 1, 
                        borderRadius: 12, 
                        paddingHorizontal: 48, 
                        paddingVertical: 14, 
                        fontSize: 16, 
                        backgroundColor: colors.root, 
                        color: colors.foreground, 
                        borderColor: colors.grey6 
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
                      <Ionicons name="school-outline" size={20} color={colors.grey} />
                    </View>
                  </View>
                </View>
                
                <View>
                  <Text variant="subhead" className="mb-2 font-medium" style={{ color: colors.foreground }}>
                    Course Name
                  </Text>
                  <View style={{ position: 'relative' }}>
                    <TextInput
                      value={name}
                      onChangeText={setName}
                      placeholder="e.g., Human Computer Interaction"
                      style={{ 
                        borderWidth: 1, 
                        borderRadius: 12, 
                        paddingHorizontal: 48, 
                        paddingVertical: 14, 
                        fontSize: 16, 
                        backgroundColor: colors.root, 
                        color: colors.foreground, 
                        borderColor: colors.grey6 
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
                      <Ionicons name="book-outline" size={20} color={colors.grey} />
                    </View>
                  </View>
                </View>
                
                <Button
                  variant={canAdd ? 'primary' : 'secondary'}
                  className="rounded-xl py-3"
                  onPress={() => { 
                    if (canAdd) { 
                      addCourse({ code, name }); 
                      setCode(''); 
                      setName(''); 
                    } 
                  }}
                  disabled={!canAdd}
                  accessibilityRole="button"
                  accessibilityLabel="Add course"
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Ionicons name="add-outline" color={canAdd ? '#fff' : colors.foreground} size={18} />
                    <Text className={canAdd ? 'text-white font-semibold' : 'font-semibold'}>Add Course</Text>
                  </View>
                </Button>
              </View>
            </View>
          </Section>

          {/* Your Courses Section */}
          <Section title={`Your Courses (${courses.length})`}>
            <View style={{ gap: 12 }}>
              {courses.map((course) => (
                <View key={course.code} style={{ 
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
                    <Ionicons name={getCourseIcon(course.code) as any} color="#fff" size={20} />
                  </View>
                  
                  {/* Course Info */}
                  <View style={{ flex: 1 }}>
                    <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
                      {course.code}
                    </Text>
                    <Text variant="caption1" color="tertiary">
                      {course.name}
                    </Text>
                  </View>
                  
                  {/* Remove Button */}
                  <Pressable 
                    onPress={() => removeCourse(course.code)}
                    style={{ 
                      padding: 8, 
                      backgroundColor: '#ff475720', 
                      borderRadius: 8 
                    }}
                    accessibilityRole="button"
                  >
                    <Ionicons name="trash-outline" size={16} color="#ff4757" />
                  </Pressable>
                </View>
              ))}
              
              {courses.length === 0 && (
                <View style={{ 
                  padding: 24, 
                  alignItems: 'center', 
                  backgroundColor: colors.card,
                  borderRadius: 12,
                  borderWidth: 2,
                  borderColor: colors.grey6,
                  borderStyle: 'dashed'
                }}>
                  <Ionicons name="school-outline" size={32} color={colors.grey} />
                  <Text color="tertiary" className="mt-2">No courses added yet</Text>
                  <Text variant="caption1" color="tertiary" className="text-center mt-1">
                    Add your courses to find study partners
                  </Text>
                </View>
              )}
            </View>
          </Section>

          {/* Popular Courses Section */}
          <Section title="Popular Courses">
            <Text variant="caption1" color="tertiary" className="mb-3">
              Courses other students are taking
            </Text>
            <View style={{ gap: 12 }}>
              {POPULAR.map((popular) => (
                <View key={popular.code} style={{ 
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
                      ? (COURSE_COLORS[popular.code]?.dark || colors.primary)
                      : (COURSE_COLORS[popular.code]?.light || colors.primary),
                    alignItems: 'center', 
                    justifyContent: 'center',
                    shadowColor: '#000',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 4,
                    elevation: 2,
                  }}>
                    <Ionicons name={getCourseIcon(popular.code) as any} color="#fff" size={20} />
                  </View>
                  
                  {/* Course Info */}
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                      <Text variant="subhead" className="font-bold" style={{ color: colors.foreground }}>
                        {popular.code}
                      </Text>
                      <View style={{ 
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 4,
                        backgroundColor: colors.primary + '20', 
                        paddingHorizontal: 6, 
                        paddingVertical: 2, 
                        borderRadius: 8 
                      }}>
                        <Ionicons name="people-outline" size={12} color={colors.primary} />
                        <Text variant="caption2" style={{ color: colors.primary, fontWeight: '700' }}>
                          12 students
                        </Text>
                      </View>
                    </View>
                    <Text variant="caption1" color="tertiary">
                      {popular.name}
                    </Text>
                  </View>
                  
                  {/* Add Button */}
                  <Button 
                    variant="primary" 
                    className="px-4 py-2 rounded-xl" 
                    onPress={() => addCourse(popular)}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Ionicons name="add-outline" color="#fff" size={14} />
                      <Text className="text-white font-semibold">Add</Text>
                    </View>
                  </Button>
                </View>
              ))}
            </View>
          </Section>

          {/* Continue Button */}
          <View style={{ marginTop: 8 }}>
            <Button
              variant={courses.length > 0 ? 'primary' : 'secondary'}
              className="rounded-2xl py-4"
              onPress={onContinue}
              disabled={loading || courses.length === 0}
              accessibilityRole="button"
              accessibilityLabel="Continue to App"
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {loading ? (
                  <Ionicons name="refresh-outline" size={18} color={courses.length > 0 ? '#fff' : colors.foreground} />
                ) : (
                  <Ionicons name="checkmark-outline" size={18} color={courses.length > 0 ? '#fff' : colors.foreground} />
                )}
                <Text className={`font-semibold ${courses.length > 0 ? 'text-white' : ''}`}>
                  {loading ? 'Saving...' : 'Continue to App'}
                </Text>
              </View>
            </Button>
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


