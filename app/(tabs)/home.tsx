import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Dimensions,
  Animated, PanResponder, Share, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useApp, Mood, LifeArea } from '@/contexts/AppContext';
import { useAffirmation } from '@/hooks/useAffirmation';
import { Sparkle, DecorCircle, OrnDivider } from '@/components/ui/Sparkle';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/lib/theme';

const { width, height } = Dimensions.get('window');
const CARD_W = width - 40;
const CARD_H = height * 0.55;
const SWIPE_THRESH = width * 0.26;

const PALETTES: Record<Mood, { bg: string[]; accent: string; text: string; glow: string; name: string }> = {
  calm:      { bg:['#0D1B2A','#16293D','#0A1520'], accent:'#87BED4', text:'rgba(195,225,245,0.95)', glow:'rgba(135,190,212,0.22)', name:'Serene Blue'   },
  motivated: { bg:['#1A0D2E','#2D1555','#130920'], accent:'#B490F5', text:'rgba(220,195,255,0.95)', glow:'rgba(180,144,245,0.22)', name:'Royal Violet'  },
  grateful:  { bg:['#0C2218','#163D27','#091A12'], accent:'#6EC990', text:'rgba(175,235,200,0.95)', glow:'rgba(110,201,144,0.22)', name:'Jade Forest'   },
  healing:   { bg:['#1E150C','#332212','#160E07'], accent:'#D4A055', text:'rgba(240,215,170,0.95)', glow:'rgba(212,160,85,0.22)',  name:'Warm Amber'    },
  confident: { bg:['#200808','#3D1010','#160505'], accent:'#E07070', text:'rgba(255,200,200,0.95)', glow:'rgba(224,112,112,0.22)', name:'Crimson Fire'  },
  hopeful:   { bg:['#141008','#231B0E','#0E0C06'], accent:'#D4AC30', text:'rgba(248,235,170,0.95)', glow:'rgba(212,172,48,0.22)',  name:'Golden Dawn'   },
};

const MOOD_GLYPHS: Record<Mood, string> = {
  calm:'☽', motivated:'✦', grateful:'❋', healing:'✿', confident:'▲', hopeful:'☀',
};
const AREA_LABELS: Record<LifeArea, string> = {
  love:'Love', career:'Career', health:'Health', wealth:'Wealth', growth:'Growth', creativity:'Creativity',
};

