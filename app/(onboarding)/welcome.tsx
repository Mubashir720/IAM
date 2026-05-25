import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Dimensions, Animated, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Sparkle, DecorCircle, OrnDivider } from '@/components/ui/Sparkle';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/lib/theme';

const { width, height } = Dimensions.get('window');

export default function WelcomeScreen() {
  const router = useRouter();

  const fadeIn    = useRef(new Animated.Value(0)).current;
  const slideUp   = useRef(new Animated.Value(60)).current;
  const cardScale = useRef(new Animated.Value(0.88)).current;
  const cardOpac  = useRef(new Animated.Value(0)).current;
  const tagFade   = useRef(new Animated.Value(0)).current;
  const shimmer   = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Staggered entrance
    Animated.sequence([
      Animated.parallel([
        Animated.spring(cardScale, { toValue: 1, tension: 45, friction: 12, useNativeDriver: true }),
        Animated.timing(cardOpac,  { toValue: 1, duration: 700, useNativeDriver: true }),
      ]),
      Animated.parallel([
        Animated.timing(fadeIn,  { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(slideUp, { toValue: 0, tension: 55, friction: 14, useNativeDriver: true }),
      ]),
      Animated.timing(tagFade, { toValue: 1, duration: 500, useNativeDriver: true }),
    ]).start();

    // Shimmer loop on CTA
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 2200, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 2200, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  async function handleStart() {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    router.push('/(onboarding)/mood');
  }

  const shimmerOpac = shimmer.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.25, 0] });

  return (
    <LinearGradient
      colors={['#1A0E06', '#2C1A0C', '#1A0E06']}
      style={S.container}
    >
      <StatusBar barStyle="light-content" />

      {/* Ambient sparkles — premium constellation effect */}
      <Sparkle x={28}         y={150}         size={16} color="rgba(255,210,140,0.70)" delay={0}    />
      <Sparkle x={width-44}   y={110}         size={12} color="rgba(255,210,140,0.55)" delay={500}  />
      <Sparkle x={75}         y={height*0.38} size={10} color="rgba(255,210,140,0.45)" delay={900}  />
      <Sparkle x={width-55}   y={height*0.44} size={14} color="rgba(255,210,140,0.60)" delay={300}  />
      <Sparkle x={width*0.18} y={height*0.68} size={11} color="rgba(255,210,140,0.50)" delay={700}  />
      <Sparkle x={width*0.82} y={height*0.66} size={13} color="rgba(255,210,140,0.55)" delay={200}  />
      <Sparkle x={width*0.5}  y={height*0.14} size={9}  color="rgba(255,210,140,0.40)" delay={1100} />
      <Sparkle x={width*0.35} y={height*0.26} size={8}  color="rgba(255,210,140,0.35)" delay={1400} />
      <Sparkle x={width*0.72} y={height*0.30} size={10} color="rgba(255,210,140,0.45)" delay={800}  />

      {/* Large ambient orbs */}
      <DecorCircle x={width*0.15} y={height*0.30} size={200} color="rgba(200,150,80,0.06)" delay={0}   />
      <DecorCircle x={width*0.85} y={height*0.55} size={180} color="rgba(180,130,60,0.05)" delay={600} />
      <DecorCircle x={width*0.50} y={height*0.80} size={280} color="rgba(160,110,40,0.04)" delay={300} />

      <SafeAreaView style={S.safe}>
        {/* ── Preview Card ── */}
        <Animated.View style={[S.cardWrap, {
          transform: [{ scale: cardScale }],
          opacity: cardOpac,
        }]}>
          {/* Outer glow ring */}
          <View style={S.glowRing} />
          <LinearGradient
            colors={['rgba(255,255,255,0.12)', 'rgba(255,255,255,0.05)']}
            style={S.previewCard}
          >
            {/* Inner border shimmer */}
            <LinearGradient
              colors={['rgba(255,210,140,0.25)','rgba(255,210,140,0.05)','rgba(255,210,140,0.20)']}
              style={S.cardBorderGrad}
              start={{ x:0, y:0 }} end={{ x:1, y:1 }}
            />

            {/* Elegant decorative mark */}
            <Text style={S.cardMark}>✦</Text>

            <Text style={S.quoteGlyph}>"</Text>
            <Text style={S.previewText}>
              I am worthy of{'\n'}all the love{'\n'}and abundance{'\n'}life has to offer.
            </Text>

            <View style={{ marginTop: 24 }}>
              <OrnDivider color="rgba(255,210,140,0.25)" />
            </View>

            <View style={S.previewTags}>
              <View style={S.previewTag}>
                <Text style={S.previewTagTxt}>Hopeful</Text>
              </View>
              <View style={S.previewTag}>
                <Text style={S.previewTagTxt}>Love</Text>
              </View>
            </View>

            {/* Mock action row */}
            <View style={S.mockActions}>
              <View style={S.mockBtn}>
                <Text style={S.mockBtnIcon}>↑</Text>
              </View>
              <View style={[S.mockBtn, { borderColor: 'rgba(212,104,122,0.60)', backgroundColor: 'rgba(212,104,122,0.15)' }]}>
                <Text style={[S.mockBtnIcon, { color: '#E8889A' }]}>♥</Text>
              </View>
              <View style={S.mockBtn}>
                <Text style={S.mockBtnIcon}>↻</Text>
              </View>
            </View>
          </LinearGradient>
        </Animated.View>

        {/* ── Bottom Content ── */}
        <Animated.View style={[S.bottom, {
          opacity: fadeIn,
          transform: [{ translateY: slideUp }],
        }]}>
          <Animated.Text style={[S.eyebrow, { opacity: tagFade }]}>
            DAILY AFFIRMATIONS
          </Animated.Text>

          <Text style={S.headline}>
            Start each day{'\n'}with intention.
          </Text>

          <Text style={S.subtext}>
            AI-personalized affirmations for your mood,{'\n'}your goals, and your life — every single day.
          </Text>

          {/* CTA Button */}
          <TouchableOpacity style={S.ctaWrap} onPress={handleStart} activeOpacity={0.88}>
            <LinearGradient
              colors={['#D4A055', '#C8954A', '#B8833A']}
              style={S.ctaBtn}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            >
              {/* Shimmer overlay */}
              <Animated.View style={[S.ctaShimmer, { opacity: shimmerOpac }]} />
              <Text style={S.ctaTxt}>Begin Your Practice</Text>
              <Text style={S.ctaArrow}>→</Text>
            </LinearGradient>
          </TouchableOpacity>

          <Text style={S.disclaimer}>Free · No account required · Privacy first</Text>
        </Animated.View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const S = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1, justifyContent: 'space-between', paddingBottom: 8 },

  cardWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingTop: 20,
  },
  glowRing: {
    position: 'absolute',
    width: width * 0.78, height: width * 0.78 * 1.42,
    borderRadius: RADIUS.xl + 8,
    borderWidth: 1, borderColor: 'rgba(212,160,85,0.15)',
    backgroundColor: 'rgba(212,160,85,0.03)',
  },
  previewCard: {
    width: width * 0.72,
    borderRadius: RADIUS.xl,
    padding: 28,
    overflow: 'hidden',
    ...SHADOW.lg,
  },
  cardBorderGrad: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    borderRadius: RADIUS.xl, borderWidth: 1,
    borderColor: 'transparent',
  },
  cardMark: {
    fontSize: 11, color: 'rgba(255,210,140,0.55)',
    fontFamily: FONTS.sansMedium, letterSpacing: 2,
    textAlign: 'center', marginBottom: 12,
  },
  quoteGlyph: {
    fontSize: 64, color: 'rgba(255,210,140,0.18)',
    fontFamily: FONTS.display, lineHeight: 52,
    marginBottom: -4, alignSelf: 'flex-start',
  },
  previewText: {
    fontSize: 23, color: '#F5EDE0',
    fontFamily: FONTS.displayItalic, lineHeight: 34,
    letterSpacing: 0.4, textAlign: 'center',
    marginBottom: 8,
  },
  previewTags: { flexDirection: 'row', gap: 8, justifyContent: 'center', marginTop: 12 },
  previewTag: {
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,210,140,0.12)',
    borderWidth: 0.5, borderColor: 'rgba(255,210,140,0.30)',
  },
  previewTagTxt: { fontSize: 11, color: 'rgba(255,210,140,0.75)', fontFamily: FONTS.bodyMed, letterSpacing: 0.8 },
  mockActions: {
    flexDirection: 'row', gap: 12, justifyContent: 'center', marginTop: 20,
  },
  mockBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center', justifyContent: 'center',
  },
  mockBtnIcon: { fontSize: 16, color: 'rgba(255,255,255,0.70)' },

  bottom: {
    paddingHorizontal: 28, paddingBottom: 36, alignItems: 'center', gap: 12,
  },
  eyebrow: {
    fontSize: 10, color: 'rgba(212,160,85,0.70)',
    fontFamily: FONTS.bodyMed, letterSpacing: 4,
  },
  headline: {
    fontSize: 38, color: '#FAF2E6',
    fontFamily: FONTS.display,
    textAlign: 'center', lineHeight: 46,
    marginBottom: 2,
  },
  subtext: {
    fontSize: 14, color: 'rgba(245,237,224,0.52)',
    fontFamily: FONTS.body, textAlign: 'center', lineHeight: 22,
    marginBottom: 6,
  },

  ctaWrap: { width: '100%', borderRadius: RADIUS.full, overflow: 'hidden', ...SHADOW.md },
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 18, gap: 10, position: 'relative', overflow: 'hidden',
  },
  ctaShimmer: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  ctaTxt: { fontSize: 17, color: '#1C0E04', fontFamily: FONTS.bodyBold, letterSpacing: 0.3 },
  ctaArrow: { fontSize: 18, color: '#1C0E04', fontFamily: FONTS.bodyBold },
  disclaimer: {
    fontSize: 11, color: 'rgba(245,237,224,0.28)',
    fontFamily: FONTS.body, letterSpacing: 0.3,
  },
});
