// components/PulsingChefLoader.tsx
// Simple pulsing chef with ingredients! 🎨
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

export default function PulsingChefLoader() {
  const pulse = useRef(new Animated.Value(1)).current;
  const rotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.2,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Rotate ingredients
    Animated.loop(
      Animated.timing(rotate, {
        toValue: 1,
        duration: 3000,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      {/* Rotating ingredients circle */}
      <Animated.View 
        style={[
          styles.ingredientsCircle,
          { transform: [{ rotate: spin }] }
        ]}
      >
        <Text style={[styles.ingredient, styles.top]}>🥕</Text>
        <Text style={[styles.ingredient, styles.right]}>🍅</Text>
        <Text style={[styles.ingredient, styles.bottom]}>🧅</Text>
        <Text style={[styles.ingredient, styles.left]}>🥒</Text>
      </Animated.View>

      {/* Pulsing chef in center */}
      <Animated.View
        style={[
          styles.chefContainer,
          { transform: [{ scale: pulse }] }
        ]}
      >
        <Text style={styles.chef}>👨‍🍳</Text>
      </Animated.View>

      <Text style={styles.loadingText}>Painting your masterpiece...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ingredientsCircle: {
    width: 100,
    height: 100,
    position: 'absolute',
  },
  ingredient: {
    fontSize: 20,
    position: 'absolute',
  },
  top: {
    top: 0,
    left: 40,
  },
  right: {
    top: 40,
    right: 0,
  },
  bottom: {
    bottom: 0,
    left: 40,
  },
  left: {
    top: 40,
    left: 0,
  },
  chefContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F97316',
  },
  chef: {
    fontSize: 28,
  },
  loadingText: {
    position: 'absolute',
    bottom: -20,
    fontSize: 11,
    color: '#9CA3AF',
    fontStyle: 'italic',
  },
});