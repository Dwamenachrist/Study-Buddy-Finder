import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, Pressable, TextInput, StatusBar, Alert, ActivityIndicator } from 'react-native';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { Section } from '~/components/Section';
import { DatePicker } from '@components/nativewindui/DatePicker';
import { useColorScheme } from '~/lib/useColorScheme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { auth, createStudySession, createNotification } from '~/firebaseConfig';

export default function ScheduleSessionScreen() {
  const { colors, colorScheme } = useColorScheme();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState<'Library' | 'Online' | 'Cafe'>('Library');
  const [desc, setDesc] = useState('');
  const [scheduledDate, setScheduledDate] = useState(new Date(Date.now() + 24 * 60 * 60 * 1000)); // Tomorrow
  const [scheduledTime, setScheduledTime] = useState(new Date(Date.now() + 2 * 60 * 60 * 1000)); // 2 hours from now
  const [duration, setDuration] = useState(120); // 2 hours in minutes
  const [isCreating, setIsCreating] = useState(false);

  const handleCreateSession = async () => {
    if (!title.trim() || !auth.currentUser) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    setIsCreating(true);
    try {
      // Combine date and time
      const combinedDateTime = new Date(scheduledDate);
      combinedDateTime.setHours(scheduledTime.getHours());
      combinedDateTime.setMinutes(scheduledTime.getMinutes());
      combinedDateTime.setSeconds(0);
      combinedDateTime.setMilliseconds(0);

      // Create study session
      const sessionId = await createStudySession({
        createdBy: auth.currentUser.uid,
        participants: [auth.currentUser.uid], // Start with just the creator
        title: title.trim(),
        description: desc.trim(),
        subject: 'General Study', // We'll enhance this later
        scheduledTime: combinedDateTime.getTime(),
        duration: duration,
        location: location,
        status: 'scheduled' as const,
        chatRoomId: undefined
      });

      // Create notification for the creator
      await createNotification({
        userId: auth.currentUser.uid,
        type: 'study_session',
        title: '📚 Study Session Created!',
        message: `Your session "${title.trim()}" has been scheduled successfully.`,
        data: { sessionId, title: title.trim() },
        isRead: false
      });

      Alert.alert(
        '🎉 Session Created!',
        'Your study session has been scheduled successfully. You can now invite participants!',
        [
          { text: 'View Session', onPress: () => router.push('/(tabs)/home') },
          { text: 'Invite Friends', onPress: () => router.push('/(tabs)/matches') }
        ]
      );
    } catch (error) {
      console.error('Error creating session:', error);
      Alert.alert('Error', 'Failed to create study session. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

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
                Schedule Session
              </Text>
              <Text variant="subhead" color="tertiary">
                Plan your study session
              </Text>
            </View>
            <Pressable 
              style={{ 
                padding: 8, 
                backgroundColor: colors.grey6, 
                borderRadius: 12 
              }}
              accessibilityRole="button"
            >
              <Ionicons name="calendar-outline" size={20} color={colors.primary} />
            </Pressable>
          </View>
          
          {/* Progress Indicator */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1, height: 4, backgroundColor: colors.grey6, borderRadius: 2 }}>
              <View style={{ width: '80%', height: '100%', backgroundColor: colors.primary, borderRadius: 2 }} />
            </View>
            <Text variant="caption1" color="tertiary">Almost done</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
          {/* Session Details */}
          <Section title="Session Details">
            <View style={{ gap: 16 }}>
              {/* Session Title */}
              <View>
                <Text variant="subhead" className="mb-2 font-medium" style={{ color: colors.foreground }}>
                  Session Title *
                </Text>
                <View style={{ position: 'relative' }}>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder="e.g., DCIT 302 HCI Review Session"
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
                    <Ionicons name="create-outline" size={20} color={colors.grey} />
                  </View>
                </View>
                <Text variant="caption1" color="tertiary" className="mt-1">
                  Be specific so others know what to expect
                </Text>
              </View>

              {/* Description */}
              <View>
                <Text variant="subhead" className="mb-2 font-medium" style={{ color: colors.foreground }}>
                  Description (Optional)
                </Text>
                <TextInput
                  value={desc}
                  onChangeText={setDesc}
                  multiline
                  placeholder="What will you be studying? Any specific topics or materials to bring?"
                  style={{
                    borderWidth: 1,
                    borderColor: colors.grey6,
                    backgroundColor: colors.card,
                    color: colors.foreground,
                    borderRadius: 12,
                    padding: 16,
                    minHeight: 100,
                    textAlignVertical: 'top',
                    fontSize: 16
                  }}
                  placeholderTextColor={colors.grey}
                />
                <Text variant="caption1" color="tertiary" className="mt-1">
                  Let others know what to prepare for
                </Text>
              </View>
            </View>
          </Section>

          {/* Date & Time */}
          <Section title="Date & Time">
            <View style={{ gap: 16 }}>
              {/* Date Selection */}
              <View>
                <Text variant="subhead" className="mb-3 font-medium" style={{ color: colors.foreground }}>
                  Session Date *
                </Text>
                <DatePicker
                  mode="date"
                  value={scheduledDate}
                  onChange={(event, selectedDate) => {
                    if (selectedDate) {
                      setScheduledDate(selectedDate);
                    }
                  }}
                  minimumDate={new Date()}
                  materialDateLabel="Date"
                  materialDateClassName="flex-1"
                />
                <Text variant="caption1" color="tertiary" className="mt-2">
                  {scheduledDate.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </Text>
              </View>

              {/* Time Selection */}
              <View>
                <Text variant="subhead" className="mb-3 font-medium" style={{ color: colors.foreground }}>
                  Session Time *
                </Text>
                <DatePicker
                  mode="time"
                  value={scheduledTime}
                  onChange={(event, selectedDate) => {
                    if (selectedDate) {
                      setScheduledTime(selectedDate);
                    }
                  }}
                  materialTimeLabel="Time"
                  materialTimeClassName="flex-1"
                />
                <Text variant="caption1" color="tertiary" className="mt-2">
                  {scheduledTime.toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit',
                    hour12: true 
                  })}
                </Text>
              </View>

              {/* Duration Selection */}
              <View>
                <Text variant="subhead" className="mb-3 font-medium" style={{ color: colors.foreground }}>
                  Duration *
                </Text>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  {[60, 90, 120, 180, 240].map((mins) => (
                    <Pressable
                      key={mins}
                      onPress={() => setDuration(mins)}
                      style={{
                        paddingHorizontal: 16,
                        paddingVertical: 8,
                        borderRadius: 20,
                        backgroundColor: duration === mins ? colors.primary : colors.card,
                        borderWidth: 1,
                        borderColor: duration === mins ? colors.primary : colors.grey6,
                      }}
                    >
                      <Text 
                        style={{ 
                          color: duration === mins ? '#fff' : colors.foreground,
                          fontWeight: '600',
                          fontSize: 14
                        }}
                      >
                        {mins === 60 ? '1h' : `${mins / 60}h`}
                      </Text>
                    </Pressable>
                  ))}
                </View>
                <Text variant="caption1" color="tertiary" className="mt-2">
                  Session will end at {new Date(scheduledTime.getTime() + duration * 60000).toLocaleTimeString('en-US', { 
                    hour: 'numeric', 
                    minute: '2-digit',
                    hour12: true 
                  })}
                </Text>
              </View>
            </View>
          </Section>

          {/* Location */}
          <Section title="Location">
            <View style={{ gap: 12 }}>
              {[
                { key: 'Library', icon: 'library-outline', name: 'Library Study Room 3', detail: 'Main Library, 2nd Floor' },
                { key: 'Online', icon: 'videocam-outline', name: 'Online Meeting', detail: 'Zoom/Google Meet' },
                { key: 'Cafe', icon: 'cafe-outline', name: 'Campus Coffee Shop', detail: 'Student Center' },
              ].map((opt) => (
                <Pressable 
                  key={opt.key} 
                  onPress={() => setLocation(opt.key as any)} 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    gap: 12,
                    borderWidth: 2, 
                    borderColor: location === opt.key ? colors.primary : colors.grey6, 
                    backgroundColor: colors.card, 
                    borderRadius: 12, 
                    padding: 16 
                  }}
                >
                  <View style={{
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: location === opt.key ? colors.primary + '20' : colors.grey6,
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <Ionicons name={opt.icon as any} size={20} color={location === opt.key ? colors.primary : colors.grey} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.foreground, fontWeight: '600' }}>{opt.name}</Text>
                    <Text variant="caption1" color="tertiary">{opt.detail}</Text>
                  </View>
                  {location === opt.key && (
                    <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                  )}
                </Pressable>
              ))}
            </View>
          </Section>

          {/* Course */}
          <Section title="Course">
            <Pressable style={{ 
              flexDirection: 'row', 
              alignItems: 'center', 
              gap: 12,
              borderWidth: 1, 
              borderColor: colors.grey6, 
              backgroundColor: colors.card, 
              borderRadius: 12, 
              padding: 16 
            }}>
              <View style={{
                width: 40,
                height: 40,
                borderRadius: 8,
                backgroundColor: colors.primary,
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                <Ionicons name="laptop-outline" size={20} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.foreground, fontWeight: '600' }}>DCIT 302</Text>
                <Text variant="caption1" color="tertiary">Human Computer Interaction</Text>
              </View>
              <Text color="primary" style={{ fontWeight: '600' }}>Change</Text>
            </Pressable>
          </Section>

          {/* Participants */}
          <Section title="Participants">
            <View style={{ gap: 12 }}>
              {[
                { name: 'Michael Owusu', status: 'Confirmed' },
                { name: 'Jennifer Boateng', status: 'Pending' },
              ].map((p) => (
                <View 
                  key={p.name} 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    gap: 12,
                    borderWidth: 1, 
                    borderColor: colors.grey6, 
                    backgroundColor: colors.card, 
                    borderRadius: 12, 
                    padding: 12 
                  }}
                >
                  <View style={{ 
                    width: 36, 
                    height: 36, 
                    borderRadius: 18, 
                    backgroundColor: colors.primary, 
                    alignItems: 'center', 
                    justifyContent: 'center' 
                  }}>
                    <Text className="text-white font-semibold">{p.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.foreground, fontWeight: '600' }}>{p.name}</Text>
                    <Text variant="caption1" style={{ color: p.status === 'Confirmed' ? '#16a34a' : colors.grey }}>
                      {p.status}
                    </Text>
                  </View>
                  <Pressable 
                    style={{ padding: 4 }}
                    accessibilityRole="button"
                  >
                    <Ionicons name="close-outline" size={20} color={colors.grey} />
                  </Pressable>
                </View>
              ))}
              
              <Button variant="secondary" className="rounded-xl py-3">
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Ionicons name="person-add-outline" color={colors.foreground} size={16} />
                  <Text className="font-medium">Add Participants</Text>
                </View>
              </Button>
            </View>
          </Section>

          {/* Session Settings */}
          <Section title="Session Settings">
            <View style={{ gap: 12 }}>
              {[
                { label: 'Public Session', desc: 'Allow other students to join', value: true },
                { label: 'Send Reminders', desc: 'Notify participants 1 hour before', value: true },
              ].map((setting) => (
                <View 
                  key={setting.label} 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    justifyContent: 'space-between', 
                    borderWidth: 1, 
                    borderColor: colors.grey6, 
                    backgroundColor: colors.card, 
                    borderRadius: 12, 
                    padding: 16 
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: colors.foreground, fontWeight: '600' }}>{setting.label}</Text>
                    <Text variant="caption1" color="tertiary">{setting.desc}</Text>
                  </View>
                  <Ionicons 
                    name={setting.value ? "checkmark-circle" : "ellipse-outline"} 
                    size={24} 
                    color={setting.value ? colors.primary : colors.grey} 
                  />
                </View>
              ))}
            </View>
          </Section>

          {/* Action Buttons */}
          <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
            <Button 
              variant="secondary" 
              className="flex-1 rounded-xl py-3"
              onPress={() => router.back()}
            >
              <Text className="font-semibold">Cancel</Text>
            </Button>
            
            <Button 
              variant="primary" 
              className="flex-1 rounded-xl py-3"
              onPress={handleCreateSession}
              disabled={isCreating}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                {isCreating ? (
                  <>
                    <ActivityIndicator size="small" color="#fff" />
                    <Text className="text-white font-semibold">Creating...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="checkmark-outline" color="#fff" size={16} />
                    <Text className="text-white font-semibold">Create Session</Text>
                  </>
                )}
              </View>
            </Button>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}