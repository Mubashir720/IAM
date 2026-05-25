import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useApp, LifeArea, Mood } from '@/contexts/AppContext';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/lib/theme';

const { width } = Dimensions.get('window');

const AREAS: { key: LifeArea; glyph: string; label: string; desc: string }[] = [
  { key: 'love',       glyph: '♡', label: 'Love',       desc: 'Relationships & connection' },
  { key: 'career',     glyph: '◈', label: 'Career',     desc: 'Purpose & success'          },
  { key: 'health',     glyph: '✦', label: 'Health',     desc: 'Body & vitality'            },
  { key: 'wealth',     glyph: '◇', label: 'Wealth',     desc: 'Abundance & security'       },
  { key: 'growth',     glyph: '❋', label: 'Growth',     desc: 'Learning & becoming'        },
  { key: 'creativity', glyph: '✿', label: 'Creativity', desc: 'Expression & art'           },
];

const MOOD_PALETTE: Record<Mood, { grad: string[]; accent: string }> = {
  calm:      { grad: ['#0D1B2A','#16293D'], accent: '#87BED4' },
  motivated: { grad: ['#1A0D2E','#2D1555'], accent: '#B490F5' },
  grateful:  { grad: ['#0C2218','#163D27'], accent: '#6EC990' },
  healing:   { grad: ['#1E150C','#332212'], accent: '#D4A055' },
  confident: { grad: ['#200808','#3D1010'], accent: '#E07070' },
  hopeful:   { grad: ['#141008','#231B0E'], accent: '#D4AC30' },
};

export default function FocusScreen() {
  const { setSelectedLifeArea, selectedMood, completeOnboarding } = useApp();
  const router = useRouter();
  const [selected, setSelected] = useState<LifeArea | null>(null);

  const headerFade  = useRef(new Animated.Value(0)).current;
  const headerSlide = useRef(new Animated.Value(-20)).current;
  const gridFade    = useRef(new Animated.Value(0)).current;
  const footerFade  = useRef(new Animated.Value(0)).current;
  const cardScales  = useRef(AREAS.map(() => new Animated.Value(1))).current;

  const mood   = (selectedMood || 'calm') as Mood;
  const pal    = MOOD_PALETTE[mood];
  const accent = pal.accent;

  useEffect(() => {
    Animated.sequence([
      Animated.parallel([
        Animated.timing(headerFade,  { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(headerSlide, { toValue: 0, tension: 60, friction: 14, useNativeDriver: true }),
      ]),
      Animated.timing(gridFade,  { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(footerFade, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
  }, []);

  async function handleSelect(area: LifeArea, idx: number) {
    await Haptics.selectionAsync();
    setSelected(area);
    Animated.sequence([
      Animated.spring(cardScales[idx], { toValue: 0.93, tension: 300, friction: 6, useNativeDriver: true }),
      Animated.spring(cardScales[idx], { toValue: 1.02, tension: 200, friction: 8, useNativeDriver: true }),
      Animated.spring(cardScales[idx], { toValue: 1,    tension: 150, friction: 10, useNativeDriver: true }),
    ]).start();
  }

  async function handleStart() {
    if (!selected) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await setSelectedLifeArea(selected);
    await completeOnboarding();
    router.replace('/(tabs)/home');
  }

  return (
    <LinearGradient colors={pal.grad as any} style={S.container}>
      <SafeAreaView style={S.safe}>

        {/* ── Header ── */}
        <Animated.View style={[S.header, {
          opacity: headerFade, transform: [{ translateY: headerSlide }],
        }]}>
          <View style={S.progressTrack}>
            <View style={[S.progressFill, { backgroundColor: accent }]} />
          </View>
          <Text style={S.stepDot}>2 of 2</Text>
          <Text style={S.title}>What are you{'\n'}focused on today?</Text>
          <Text style={S.subtitle}>
            Your affirmations will center{'\n'}here, just for this moment.
          </Text>
        </Animated.View>

        {/* ── Focus Grid ── */}
        <Animated.View style={[S.grid, { opacity: gridFade }]}>
          {AREAS.map((a, idx) => {
            const on = selected === a.key;
            return (
              <Animated.View
                key={a.key}
                style={{ width: CARD_W, transform: [{ scale: cardScales[idx] }] }}
              >
                <TouchableOpacity
                  style={[S.card, on && { borderColor: accent, borderWidth: 1.5 }]}
                  onPress={() => handleSelect(a.key, idx)}
                  activeOpacity={0.80}
                >
                  {on && (
                    <LinearGradient
                      colors={[accent + '22', accent + '08', 'transparent']}
                      style={StyleSheet.absoluteFillObject}
                      borderRadius={RADIUS.lg}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    />
                  )}
                  {on && (
                    <View style={[S.selBadge, { backgroundColor: accent }]}>
                      <Text style={S.selBadgeTxt}>✓</Text>
                    </View>
                  )}
                  <Text style={[S.areaGlyph, { color: on ? accent : 'rgba(255,255,255,0.22)' }]}>
                    {a.glyph}
                  </Text>
                  <Text style={[S.areaLabel, on && { color: accent }]}>{a.label}</Text>
                  <Text style={S.areaDesc}>{a.desc}</Text>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </Animated.View>

        {/* ── CTA ── */}
        <Animated.View style={[S.footer, { opacity: footerFade }]}>
          {selected ? (
            <TouchableOpacity onPress={handleStart} activeOpacity={0.86}>
              <LinearGradient
                colors={[accent, accent + 'CC']}
                style={S.ctaActive}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              >
                <Text style={S.ctaActiveTxt}>Start My Practice</Text>
                <Text style={S.ctaActiveArrow}>✦</Text>
              </LinearGradient>
            </TouchableOpacity>
          ) : (
            <View style={S.ctaInactive}>
              <Text style={S.ctaInactiveTxt}>Choose your focus</Text>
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
  progressFill: { height: '100%', width: '100%', borderRadius: 2 },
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
  card: {
    width: CARD_W,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderRadius: RADIUS.lg, padding: 20,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.10)',
    minHeight: 112, overflow: 'hidden', position: 'relative',
  },
  selBadge: {
    position: 'absolute', top: 10, right: 10,
    width: 22, height: 22, borderRadius: 11,
    alignItems: 'center', justifyContent: 'center',
  },
  selBadgeTxt: { fontSize: 11, color: '#1C0E04', fontFamily: FONTS.bodyBold },
  areaGlyph: { fontSize: 22, marginBottom: 10 },
  areaLabel: {
    fontSize: 17, color: '#FAF2E6', fontFamily: FONTS.bodyMed,
    marginBottom: 4, letterSpacing: 0.1,
  },
  areaDesc: {
    fontSize: 12, color: 'rgba(245,237,224,0.42)',
    fontFamily: FONTS.body, lineHeight: 17,
  },
  footer: { paddingHorizontal: 22, paddingBottom: 38, paddingTop: 16 },
  ctaActive: {
    borderRadius: RADIUS.full, paddingVertical: 19,
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'center', gap: 12, ...SHADOW.md,
  },
  ctaActiveTxt:   { fontSize: 17, color: '#1C0E04', fontFamily: FONTS.bodyBold, letterSpacing: 0.2 },
  ctaActiveArrow: { fontSize: 14, color: '#1C0E04', fontFamily: FONTS.bodyBold },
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
