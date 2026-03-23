import React, { useState, useRef } from 'react';
import { View, Text, SafeAreaView, FlatList, useWindowDimensions, Animated, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { useDispatch } from 'react-redux';
import { setOnboarded } from '../../store/slices/settingsSlice';
import Button from '../../components/ui/Button';

const SLIDES = [
  {
    id: '1',
    title: 'Hedera-Powered Payments',
    description: 'Instant finality in 3 seconds. Enterprise-grade security with near-zero fees.',
    icon: '\u26A1',
    color: 'bg-primary',
  },
  {
    id: '2',
    title: 'Tap to Pay',
    description: 'NFC or QR code payments with automatic token routing via SaucerSwap.',
    icon: '\uD83D\uDCF1',
    color: 'bg-success',
  },
  {
    id: '3',
    title: 'Your Keys, Your Money',
    description: 'Non-custodial wallet protected by biometrics. No seed phrase at checkout.',
    icon: '\uD83D\uDD10',
    color: 'bg-indigo-600',
  },
];

const OnboardingScreen = () => {
  const dispatch = useDispatch();
  const { width } = useWindowDimensions();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const completeOnboarding = () => {
    dispatch(setOnboarded());
  };

  const scrollTo = () => {
    if (currentIndex < SLIDES.length - 1) {
      slidesRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      completeOnboarding();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-[3]">
        <FlatList
          data={SLIDES}
          renderItem={({ item }) => (
            <View style={{ width }} className="items-center justify-center p-10">
              <View className={`w-40 h-40 ${item.color} rounded-full items-center justify-center mb-10 shadow-xl overflow-hidden`}>
                <Text className="text-7xl">{item.icon}</Text>
              </View>
              <Text className="text-4xl font-bold text-slate-900 text-center mb-4">{item.title}</Text>
              <Text className="text-lg text-slate-500 text-center px-4">{item.description}</Text>
            </View>
          )}
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          bounces={false}
          keyExtractor={(item) => item.id}
          onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
            useNativeDriver: false,
          })}
          onViewableItemsChanged={viewableItemsChanged}
          viewabilityConfig={viewConfig}
          ref={slidesRef}
        />
      </View>

      <View className="flex-1 items-center justify-between py-10">
        <View className="flex-row h-16 items-center">
          {SLIDES.map((_, i) => {
            const inputRange = [(i - 1) * width, i * width, (i + 1) * width];
            const dotWidth = scrollX.interpolate({
              inputRange,
              outputRange: [10, 20, 10],
              extrapolate: 'clamp',
            });
            const opacity = scrollX.interpolate({
              inputRange,
              outputRange: [0.3, 1, 0.3],
              extrapolate: 'clamp',
            });
            return (
              <Animated.View
                style={{ width: dotWidth, opacity }}
                className="h-2.5 rounded-full bg-primary mx-1.5"
                key={i.toString()}
              />
            );
          })}
        </View>

        <View className="w-full px-10">
          <Button
            label={currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
            onPress={scrollTo}
            size="lg"
          />
          <TouchableOpacity className="mt-6 items-center" onPress={completeOnboarding}>
            <Text className="text-slate-400 font-bold">Skip</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default OnboardingScreen;
