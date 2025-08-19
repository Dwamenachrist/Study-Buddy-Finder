import React, { useRef, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Image,
  ImageSourcePropType,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Text } from '@components/nativewindui/Text';
import { Button } from '@components/nativewindui/Button';
import { useColorScheme } from '~/lib/useColorScheme';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface Slide {
  id: string;
  image: ImageSourcePropType;
  title: string;
  description: string;
}

const UG_BLUE = '#002147';

const slides: Slide[] = [
  {
    id: '1',
    image: require('../assets/images/onboard1.png'),
    title: 'Welcome to Study Buddy Finder',
    description: 'Find your perfect study partner at the University of Ghana.',
  },
  {
    id: '2',
    image: require('../assets/images/onboard2.png'),
    title: 'Find Partners',
    description: 'Tell us your courses and study preferences to get matched.',
  },
  {
    id: '3',
    image: require('../assets/images/onboard3.png'),
    title: 'Study Groups',
    description: 'Create or join study groups that match your goals.',
  },
  {
    id: '4',
    image: require('../assets/images/onboard4.png'),
    title: 'Ready to Study Smarter?',
    description: "Let’s help you connect, learn, and excel.",
  },
];

export default function OnboardingScreen() {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const router = useRouter();
  const flatListRef = useRef<FlatList>(null);
  const { colorScheme, colors } = useColorScheme();

  const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) setCurrentSlideIndex(viewableItems[0].index);
  }).current;

  const handleNext = () => {
    const nextSlideIndex = currentSlideIndex + 1;
    if (nextSlideIndex < slides.length) {
      const offset = nextSlideIndex * SCREEN_WIDTH;
      flatListRef.current?.scrollToOffset({ offset, animated: true });
    } else {
      router.push('/auth');
    }
  };

  const handleSkip = () => router.push('/auth');

  const SlideItem = ({ item }: { item: Slide }) => (
    <View style={[styles.slideContainer, { backgroundColor: colors.root }]} accessible accessibilityRole="summary">
      <View style={[styles.imageContainer, { backgroundColor: colors.grey6 }]}>
        <Image source={item.image} style={styles.image} resizeMode="cover" accessibilityIgnoresInvertColors />
      </View>

      <View style={[styles.contentCard, { backgroundColor: colors.card }] }>
        <View style={styles.textContent}>
          <Text variant="title1" className="text-center" color="primary">
            {item.title}
          </Text>
          <Text variant="body" className="px-2 text-center" color="tertiary">
            {item.description}
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            className="w-full rounded-2xl py-3 bg-[#ffb81c] dark:bg-[#ffb81c]"
            variant="plain"
            accessibilityRole="button"
            accessibilityLabel={currentSlideIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            onPress={handleNext}
          >
            <Text className="font-semibold" style={{ color: UG_BLUE }}>
              {currentSlideIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            </Text>
          </Button>
        </View>
      </View>
    </View>
  );

  const footerBg = colorScheme === 'dark' ? 'rgba(0,0,0,0.6)' : 'rgba(255,255,255,0.95)';
  const inactiveDot = colorScheme === 'dark' ? colors.grey5 : '#d1d5db';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.root }]} edges={[]}>
      <StatusBar translucent backgroundColor="transparent" barStyle={colorScheme === 'dark' ? 'light-content' : 'dark-content'} />

      <View style={styles.mainContent}>
        <FlatList
          ref={flatListRef}
          data={slides}
          renderItem={({ item }) => <SlideItem item={item} />}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item.id}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
          bounces={false}
          scrollEventThrottle={16}
        />

        <View style={[styles.footer, { backgroundColor: footerBg }] }>
          <View style={styles.dotsContainer}>
            {slides.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  {
                    backgroundColor: currentSlideIndex === index ? UG_BLUE : inactiveDot,
                    width: currentSlideIndex === index ? 32 : 8,
                  },
                ]}
              />
            ))}
          </View>

          <Pressable onPress={handleSkip} style={styles.skipButton} accessibilityRole="button">
            <Text variant="subhead" className="font-semibold tracking-wide" color="primary">
              Skip
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mainContent: { flex: 1 },
  slideContainer: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT },
  imageContainer: { width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.55, overflow: 'hidden' },
  image: { width: '100%', height: '100%' },
  contentCard: {
    position: 'absolute',
    bottom: 160,
    left: 20,
    right: 20,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 6,
    minHeight: 280,
    justifyContent: 'space-between',
  },
  textContent: { alignItems: 'center', flex: 1, justifyContent: 'center', gap: 6 },
  buttonContainer: { width: '100%', marginTop: 8 },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 25,
    height: 120,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  skipButton: { paddingVertical: 8, paddingHorizontal: 4, alignSelf: 'flex-start' },
  dotsContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  dot: { height: 8, borderRadius: 4, marginHorizontal: 4 },
});