import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, Animated, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useApp, Mood } from '@/contexts/AppContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/lib/theme';

const { width } = Dimensions.get('window');

const MOODS: {
  key: Mood; symbol: string; label: string; desc: string;
  grad: string[]; accent: string; glyph: string;
}[] = [
  { key:'calm',      symbol:'◑', label:'Calm',      desc:'Peaceful & still',   grad:['#0D1B2A','#16293D'], accent:'#87BED4', glyph:'☽'  },
  { key:'motivated', symbol:'◉', label:'Motivated', desc:'Energized & driven',  grad:['#1A0D2E','#2D1555'], accent:'#B490F5', glyph:'✦'  },
  { key:'grateful',  symbol:'◈', label:'Grateful',  desc:'Open & thankful',    grad:['#0C2218','#163D27'], accent:'#6EC990', glyph:'❋'  },
  { key:'healing',   symbol:'◐', label:'Healing',   desc:'Tender & growing',   grad:['#1E150C','#332212'], accent:'#D4A055', glyph:'✿'  },
  { key:'confident', symbol:'◆', label:'Confident', desc:'Strong & sure',      grad:['#200808','#3D1010'], accent:'#E07070', glyph:'▲'  },
  { key:'hopeful',   symbol:'◇', label:'Hopeful',   desc:'Bright & open',      grad:['#141008','#231B0E'], accent:'#D4AC30', glyph:'☀'  },
];