export default function HomeScreen() {
  const { selectedMood, selectedLifeArea, addFavorite, removeFavorite, isFavorite, streak, recordRead } = useApp();
  const { result: aff, loading, generate } = useAffirmation();
  const router = useRouter();

  const mood   = selectedMood;
  const area   = selectedLifeArea;
  const pal    = PALETTES[mood];
  const faved  = aff ? isFavorite(aff.id) : false;

  const [shownTexts, setShownTexts] = useState<string[]>([]);
  const [savedPing, setSavedPing]   = useState(false);
  const [cardKey, setCardKey]       = useState(0);
  const isAnimating = useRef(false);

  // Animated values
  const pos         = useRef(new Animated.ValueXY()).current;
  const cardOpac    = useRef(new Animated.Value(0)).current;
  const cardScale   = useRef(new Animated.Value(0.88)).current;
  const textOpac    = useRef(new Animated.Value(0)).current;
  const glowPulse   = useRef(new Animated.Value(0.15)).current;
  const heartScale  = useRef(new Animated.Value(1)).current;
  const hintOpac    = useRef(new Animated.Value(0)).current;
  const pingOpac    = useRef(new Animated.Value(0)).current;
  const streakBump  = useRef(new Animated.Value(1)).current;
  const headerOpac  = useRef(new Animated.Value(0)).current;

  // Glow pulse
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowPulse, { toValue: 0.32, duration: 3500, useNativeDriver: true }),
        Animated.timing(glowPulse, { toValue: 0.12, duration: 3500, useNativeDriver: true }),
      ])
    ).start();
    Animated.timing(headerOpac, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, []);

  // Streak badge
  useEffect(() => {
    if (streak > 0) {
      setTimeout(() => {
        Animated.sequence([
          Animated.spring(streakBump, { toValue: 1.25, tension: 300, friction: 5, useNativeDriver: true }),
          Animated.spring(streakBump, { toValue: 1,    tension: 200, friction: 8, useNativeDriver: true }),
        ]).start();
      }, 900);
    }
  }, [streak]);

  useEffect(() => { generate(mood, area, []); }, []);

  useEffect(() => {
    if (!loading && aff) {
      recordRead(mood);
      setShownTexts(p => [...p.slice(-8), aff.text]);

      // Ensure animated values start from clean state before entrance
      cardOpac.setValue(0);
      cardScale.setValue(0.88);
      textOpac.setValue(0);
      hintOpac.setValue(0);
      pos.setValue({ x: 0, y: 0 });

      Animated.sequence([
        Animated.delay(60),
        Animated.parallel([
          Animated.spring(cardScale, { toValue: 1, tension: 46, friction: 10, useNativeDriver: true }),
          Animated.timing(cardOpac,  { toValue: 1, duration: 400, useNativeDriver: true }),
        ]),
        Animated.timing(textOpac, { toValue: 1, duration: 550, useNativeDriver: true }),
      ]).start(() => {
        isAnimating.current = false;
      });
      setTimeout(() => {
        Animated.timing(hintOpac, { toValue: 0.7, duration: 800, useNativeDriver: true }).start();
      }, 2200);
    }
  }, [loading, aff]);

  const nextCard = useCallback(() => {
    if (isAnimating.current) return;
    isAnimating.current = true;

    // Immediately hide text to prevent old text flash
    textOpac.setValue(0);
    hintOpac.setValue(0);

    Animated.parallel([
      Animated.timing(cardOpac,  { toValue: 0, duration: 150, useNativeDriver: true }),
      Animated.timing(cardScale, { toValue: 0.88, duration: 150, useNativeDriver: true }),
    ]).start(() => {
      setCardKey(k => k + 1);
      generate(mood, area, shownTexts);
    });
  }, [mood, area, shownTexts, generate]);

  // Keep a ref to nextCard so PanResponder always uses latest closure
  const nextCardRef = useRef(nextCard);
  useEffect(() => { nextCardRef.current = nextCard; }, [nextCard]);

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > Math.abs(g.dy) && Math.abs(g.dx) > 8,
    onPanResponderMove: (_, g) => { pos.setValue({ x: g.dx, y: g.dy * 0.08 }); },
    onPanResponderRelease: async (_, g) => {
      if (Math.abs(g.dx) > SWIPE_THRESH || Math.abs(g.vx) > 0.95) {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
        // Immediately hide text so old content can't flash
        textOpac.setValue(0);
        hintOpac.setValue(0);
        Animated.timing(pos, {
          toValue: { x: g.dx > 0 ? width * 1.6 : -width * 1.6, y: 0 },
          duration: 210, useNativeDriver: true,
        }).start(() => { nextCardRef.current(); });
      } else {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        Animated.spring(pos, { toValue: { x:0, y:0 }, tension: 90, friction: 10, useNativeDriver: true }).start();
      }
    },
  })).current;

  const rotate   = pos.x.interpolate({ inputRange: [-width/2, 0, width/2], outputRange: ['-6deg','0deg','6deg'] });
  const nextHint = pos.x.interpolate({ inputRange: [-70, 0, 70], outputRange: [0.9, 0, 0.9], extrapolate: 'clamp' });

  async function handleFavorite() {
    if (!aff) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.spring(heartScale, { toValue: 1.45, tension: 300, friction: 4, useNativeDriver: true }),
      Animated.spring(heartScale, { toValue: 1,    tension: 200, friction: 8, useNativeDriver: true }),
    ]).start();
    if (isFavorite(aff.id)) {
      removeFavorite(aff.id);
    } else {
      await addFavorite({ id: aff.id, text: aff.text, mood, lifeArea: area });
      setSavedPing(true);
      Animated.sequence([
        Animated.timing(pingOpac, { toValue: 1, duration: 280, useNativeDriver: true }),
        Animated.delay(1600),
        Animated.timing(pingOpac, { toValue: 0, duration: 400, useNativeDriver: true }),
      ]).start(() => setSavedPing(false));
    }
  }

  async function handleShare() {
    if (!aff) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try { await Share.share({ message: `"${aff.text}"\n\n— I Am · Daily Affirmations` }); } catch {}
  }

  function handleNewCard() {
    if (isAnimating.current) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    // Immediately hide text so old content can't flash
    textOpac.setValue(0);
    hintOpac.setValue(0);
    isAnimating.current = true;
    Animated.timing(pos, { toValue: { x: -width * 1.6, y: 0 }, duration: 190, useNativeDriver: true })
      .start(() => {
        // Don't call nextCard's fade-out; go straight to generating.
        // The enter animation in the useEffect will reset pos and animate in.
        cardOpac.setValue(0);
        cardScale.setValue(0.88);
        setCardKey(k => k + 1);
        generate(mood, area, shownTexts);
      });
  }

  const today = new Date().toLocaleDateString('en', { weekday: 'long', month: 'long', day: 'numeric' });
  const sparkCol = pal.accent + '55';

  return (
    <LinearGradient colors={pal.bg as any} style={S.container}>
      <StatusBar barStyle="light-content" />

      {/* Ambient sparkles */}
      <Sparkle x={18}         y={160}         size={11} color={sparkCol} delay={0}    />
      <Sparkle x={width-26}   y={125}         size={8}  color={sparkCol} delay={700}  />
      <Sparkle x={width*0.12} y={height*0.46} size={7}  color={sparkCol} delay={1300} />
      <Sparkle x={width-18}   y={height*0.55} size={10} color={sparkCol} delay={500}  />
      <Sparkle x={width*0.50} y={height*0.13} size={7}  color={sparkCol} delay={1000} />

      {/* Atmospheric orbs */}
      <DecorCircle x={width*0.10} y={height*0.35} size={100} color={pal.accent + '10'} delay={0}   />
      <DecorCircle x={width*0.90} y={height*0.68} size={140} color={pal.accent + '08'} delay={800} />

      {/* Card ambient glow */}
      <Animated.View style={[S.ambientGlow, {
        backgroundColor: pal.accent,
        opacity: glowPulse,
      }]} />

      <SafeAreaView style={S.safe}>
        {/* ── Header ── */}
        <Animated.View style={[S.header, { opacity: headerOpac }]}>
          <View style={S.headerLeft}>
            <Text style={S.dateStr}>{today}</Text>
            <View style={S.moodRow}>
              <Text style={[S.moodGlyph, { color: pal.accent }]}>{MOOD_GLYPHS[mood]}</Text>
              <Text style={[S.moodName, { color: pal.accent }]}>
                {mood.charAt(0).toUpperCase() + mood.slice(1)}
              </Text>
              <View style={S.dotSep} />
              <Text style={S.areaName}>{AREA_LABELS[area]}</Text>
            </View>
          </View>

          <View style={S.headerRight}>
            {streak >= 1 && (
              <Animated.View style={[S.streakBadge, { transform: [{ scale: streakBump }] }]}>
                <Text style={S.streakFire}>🔥</Text>
                <Text style={S.streakNum}>{streak}</Text>
              </Animated.View>
            )}
            <TouchableOpacity
              style={S.settingsBtn}
              onPress={() => router.push('/(onboarding)/mood')}
              hitSlop={{ top:12, bottom:12, left:12, right:12 }}
            >
              <Text style={[S.settingsBtnTxt, { color: pal.accent }]}>↺</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* ── Card Zone ── */}
        <View style={S.cardZone}>
          {/* Depth shadow card */}
          <View style={[S.cardShadowBehind, {
            borderColor: pal.accent + '20',
            backgroundColor: pal.accent + '06',
          }]} />

          {/* Swipe hint overlay */}
          <Animated.View style={[S.swipeHintOverlay, { opacity: nextHint }]}>
            <Text style={[S.swipeHintOverlayTxt, { color: pal.accent }]}>
              next affirmation
            </Text>
          </Animated.View>

          {/* Main swipeable card */}
          <Animated.View
            key={cardKey}
            style={[S.card, {
              opacity: cardOpac,
              transform: [
                { translateX: pos.x },
                { translateY: pos.y },
                { rotate },
                { scale: cardScale },
              ],
              borderColor: pal.accent + '22',
            }]}
            {...pan.panHandlers}
          >
            {/* Top glass shimmer */}
            <LinearGradient
              colors={['rgba(255,255,255,0.11)', 'rgba(255,255,255,0.03)', 'transparent']}
              style={S.cardTopShimmer}
              start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }}
            />

            {/* Bottom edge glow line */}
            <LinearGradient
              colors={['transparent', pal.accent + '18']}
              style={S.cardBottomGlow}
              start={{ x: 0, y: 0 }} end={{ x: 0, y: 1 }}
            />

            {loading ? (
              <View style={S.loadingWrap}>
                <View style={[S.loadingOrb, { backgroundColor: pal.accent }]} />
                <Text style={[S.loadingTxt, { color: pal.accent + 'AA' }]}>
                  Crafting your affirmation…
                </Text>
              </View>
            ) : (
              <Animated.View style={[S.cardContent, { opacity: textOpac }]}>
                {/* Ornamental top mark */}
                <View style={S.cardTopMark}>
                  <View style={[S.markLine, { backgroundColor: pal.accent + '35' }]} />
                  <Text style={[S.markGlyph, { color: pal.accent + '60' }]}>✦</Text>
                  <View style={[S.markLine, { backgroundColor: pal.accent + '35' }]} />
                </View>

                {/* Large decorative quote */}
                <Text style={[S.bigQuote, { color: pal.accent + '18' }]}>"</Text>

                {/* Main affirmation */}
                <Text style={[S.affText, { color: pal.text }]}>
                  {aff?.text}
                </Text>

                {/* Bottom ornament */}
                <View style={{ marginTop: 24 }}>
                  <OrnDivider color={pal.accent + '30'} />
                </View>

                {/* Tags */}
                <View style={S.tagRow}>
                  <View style={[S.tag, {
                    backgroundColor: pal.accent + '18',
                    borderColor: pal.accent + '38',
                  }]}>
                    <Text style={[S.tagTxt, { color: pal.accent }]}>
                      {MOOD_GLYPHS[mood]}  {mood}
                    </Text>
                  </View>
                  <View style={S.tagLight}>
                    <Text style={S.tagLightTxt}>{AREA_LABELS[area]}</Text>
                  </View>
                  {aff?.isAI && (
                    <View style={S.tagLight}>
                      <Text style={S.tagLightTxt}>✦ AI</Text>
                    </View>
                  )}
                </View>
              </Animated.View>
            )}

            {/* Swipe hint */}
            {!loading && (
              <Animated.View style={[S.swipeHint, { opacity: hintOpac }]}>
                <Text style={S.swipeHintTxt}>← swipe for next affirmation →</Text>
              </Animated.View>
            )}
          </Animated.View>
        </View>

        {/* Saved toast */}
        <Animated.View style={[S.savedToast, { opacity: pingOpac }]}>
          <LinearGradient
            colors={['rgba(212,104,122,0.18)', 'rgba(212,104,122,0.10)']}
            style={S.savedToastInner}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          >
            <Text style={S.savedToastTxt}>♥  Saved to your collection</Text>
          </LinearGradient>
        </Animated.View>

        {/* ── Actions ── */}
        <View style={S.actions}>
          {/* Share */}
          <TouchableOpacity style={S.sideBtn} onPress={handleShare} activeOpacity={0.75}>
            <View style={S.sideBtnInner}>
              <Text style={S.sideBtnIcon}>↑</Text>
            </View>
            <Text style={S.sideBtnLbl}>Share</Text>
          </TouchableOpacity>

          {/* Heart — center prominence */}
          <TouchableOpacity onPress={handleFavorite} activeOpacity={0.80}>
            <Animated.View style={[
              S.heartBtn,
              faved && {
                backgroundColor: 'rgba(212,104,122,0.18)',
                borderColor: 'rgba(212,104,122,0.55)',
              },
              { transform: [{ scale: heartScale }] },
            ]}>
              <Text style={[S.heartIcon, faved && { color: '#E8889A' }]}>
                {faved ? '♥' : '♡'}
              </Text>
            </Animated.View>
          </TouchableOpacity>

          {/* New card */}
          <TouchableOpacity style={S.sideBtn} onPress={handleNewCard} disabled={loading} activeOpacity={0.75}>
            <View style={S.sideBtnInner}>
              <Text style={S.sideBtnIcon}>↻</Text>
            </View>
            <Text style={S.sideBtnLbl}>New</Text>
          </TouchableOpacity>
        </View>

        {/* Change mood link */}
        <TouchableOpacity
          style={S.changeMoodRow}
          onPress={() => router.push('/(onboarding)/mood')}
          activeOpacity={0.60}
        >
          <Text style={S.changeMoodTxt}>
            {MOOD_GLYPHS[mood]}  Change mood or focus
          </Text>
          <Text style={S.changeMoodArrow}>→</Text>
        </TouchableOpacity>
      </SafeAreaView>
    </LinearGradient>
  );
}

