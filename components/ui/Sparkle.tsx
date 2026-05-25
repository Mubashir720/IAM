import React, { useRef, useEffect } from 'react';
import { Animated, View } from 'react-native';

// Premium 4-pointed star sparkle
export function Sparkle({ x, y, size = 12, color = 'rgba(255,220,160,0.6)', delay = 0 }: {
  x: number; y: number; size?: number; color?: string; delay?: number;
}) {
  const opac  = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.4)).current;
  const rot   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.parallel([
          Animated.timing(opac,  { toValue: 1, duration: 800, useNativeDriver: true }),
          Animated.spring(scale, { toValue: 1, tension: 120, friction: 8, useNativeDriver: true }),
          Animated.timing(rot,   { toValue: 1, duration: 3000, useNativeDriver: true }),
        ]),
        Animated.timing(opac, { toValue: 0, duration: 1200, useNativeDriver: true }),
        Animated.timing(scale, { toValue: 0.4, duration: 200, useNativeDriver: true }),
        Animated.delay(1200 + delay * 0.3),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, []);

  const spin = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });

  return (
    <Animated.View style={{
      position: 'absolute', left: x, top: y,
      width: size, height: size,
      opacity: opac,
      transform: [{ scale }, { rotate: spin }],
    }}>
      {/* 4-pointed star using two rectangles */}
      <View style={{ position: 'absolute', alignSelf: 'center', width: 1.5, height: size, backgroundColor: color, borderRadius: 1 }} />
      <View style={{ position: 'absolute', top: (size - 1.5) / 2, left: 0, right: 0, height: 1.5, backgroundColor: color, borderRadius: 1 }} />
    </Animated.View>
  );
}

export function DecorCircle({ x, y, size, color, delay = 0 }: {
  x: number; y: number; size: number; color: string; delay?: number;
}) {
  const scale = useRef(new Animated.Value(0.8)).current;
  const opac  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.timing(opac,  { toValue: 1, duration: 1200, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, tension: 40, friction: 12, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: x - size / 2, top: y - size / 2,
        width: size, height: size, borderRadius: size / 2,
        backgroundColor: color,
        opacity: opac, transform: [{ scale }],
      }}
    />
  );
}

// Luxury ornamental divider
export function OrnDivider({ color = 'rgba(255,220,160,0.35)' }: { color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <View style={{ flex: 1, height: 0.5, backgroundColor: color }} />
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: color }} />
      <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />
      <View style={{ flex: 1, height: 0.5, backgroundColor: color }} />
    </View>
  );
}
