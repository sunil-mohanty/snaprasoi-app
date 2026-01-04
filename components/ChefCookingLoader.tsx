// components/ChefCookingLoader.tsx
// Chef preparing recipes with sparkles! ✨
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

interface ChefCookingLoaderProps {
  status?: string;
}

export default function ChefCookingLoader({ status = 'Processing...' }: ChefCookingLoaderProps) {
  const chefScale = useRef(new Animated.Value(1)).current;
  const sparkle1 = useRef(new Animated.Value(0)).current;
  const sparkle2 = useRef(new Animated.Value(0)).current;
  const sparkle3 = useRef(new Animated.Value(0)).current;
  const bookRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Chef breathing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(chefScale, {
          toValue: 1.1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(chefScale, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Sparkles animation
    const animateSparkle = (sparkle: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(sparkle, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(sparkle, {
            toValue: 0,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateSparkle(sparkle1, 0);
    animateSparkle(sparkle2, 400);
    animateSparkle(sparkle3, 800);

    // Recipe book flipping
    Animated.loop(
      Animated.sequence([
        Animated.timing(bookRotate, {
          toValue: 1,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(bookRotate, {
          toValue: 0,
          duration: 1500,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const sparkleOpacity1 = sparkle1.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1, 0],
  });

  const sparkleOpacity2 = sparkle2.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1, 0],
  });

  const sparkleOpacity3 = sparkle3.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1, 0],
  });

  const bookRotation = bookRotate.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '15deg', '0deg'],
  });

  return (
    <View style={styles.container}>
      {/* Sparkles */}
      <Animated.Text style={[styles.sparkle, styles.sparkle1, { opacity: sparkleOpacity1 }]}>
        ✨
      </Animated.Text>
      <Animated.Text style={[styles.sparkle, styles.sparkle2, { opacity: sparkleOpacity2 }]}>
        ⭐
      </Animated.Text>
      <Animated.Text style={[styles.sparkle, styles.sparkle3, { opacity: sparkleOpacity3 }]}>
        💫
      </Animated.Text>

      {/* Chef */}
      <Animated.View style={{ transform: [{ scale: chefScale }] }}>
        <Text style={styles.chef}>👨‍🍳</Text>
      </Animated.View>

      {/* Recipe book */}
      <Animated.View style={{ transform: [{ rotate: bookRotation }] }}>
        <Text style={styles.book}>📖</Text>
      </Animated.View>

      {/* Cooking tools */}
      <View style={styles.tools}>
        <Text style={styles.tool}>🥄</Text>
        <Text style={styles.tool}>🔪</Text>
        <Text style={styles.tool}>🍳</Text>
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
    position: 'relative',
    minHeight: 280,
  },
  sparkle: {
    position: 'absolute',
    fontSize: 28,
  },
  sparkle1: {
    top: 20,
    left: 40,
  },
  sparkle2: {
    top: 30,
    right: 40,
  },
  sparkle3: {
    top: 60,
    left: 60,
  },
  chef: {
    fontSize: 100,
    marginBottom: 8,
  },
  book: {
    fontSize: 40,
    marginBottom: 12,
  },
  tools: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  tool: {
    fontSize: 28,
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