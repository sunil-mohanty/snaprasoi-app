// components/SpinningPlatesLoader.tsx
// Simple spinning plates with ingredients! 🍽️
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

interface SpinningPlatesLoaderProps {
  status?: string;
}

export default function SpinningPlatesLoader({ status = 'Processing...' }: SpinningPlatesLoaderProps) {
  const plate1Rotate = useRef(new Animated.Value(0)).current;
  const plate2Rotate = useRef(new Animated.Value(0)).current;
  const plate3Rotate = useRef(new Animated.Value(0)).current;
  
  const ingredient1Scale = useRef(new Animated.Value(1)).current;
  const ingredient2Scale = useRef(new Animated.Value(1)).current;
  const ingredient3Scale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Spinning plates at different speeds
    Animated.loop(
      Animated.timing(plate1Rotate, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(plate2Rotate, {
        toValue: 1,
        duration: 2500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(plate3Rotate, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Pulsing ingredients
    const pulseIngredient = (scale: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(scale, {
            toValue: 1.2,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(scale, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    pulseIngredient(ingredient1Scale, 0);
    pulseIngredient(ingredient2Scale, 200);
    pulseIngredient(ingredient3Scale, 400);
  }, []);

  const spin1 = plate1Rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const spin2 = plate2Rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  const spin3 = plate3Rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Spinning plates */}
      <View style={styles.platesContainer}>
        <Animated.View style={[styles.plateWrapper, { transform: [{ rotate: spin1 }] }]}>
          <Text style={styles.plate}>🍽️</Text>
          <Animated.Text style={[styles.ingredient, { transform: [{ scale: ingredient1Scale }] }]}>
            🥕
          </Animated.Text>
        </Animated.View>

        <Animated.View style={[styles.plateWrapper, { transform: [{ rotate: spin2 }] }]}>
          <Text style={styles.plate}>🍽️</Text>
          <Animated.Text style={[styles.ingredient, { transform: [{ scale: ingredient2Scale }] }]}>
            🍅
          </Animated.Text>
        </Animated.View>

        <Animated.View style={[styles.plateWrapper, { transform: [{ rotate: spin3 }] }]}>
          <Text style={styles.plate}>🍽️</Text>
          <Animated.Text style={[styles.ingredient, { transform: [{ scale: ingredient3Scale }] }]}>
            🧅
          </Animated.Text>
        </Animated.View>
      </View>

      {/* Chef icon */}
      <View style={styles.chefContainer}>
        <Text style={styles.chef}>👨‍🍳</Text>
      </View>

      {/* Status text */}
      <Text style={styles.title}>⚡ Generating Recipes...</Text>
      <Text style={styles.statusText}>{status}</Text>
      
      {/* Animated dots */}
      <View style={styles.dotsContainer}>
        <AnimatedDots />
      </View>
    </View>
  );
}

const AnimatedDots = () => {
  const dot1 = useRef(new Animated.Value(0)).current;
  const dot2 = useRef(new Animated.Value(0)).current;
  const dot3 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animateDots = () => {
      Animated.sequence([
        Animated.timing(dot1, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(dot2, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(dot3, { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.timing(dot1, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.timing(dot2, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.timing(dot3, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]).start(() => animateDots());
    };
    animateDots();
  }, []);

  return (
    <View style={styles.dots}>
      <Animated.Text style={[styles.dot, { opacity: dot1 }]}>•</Animated.Text>
      <Animated.Text style={[styles.dot, { opacity: dot2 }]}>•</Animated.Text>
      <Animated.Text style={[styles.dot, { opacity: dot3 }]}>•</Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    minHeight: 280,
  },
  platesContainer: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 20,
  },
  plateWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    width: 70,
    height: 70,
  },
  plate: {
    fontSize: 60,
    position: 'absolute',
  },
  ingredient: {
    fontSize: 28,
    position: 'absolute',
  },
  chefContainer: {
    marginBottom: 16,
  },
  chef: {
    fontSize: 50,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 8,
    textAlign: 'center',
  },
  statusText: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  dotsContainer: {
    marginTop: 4,
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    fontSize: 24,
    color: '#F97316',
  },
});