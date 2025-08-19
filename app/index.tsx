import { useRouter } from 'expo-router';
import * as React from 'react';
import { View, Animated } from 'react-native';
import { Text } from '@components/nativewindui/Text';

export default function SplashScreen() {
  const router = useRouter();
  const floatAnimation = React.useRef(new Animated.Value(0)).current;

  React.useEffect(() => {
    // Start floating animation
    const startFloating = () => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnimation, {
            toValue: -10,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(floatAnimation, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    startFloating();

    const id = setTimeout(() => {
      router.replace('/onboarding');
    }, 2000);
    return () => clearTimeout(id);
  }, [router, floatAnimation]);

  return (
    <View className="flex-1 items-center justify-center gap-3 bg-[#002147] px-8">
      <Animated.View style={{ transform: [{ translateY: floatAnimation }] }}>
        <Text variant="largeTitle" className="text-white text-6xl">📚</Text>
      </Animated.View>
      <Text variant="title1" className="text-white font-bold">Study Buddy Finder</Text>
      <Text variant="subhead" className="text-white/80 text-center">Find your perfect study partner</Text>
    </View>
  );
}
