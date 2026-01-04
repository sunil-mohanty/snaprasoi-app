// components/AnimatedIngredientLoader.tsx
// Beautiful floating ingredients animation while images load! 🎨
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

const INGREDIENTS = [
  '🥕', '🥔', '🧅', '🍅', '🥒', '🌶️', 
  '🧄', '🥬', '🫑', '🥦', '🌽', '🍆'
];

interface FloatingIngredientProps {
  emoji: string;
  delay: number;
  duration: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

const FloatingIngredient: React.FC<FloatingIngredientProps> = ({
  emoji,
  delay,
  duration,
  startX,
  startY,
  endX,
  endY,
}) => {
  const translateX = useRef(new Animated.Value(startX)).current;
  const translateY = useRef(new Animated.Value(startY)).current;
  const rotate = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(opacity, {
      toValue: 1,
      duration: 500,
      delay,
      useNativeDriver: true,
    }).start();

    // Floating animation
    Animated.loop(
      Animated.parallel([
        // Move horizontally
        Animated.sequence([
          Animated.timing(translateX, {
            toValue: endX,
            duration: duration,
            delay,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(translateX, {
            toValue: startX,
            duration: duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        // Move vertically
        Animated.sequence([
          Animated.timing(translateY, {
            toValue: endY,
            duration: duration,
            delay,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: startY,
            duration: duration,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true,
          }),
        ]),
        // Rotate
        Animated.loop(
          Animated.timing(rotate, {
            toValue: 1,
            duration: duration * 2,
            easing: Easing.linear,
            useNativeDriver: true,
          })
        ),
      ])
    ).start();
  }, []);

  const spin = rotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <Animated.Text
      style={[
        styles.ingredient,
        {
          opacity,
          transform: [
            { translateX },
            { translateY },
            { rotate: spin },
          ],
        },
      ]}
    >
      {emoji}
    </Animated.Text>
  );
};

export default function AnimatedIngredientLoader() {
  // Generate random positions and animations for 6 ingredients
  const getRandomPosition = (index: number) => {
    const angles = [0, 60, 120, 180, 240, 300]; // Hexagonal pattern
    const angle = angles[index % 6];
    const radius = 40;
    
    return {
      startX: Math.cos(angle * Math.PI / 180) * radius,
      startY: Math.sin(angle * Math.PI / 180) * radius,
      endX: Math.cos(angle * Math.PI / 180) * (radius + 20),
      endY: Math.sin(angle * Math.PI / 180) * (radius + 20),
    };
  };

  return (
    <View style={styles.container}>
      {INGREDIENTS.slice(0, 6).map((emoji, index) => {
        const positions = getRandomPosition(index);
        return (
          <FloatingIngredient
            key={index}
            emoji={emoji}
            delay={index * 200}
            duration={2000 + index * 200}
            {...positions}
          />
        );
      })}
      
      {/* Central cooking pot */}
      <View style={styles.centerIcon}>
        <Animated.Text style={styles.potEmoji}>🍳</Animated.Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  ingredient: {
    fontSize: 24,
    position: 'absolute',
  },
  centerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF7ED',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#F97316',
  },
  potEmoji: {
    fontSize: 28,
  },
});