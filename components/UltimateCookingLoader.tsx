// components/UltimateCookingLoader.tsx
// DYNAMIC LOADER - Adapts to available space! 📏✨
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

interface UltimateCookingLoaderProps {
  title?: string;
  status?: string;
}

export default function UltimateCookingLoader({ 
  title = '⚡ Generating Recipes...',
  status = 'Processing...' 
}: UltimateCookingLoaderProps) {
  // Chef animations
  const chefScale = useRef(new Animated.Value(1)).current;
  const chefRotate = useRef(new Animated.Value(0)).current;
  
  // Sparkles animations
  const sparkle1 = useRef(new Animated.Value(0)).current;
  const sparkle2 = useRef(new Animated.Value(0)).current;
  const sparkle3 = useRef(new Animated.Value(0)).current;
  const sparkle4 = useRef(new Animated.Value(0)).current;
  
  // Spinning plates
  const plate1Rotate = useRef(new Animated.Value(0)).current;
  const plate2Rotate = useRef(new Animated.Value(0)).current;
  const plate3Rotate = useRef(new Animated.Value(0)).current;
  
  // Orbiting ingredients
  const orbit1 = useRef(new Animated.Value(0)).current;
  const orbit2 = useRef(new Animated.Value(0)).current;
  
  // Tools bouncing
  const tool1Bounce = useRef(new Animated.Value(0)).current;
  const tool2Bounce = useRef(new Animated.Value(0)).current;
  const tool3Bounce = useRef(new Animated.Value(0)).current;
  
  // Recipe book
  const bookRotate = useRef(new Animated.Value(0)).current;
  const bookScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    // Chef breathing and slight rotation
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(chefScale, {
            toValue: 1.15,
            duration: 1200,
            useNativeDriver: true,
          }),
          Animated.timing(chefScale, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: true,
          }),
        ]),
        Animated.sequence([
          Animated.timing(chefRotate, {
            toValue: 1,
            duration: 2400,
            useNativeDriver: true,
          }),
          Animated.timing(chefRotate, {
            toValue: 0,
            duration: 2400,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();

    // Sparkles twinkling at different times
    const animateSparkle = (sparkle: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(sparkle, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(sparkle, {
            toValue: 0,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateSparkle(sparkle1, 0);
    animateSparkle(sparkle2, 200);
    animateSparkle(sparkle3, 400);
    animateSparkle(sparkle4, 600);

    // Spinning plates at different speeds
    Animated.loop(
      Animated.timing(plate1Rotate, {
        toValue: 1,
        duration: 2000,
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
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Orbiting ingredients around chef
    Animated.loop(
      Animated.timing(orbit1, {
        toValue: 1,
        duration: 4000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(orbit2, {
        toValue: 1,
        duration: 3500,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Tools bouncing
    const animateTool = (tool: Animated.Value, delay: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(tool, {
            toValue: -15,
            duration: 500,
            useNativeDriver: true,
          }),
          Animated.timing(tool, {
            toValue: 0,
            duration: 500,
            useNativeDriver: true,
          }),
        ])
      ).start();
    };

    animateTool(tool1Bounce, 0);
    animateTool(tool2Bounce, 200);
    animateTool(tool3Bounce, 400);

    // Recipe book flipping and pulsing
    Animated.loop(
      Animated.parallel([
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
        ]),
        Animated.sequence([
          Animated.timing(bookScale, {
            toValue: 1.1,
            duration: 1500,
            useNativeDriver: true,
          }),
          Animated.timing(bookScale, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: true,
          }),
        ]),
      ])
    ).start();
  }, []);

  // Interpolations
  const sparkleOpacity = (anim: Animated.Value) => anim.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 1, 0],
  });

  const chefRotation = chefRotate.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['-5deg', '5deg', '-5deg'],
  });

  const plateSpin = (anim: Animated.Value) => anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const orbitRotation = (anim: Animated.Value) => anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const bookRotation = bookRotate.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: ['0deg', '20deg', '0deg'],
  });

  return (
    <View style={styles.container}>
      {/* Status text at TOP */}
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.statusText}>{status}</Text>
        <View style={styles.dotsContainer}>
          <AnimatedDots />
        </View>
      </View>

      {/* Animation content - fills remaining space */}
      <View style={styles.animationContainer}>
        {/* Corner sparkles */}
        <Animated.Text style={[styles.sparkle, styles.sparkleTopLeft, { opacity: sparkleOpacity(sparkle1) }]}>
          ✨
        </Animated.Text>
        <Animated.Text style={[styles.sparkle, styles.sparkleTopRight, { opacity: sparkleOpacity(sparkle2) }]}>
          ⭐
        </Animated.Text>
        <Animated.Text style={[styles.sparkle, styles.sparkleBottomLeft, { opacity: sparkleOpacity(sparkle3) }]}>
          💫
        </Animated.Text>
        <Animated.Text style={[styles.sparkle, styles.sparkleBottomRight, { opacity: sparkleOpacity(sparkle4) }]}>
          ⚡
        </Animated.Text>

        {/* Orbiting ingredients around chef - inner circle */}
        <Animated.View style={[styles.orbitContainer, { transform: [{ rotate: orbitRotation(orbit1) }] }]}>
          <Text style={[styles.orbitIngredient, styles.orbit1]}>🥕</Text>
          <Text style={[styles.orbitIngredient, styles.orbit2]}>🍅</Text>
          <Text style={[styles.orbitIngredient, styles.orbit3]}>🧅</Text>
          <Text style={[styles.orbitIngredient, styles.orbit4]}>🥒</Text>
        </Animated.View>

        {/* Second orbit ring */}
        <Animated.View style={[styles.orbitContainer2, { transform: [{ rotate: orbitRotation(orbit2) }] }]}>
          <Text style={[styles.orbitIngredient2, styles.orbit1]}>🌶️</Text>
          <Text style={[styles.orbitIngredient2, styles.orbit2]}>🧄</Text>
          <Text style={[styles.orbitIngredient2, styles.orbit3]}>🫑</Text>
          <Text style={[styles.orbitIngredient2, styles.orbit4]}>🥦</Text>
        </Animated.View>

        {/* Spinning plates row */}
        <View style={styles.platesRow}>
          <Animated.Text style={[styles.plate, { transform: [{ rotate: plateSpin(plate1Rotate) }] }]}>
            🍽️
          </Animated.Text>
          <Animated.Text style={[styles.plate, { transform: [{ rotate: plateSpin(plate2Rotate) }] }]}>
            🍽️
          </Animated.Text>
          <Animated.Text style={[styles.plate, { transform: [{ rotate: plateSpin(plate3Rotate) }] }]}>
            🍽️
          </Animated.Text>
        </View>

        {/* Central chef - breathing and rotating */}
        <Animated.View 
          style={[
            styles.chefContainer,
            { 
              transform: [
                { scale: chefScale },
                { rotate: chefRotation }
              ]
            }
          ]}
        >
          <Text style={styles.chef}>👨‍🍳</Text>
        </Animated.View>

        {/* Recipe book - flipping */}
        <Animated.View 
          style={[
            styles.bookContainer,
            { 
              transform: [
                { rotate: bookRotation },
                { scale: bookScale }
              ]
            }
          ]}
        >
          <Text style={styles.book}>📖</Text>
        </Animated.View>

        {/* Bouncing cooking tools */}
        <View style={styles.toolsContainer}>
          <Animated.Text style={[styles.tool, { transform: [{ translateY: tool1Bounce }] }]}>
            🥄
          </Animated.Text>
          <Animated.Text style={[styles.tool, { transform: [{ translateY: tool2Bounce }] }]}>
            🔪
          </Animated.Text>
          <Animated.Text style={[styles.tool, { transform: [{ translateY: tool3Bounce }] }]}>
            🍳
          </Animated.Text>
        </View>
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
    flex: 1,  // ✅ FILLS AVAILABLE SPACE!
    width: '100%',
  },

  // Text container at top (fixed size)
  textContainer: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 8,
  },

  // Animation container (fills remaining space)
  animationContainer: {
    flex: 1,  // ✅ FILLS REMAINING SPACE!
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    minHeight: 200,  // Minimum for small spaces
  },
  
  // Sparkles in corners - using percentages
  sparkle: {
    position: 'absolute',
    fontSize: 24,  // Smaller
  },
  sparkleTopLeft: {
    top: '5%',
    left: '5%',
  },
  sparkleTopRight: {
    top: '5%',
    right: '5%',
  },
  sparkleBottomLeft: {
    bottom: '5%',
    left: '5%',
  },
  sparkleBottomRight: {
    bottom: '5%',
    right: '5%',
  },

  // Orbiting ingredients - inner circle (smaller, centered)
  orbitContainer: {
    position: 'absolute',
    width: 140,  // Smaller
    height: 140,
    alignSelf: 'center',
  },
  orbitIngredient: {
    fontSize: 22,  // Smaller
    position: 'absolute',
  },
  orbit1: { top: 0, left: '42%' },
  orbit2: { top: '42%', right: 0 },
  orbit3: { bottom: 0, left: '42%' },
  orbit4: { top: '42%', left: 0 },

  // Orbiting ingredients - outer circle (smaller, centered)
  orbitContainer2: {
    position: 'absolute',
    width: 170,  // Smaller
    height: 170,
    alignSelf: 'center',
  },
  orbitIngredient2: {
    fontSize: 18,  // Smaller
    position: 'absolute',
  },

  // Spinning plates - at top of animation area
  platesRow: {
    flexDirection: 'row',
    gap: 12,
    position: 'absolute',
    top: '8%',
  },
  plate: {
    fontSize: 26,  // Smaller
  },

  // Central chef - in center
  chefContainer: {
    zIndex: 10,
  },
  chef: {
    fontSize: 70,  // Smaller
  },

  // Recipe book - below chef
  bookContainer: {
    marginTop: 8,
  },
  book: {
    fontSize: 28,  // Smaller
  },

  // Cooking tools - at bottom
  toolsContainer: {
    flexDirection: 'row',
    gap: 16,
    position: 'absolute',
    bottom: '8%',
  },
  tool: {
    fontSize: 26,  // Smaller
  },

  // Text styles
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 6,
  },
  dotsContainer: {
    marginBottom: 4,
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
  },
  dot: {
    fontSize: 20,
    color: '#F97316',
  },
});