const S = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },

  ambientGlow: {
    position: 'absolute',
    top: height * 0.14, left: width * 0.06, right: width * 0.06,
    height: height * 0.44, borderRadius: height * 0.26,
  },

  /* Header */
  header: {
    flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between',
    paddingHorizontal: 22, paddingTop: 10, paddingBottom: 6,
  },
  headerLeft: { flex: 1 },
  dateStr: {
    fontSize: 11, color: 'rgba(245,237,224,0.35)',
    fontFamily: FONTS.body, marginBottom: 6, letterSpacing: 0.3,
  },
  moodRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  moodGlyph: { fontSize: 13 },
  moodName:  { fontSize: 14, fontFamily: FONTS.bodyMed, letterSpacing: 0.2 },
  dotSep: {
    width: 3, height: 3, borderRadius: 1.5,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  areaName: {
    fontSize: 14, color: 'rgba(245,237,224,0.42)',
    fontFamily: FONTS.body,
  },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  streakBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: 'rgba(251,191,36,0.13)',
    borderRadius: RADIUS.full, paddingHorizontal: 11, paddingVertical: 5,
    borderWidth: 0.5, borderColor: 'rgba(251,191,36,0.30)',
  },
  streakFire: { fontSize: 12 },
  streakNum:  { fontSize: 13, color: '#F5C842', fontFamily: FONTS.bodyMed },
  settingsBtn: {
    width: 36, height: 36, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center', justifyContent: 'center',
  },
  settingsBtnTxt: { fontSize: 18 },

  /* Card zone */
  cardZone: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 20,
  },
  cardShadowBehind: {
    position: 'absolute',
    width: CARD_W, height: CARD_H - 14,
    borderRadius: RADIUS.xl, borderWidth: 1,
    transform: [{ scale: 0.96 }, { translateY: 8 }],
  },
  swipeHintOverlay: {
    position: 'absolute', bottom: '7%', zIndex: 5,
  },
  swipeHintOverlayTxt: {
    fontSize: 10, fontFamily: FONTS.body, letterSpacing: 2, textTransform: 'uppercase',
  },

  card: {
    width: CARD_W, height: CARD_H,
    borderRadius: RADIUS.xl,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1, overflow: 'hidden',
    ...SHADOW.lg,
  },
  cardTopShimmer: { position: 'absolute', top: 0, left: 0, right: 0, height: '55%' },
  cardBottomGlow: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 100 },

  loadingWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 },
  loadingOrb:  { width: 10, height: 10, borderRadius: 5, opacity: 0.7 },
  loadingTxt:  { fontSize: 14, fontFamily: FONTS.body, letterSpacing: 0.4, textAlign: 'center' },

  cardContent: { flex: 1, padding: 30, justifyContent: 'center' },
  cardTopMark: {
    flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 14,
  },
  markLine: { flex: 1, height: 0.5 },
  markGlyph: { fontSize: 10 },
  bigQuote: {
    fontSize: 100, lineHeight: 78, fontFamily: FONTS.display,
    marginBottom: -10, alignSelf: 'flex-start',
  },
  affText: {
    fontSize: 26, lineHeight: 40,
    fontFamily: FONTS.displayItalic, letterSpacing: 0.4,
  },
  tagRow: { flexDirection: 'row', gap: 8, marginTop: 18, flexWrap: 'wrap' },
  tag: {
    paddingHorizontal: 12, paddingVertical: 5,
    borderRadius: RADIUS.full, borderWidth: 0.5,
  },
  tagTxt: { fontSize: 11, fontFamily: FONTS.bodyMed, letterSpacing: 0.5 },
  tagLight: {
    paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  tagLightTxt: {
    fontSize: 11, color: 'rgba(245,237,224,0.42)',
    fontFamily: FONTS.body, letterSpacing: 0.4,
  },
  swipeHint: { paddingBottom: 16, alignItems: 'center' },
  swipeHintTxt: {
    fontSize: 10, color: 'rgba(255,255,255,0.18)',
    fontFamily: FONTS.body, letterSpacing: 1.5,
  },

  /* Toast */
  savedToast: { alignItems: 'center', paddingBottom: 4 },
  savedToastInner: {
    paddingHorizontal: 18, paddingVertical: 8, borderRadius: RADIUS.full,
    borderWidth: 0.5, borderColor: 'rgba(212,104,122,0.30)',
  },
  savedToastTxt: {
    fontSize: 13, color: '#E8A0AE', fontFamily: FONTS.bodyMed, letterSpacing: 0.3,
  },

  /* Actions */
  actions: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 52, paddingVertical: 14, gap: 22,
  },
  sideBtn: { flex: 1, alignItems: 'center', gap: 6 },
  sideBtnInner: {
    width: 54, height: 54, borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: 'rgba(255,255,255,0.14)',
  },
  sideBtnIcon: { fontSize: 22, color: 'rgba(245,237,224,0.72)' },
  sideBtnLbl:  {
    fontSize: 10, color: 'rgba(245,237,224,0.32)',
    fontFamily: FONTS.body, letterSpacing: 1, textTransform: 'uppercase',
  },

  heartBtn: {
    width: 74, height: 74, borderRadius: 37,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.16)',
  },
  heartIcon: { fontSize: 30, color: 'rgba(255,255,255,0.85)' },

  changeMoodRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingBottom: 18,
  },
  changeMoodTxt: {
    fontSize: 12, color: 'rgba(245,237,224,0.26)',
    fontFamily: FONTS.body, letterSpacing: 0.3,
  },
  changeMoodArrow: { fontSize: 12, color: 'rgba(245,237,224,0.22)' },
});