export default function MoodScreen() {
  const { setSelectedMood } = useApp();
  const router = useRouter();
  const [selected, setSelected] = useState<Mood | null>(null);

  const headerFade = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const gridFade   = useRef(new Animated.Value(0)).current;
  const footerFade = useRef(new Animated.Value(0)).current;

  // Individual card scales for selection animation
  const cardScales = useRef(MOODS.map(() => new Animated.Value(1))).current;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headerFade,  { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(headerSlide, { toValue: 0, tension: 60, friction: 14, useNativeDriver: true }),
      ]),
      Animated.timing(gridFade, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(footerFade, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
  }, []);

  async function handleSelect(mood: Mood, idx: number) {
    await Haptics.selectionAsync();
    setSelected(mood);
    // Bounce selected card
    Animated.sequence([
      Animated.spring(cardScales[idx], { toValue: 0.93, tension: 300, friction: 6, useNativeDriver: true }),
      Animated.spring(cardScales[idx], { toValue: 1.02, tension: 200, friction: 8, useNativeDriver: true }),
      Animated.spring(cardScales[idx], { toValue: 1,    tension: 150, friction: 10, useNativeDriver: true }),
    ]).start();
  }

  async function handleContinue() {
    if (!selected) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    await setSelectedMood(selected);
    router.push('/(onboarding)/focus');
  }

  const sel = selected ? MOODS.find(m => m.key === selected) : null;

  return (
    <LinearGradient
      colors={sel ? sel.grad as any : ['#1A0D06','#2A1A0E','#1A0D06']}
      style={S.container}
    >
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={S.safe}>

        {/* ── Header ── */}
        <Animated.View style={[S.header, {
          opacity: headerFade,
          transform: [{ translateY: headerSlide }],
        }]}>
          {/* Progress track */}
          <View style={S.progressTrack}>
            <Animated.View style={[S.progressFill, {
              width: '50%',
              backgroundColor: sel ? sel.accent : 'rgba(255,255,255,0.50)',
            }]} />
          </View>

          <Text style={S.stepDot}>1 of 2</Text>
          <Text style={S.title}>How are you{'\n'}feeling today?</Text>
          <Text style={S.subtitle}>
            Your affirmations will meet you{'\n'}exactly where you are.
          </Text>
        </Animated.View>

        {/* ── Mood Grid ── */}
        <Animated.View style={[S.grid, { opacity: gridFade }]}>
          {MOODS.map((m, idx) => {
            const on = selected === m.key;
            return (
              <Animated.View
                key={m.key}
                style={[S.cardWrap, { transform: [{ scale: cardScales[idx] }] }]}
              >
                <TouchableOpacity
                  style={[
                    S.card,
                    on && { borderColor: m.accent, borderWidth: 1.5 },
                  ]}
                  onPress={() => handleSelect(m.key, idx)}
                  activeOpacity={0.80}
                >
                  {/* Selected gradient overlay */}
                  {on && (
                    <LinearGradient
                      colors={[m.accent + '22', m.accent + '08', 'transparent']}
                      style={StyleSheet.absoluteFillObject}
                      borderRadius={RADIUS.lg}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    />
                  )}

                  {/* Selection indicator */}
                  {on && (
                    <View style={[S.selBadge, { backgroundColor: m.accent }]}>
                      <Text style={S.selBadgeTxt}>✓</Text>
                    </View>
                  )}

                  {/* Ornamental glyph */}
                  <Text style={[S.glyph, { color: on ? m.accent : 'rgba(255,255,255,0.18)' }]}>
                    {m.glyph}
                  </Text>
                  <Text style={[S.cardLabel, on && { color: m.accent }]}>
                    {m.label}
                  </Text>
                  <Text style={S.cardDesc}>{m.desc}</Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </Animated.View>

        {/* ── CTA ── */}
        <Animated.View style={[S.footer, { opacity: footerFade }]}>
          {selected ? (
            <TouchableOpacity onPress={handleContinue} activeOpacity={0.86}>
              <LinearGradient
                colors={[sel!.accent, sel!.accent + 'CC']}
                style={S.ctaActive}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={S.ctaActiveTxt}>
                  I feel {selected.charAt(0).toUpperCase() + selected.slice(1)}
                </Text>
                <Text style={S.ctaActiveArrow}>→</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={S.ctaInactive}>
              <Text style={S.ctaInactiveTxt}>Choose your mood</Text>
            </View>
          )}
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const CARD_W = (width - 52) / 2;

const S = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },

  header: { paddingHorizontal: 26, paddingTop: 14, paddingBottom: 22 },
  progressTrack: {
    height: 2.5, backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 2, marginBottom: 16, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 2 },
  stepDot: {
    fontSize: 11, color: 'rgba(255,255,255,0.38)',
    fontFamily: FONTS.bodyMed, letterSpacing: 2.5, marginBottom: 16,
  },
  title: {
    fontSize: 34, color: '#FAF2E6', fontFamily: FONTS.display,
    lineHeight: 42, marginBottom: 10,
  },
  subtitle: {
    fontSize: 14, color: 'rgba(245,237,224,0.48)',
    fontFamily: FONTS.body, lineHeight: 22,
  },

  grid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: 20, gap: 12,
    justifyContent: 'space-between', flex: 1,
    alignContent: 'center',
  },
  cardWrap: { width: CARD_W },
  card: {
    width: CARD_W,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: RADIUS.lg, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
    minHeight: 118, overflow: 'hidden', position: 'relative',
  },
  selBadge: {
    position: 'absolute', top: 10, right: 10,
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  selBadgeTxt: { fontSize: 11, color: '#1C0E04', fontFamily: FONTS.bodyBold },
  glyph: { fontSize: 24, marginBottom: 10 },
  cardLabel: {
    fontSize: 17, color: '#FAF2E6', fontFamily: FONTS.bodyMed,
    marginBottom: 4, letterSpacing: 0.1,
  },
  cardDesc: {
    fontSize: 12, color: 'rgba(245,237,224,0.42)',
    fontFamily: FONTS.body, lineHeight: 17,
  },

  footer: { paddingHorizontal: 22, paddingBottom: 38, paddingTop: 16 },
  ctaActive: {
    borderRadius: RADIUS.full, paddingVertical: 19,
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 10,
    ...SHADOW.md,
  },
  ctaActiveTxt:   { fontSize: 17, color: '#1C0E04', fontFamily: FONTS.bodyBold, letterSpacing: 0.2 },
  ctaActiveArrow: { fontSize: 18, color: '#1C0E04', fontFamily: FONTS.bodyBold },
  ctaInactive: {
    borderRadius: RADIUS.full, paddingVertical: 19,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
  },
  ctaInactiveTxt: {
    fontSize: 17, color: 'rgba(255,255,255,0.28)',
    fontFamily: FONTS.bodyMed, letterSpacing: 0.2,
  },
});
