import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View, Pressable, StatusBar } from 'react-native';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { Section } from '~/components/Section';
import { useColorScheme } from '~/lib/useColorScheme';
import { Ionicons } from '@expo/vector-icons';

export default function FeedbackScreen() {
  const router = useRouter();
  const { colors, colorScheme } = useColorScheme();
  const [rating, setRating] = useState(4);
  const [feedback, setFeedback] = useState('');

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
            <View style={{ flex: 1, alignItems: 'center' }}>
              <View style={{ 
                width: 48, 
                height: 48, 
                borderRadius: 24, 
                backgroundColor: colors.primary, 
                alignItems: 'center', 
                justifyContent: 'center',
                marginBottom: 8
              }}>
                <Ionicons name="star-outline" color="#fff" size={24} />
              </View>
              <Text variant="title2" className="font-bold" style={{ color: colors.foreground }}>
                Session Feedback
              </Text>
              <Text variant="subhead" color="tertiary">
                Help us improve your experience
              </Text>
            </View>
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
          {/* Rating Section */}
          <Section title="Rate Your Experience">
            <Text variant="caption1" color="tertiary" className="mb-4">
              How was your study session?
            </Text>
            <View style={{ 
              flexDirection: 'row', 
              justifyContent: 'center',
              gap: 12, 
              backgroundColor: colors.card,
              padding: 16,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: colors.grey6
            }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <Pressable 
                  key={i} 
                  onPress={() => setRating(i)}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 24,
                    backgroundColor: i <= rating ? '#fbbf24' : colors.grey6,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: i <= rating ? '#fbbf24' : 'transparent',
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.3,
                    shadowRadius: 4,
                    elevation: i <= rating ? 3 : 0,
                  }}
                >
                  <Ionicons 
                    name="star" 
                    size={24} 
                    color={i <= rating ? '#fff' : colors.grey} 
                  />
                </Pressable>
              ))}
            </View>
            <Text variant="caption1" color="tertiary" className="text-center mt-2">
              {rating === 1 ? 'Poor' : rating === 2 ? 'Fair' : rating === 3 ? 'Good' : rating === 4 ? 'Very Good' : 'Excellent'}
            </Text>
          </Section>

          {/* Comments Section */}
          <Section title="Additional Comments">
            <Text variant="caption1" color="tertiary" className="mb-3">
              Share your thoughts (optional)
            </Text>
            <View style={{ position: 'relative' }}>
              <TextInput
                value={feedback}
                onChangeText={setFeedback}
                placeholder="What went well? What could be improved?"
                maxLength={300}
                multiline
                style={{ 
                  borderWidth: 1, 
                  borderRadius: 12, 
                  padding: 16, 
                  paddingTop: 16,
                  minHeight: 120, 
                  borderColor: colors.grey6, 
                  backgroundColor: colors.card, 
                  color: colors.foreground, 
                  textAlignVertical: 'top',
                  fontSize: 16
                }}
                placeholderTextColor={colors.grey}
              />
              <Text variant="caption1" color="tertiary" className="mt-2 text-right">
                {feedback.length}/300
              </Text>
            </View>
          </Section>

          {/* Submit Button */}
          <View style={{ marginTop: 8 }}>
            <Button 
              variant="primary" 
              className="rounded-2xl py-4" 
              onPress={() => router.back()}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="checkmark-outline" size={18} color="#fff" />
                <Text className="text-white font-semibold">Submit Feedback</Text>
              </View>
            </Button>
            
            <Pressable 
              onPress={() => router.back()} 
              style={{ 
                paddingVertical: 12,
                alignItems: 'center',
                marginTop: 8
              }}
              accessibilityRole="button" 
            >
              <Text color="primary" className="font-medium">Skip for now</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}




