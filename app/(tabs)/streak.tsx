import React, { useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  Dimensions, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp, DailyRecord, Mood } from '@/contexts/AppContext';
import { OrnDivider } from '@/components/ui/Sparkle';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/lib/theme';

const { width } = Dimensions.get('window');

const ACCENTS: Record<Mood, string> = {
  calm:'#87BED4', motivated:'#B490F5', grateful:'#6EC990',
  healing:'#D4A055', confident:'#E07070', hopeful:'#D4AC30',
};

// ─── Heatmap ───────────────────────────────────────────────
function HeatMap({ history }: { history: DailyRecord[] }) {
  const days: { date: string; count: number; today: boolean; mood: Mood | null }[] = [];
  for (let i = 34; i >= 0; i--) {
    const d  = new Date(Date.now() - i * 86400000);
    const ds = d.toISOString().split('T')[0];
    const rec = history.find(r => r.date === ds);
    days.push({ date: ds, count: rec?.count ?? 0, today: i === 0, mood: rec?.mood ?? null });
  }

  function cellColor(count: number, mood: Mood | null): string {
    if (count === 0) return COLORS.surfaceDim;
    const base = mood ? ACCENTS[mood] : COLORS.accentGold;
    if (count <= 2) return base + '44';
    if (count <= 5) return base + '88';
    return base + 'CC';
  }

  const weeks: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const DAY_LABELS = ['S','M','T','W','T','F','S'];

  return (
    <View style={HM.wrap}>
      <View style={HM.labelRow}>
        {DAY_LABELS.map((l, i) => (
          <Text key={i} style={HM.lbl}>{l}</Text>
        ))}
      </View>
      {weeks.map((week, wi) => (
        <View key={wi} style={HM.weekRow}>
          {week.map((day, di) => (
            <View
              key={di}
              style={[
                HM.cell,
                { backgroundColor: cellColor(day.count, day.mood) },
                day.today && HM.today,
              ]}
            />
          ))}
        </View>
      ))}
      <View style={HM.legend}>
        <Text style={HM.legendTxt}>Less</Text>
        {[0, 2, 4, 7].map(v => (
          <View key={v} style={[HM.legendCell, { backgroundColor: cellColor(v, 'calm') }]} />
        ))}
        <Text style={HM.legendTxt}>More</Text>
      </View>
    </View>
  );
}
const HM = StyleSheet.create({
  wrap: { gap: 5 },
  labelRow: { flexDirection: 'row', gap: 5, marginBottom: 2 },
  lbl: { flex: 1, textAlign: 'center', fontSize: 10, color: COLORS.textTertiary, fontFamily: FONTS.body },
  weekRow: { flexDirection: 'row', gap: 5 },
  cell: { flex: 1, aspectRatio: 1, borderRadius: 5, borderWidth: 0.5, borderColor: COLORS.divider },
  today: { borderWidth: 1.5, borderColor: COLORS.accentGold },
  legend: { flexDirection:'row', alignItems:'center', gap:5, marginTop:10, justifyContent:'flex-end' },
  legendCell: { width:12, height:12, borderRadius:3 },
  legendTxt: { fontSize:10, color:COLORS.textTertiary, fontFamily:FONTS.body },
});

// ─── Stat card ─────────────────────────────────────────────
function StatCard({ glyph, value, label, delay = 0, accent }: {
  glyph: string; value: number | string; label: string; delay?: number; accent?: string;
}) {
  const scale = useRef(new Animated.Value(0.82)).current;
  const opac  = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.sequence([
      Animated.delay(delay),
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, tension: 60, friction: 10, useNativeDriver: true }),
        Animated.timing(opac,  { toValue: 1, duration: 420, useNativeDriver: true }),
      ]),
    ]).start();
  }, []);
  return (
    <Animated.View style={[S.statCard, { transform: [{ scale }], opacity: opac }]}>
      <Text style={S.statGlyph}>{glyph}</Text>
      <Text style={[S.statValue, accent ? { color: accent } : {}]}>{value}</Text>
      <Text style={S.statLabel}>{label}</Text>
    </Animated.View>
  );
}

// ─── Milestones ────────────────────────────────────────────
const MILESTONES = [
  { days: 3,   glyph: '✿', label: 'Sprouting',   desc: '3-day streak'   },
  { days: 7,   glyph: '❋', label: 'Week Strong',  desc: '7-day streak'   },
  { days: 14,  glyph: '◈', label: 'On Fire',      desc: '14-day streak'  },
  { days: 21,  glyph: '◇', label: 'Diamond Mind', desc: '21-day streak'  },
  { days: 30,  glyph: '♡', label: 'Devoted',      desc: '30-day streak'  },
  { days: 100, glyph: '✦', label: 'Transcendent', desc: '100-day streak' },
];

export default function StreakTab() {
  const { streak, longestStreak, totalRead, dailyHistory } = useApp();

  const activeDays  = dailyHistory.length;
  const todayKey    = new Date().toISOString().split('T')[0];
  const todayCount  = dailyHistory.find(r => r.date === todayKey)?.count ?? 0;
  const earnedMs    = MILESTONES.filter(m => longestStreak >= m.days);
  const nextMs      = MILESTONES.find(m => streak < m.days);
  const progress    = nextMs ? Math.min((streak / nextMs.days) * 100, 100) : 100;

  const heroScale = useRef(new Animated.Value(0.88)).current;
  const heroOpac  = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.parallel([
      Animated.spring(heroScale, { toValue: 1, tension: 45, friction: 12, useNativeDriver: true }),
      Animated.timing(heroOpac,  { toValue: 1, duration: 700, useNativeDriver: true }),
    ]).start();
  }, []);

  return (
    <LinearGradient colors={[COLORS.bg, COLORS.bgDeep, '#EAE3D8']} style={S.container}>
      <SafeAreaView style={S.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.scroll}>

          {/* Header */}
          <View style={S.header}>
            <Text style={S.eyebrow}>YOUR JOURNEY</Text>
            <Text style={S.title}>Progress</Text>
          </View>

          {/* Hero streak */}
          <Animated.View style={{ transform: [{ scale: heroScale }], opacity: heroOpac, marginBottom: 22 }}>
            <LinearGradient
              colors={['#2A1A0E', '#402412', '#2A1A0E']}
              style={S.heroCard}
            >
              {/* Shimmer top */}
              <LinearGradient
                colors={['rgba(212,160,85,0.14)', 'transparent']}
                style={StyleSheet.absoluteFillObject}
                borderRadius={RADIUS.xl}
              />
              <Text style={S.heroGlyph}>🔥</Text>
              <Text style={S.heroNumber}>{streak}</Text>
              <Text style={S.heroLabel}>DAY STREAK</Text>

              {nextMs && (
                <View style={S.heroProgress}>
                  <View style={S.progressTrack}>
                    <LinearGradient
                      colors={[COLORS.accentGold, COLORS.accentGold + 'CC']}
                      style={[S.progressFill, { width: `${progress}%` as any }]}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    />
                  </View>
                  <Text style={S.heroProgressLbl}>
                    {nextMs.days - streak} day{nextMs.days - streak !== 1 ? 's' : ''} to {nextMs.label} {nextMs.glyph}
                  </Text>
                </View>
              )}

              {/* Ornamental bottom */}
              <View style={{ marginTop: 18 }}>
                <OrnDivider color="rgba(212,160,85,0.22)" />
              </View>
              <Text style={S.heroSub}>
                {longestStreak > 0 ? `Personal best: ${longestStreak} days` : 'Start your streak today'}
              </Text>
            </LinearGradient>
          </Animated.View>

          {/* Stats grid */}
          <View style={S.statsGrid}>
            <StatCard glyph="◆" value={longestStreak} label="Best streak"   delay={100} accent={COLORS.accentGold} />
            <StatCard glyph="✦" value={totalRead}     label="Total read"    delay={200} />
            <StatCard glyph="◈" value={activeDays}    label="Active days"   delay={300} />
            <StatCard glyph="☀" value={todayCount}    label="Today"         delay={400} accent={COLORS.accentGold} />
          </View>

          {/* Heatmap */}
          <View style={S.section}>
            <Text style={S.sectionEyebrow}>ACTIVITY · LAST 35 DAYS</Text>
            <View style={S.sectionCard}>
              <HeatMap history={dailyHistory} />
              <Text style={S.heatmapNote}>
                Active on {activeDays} day{activeDays !== 1 ? 's' : ''} this cycle
              </Text>
            </View>
          </View>

          {/* Milestones */}
          <View style={S.section}>
            <Text style={S.sectionEyebrow}>MILESTONES</Text>
            <View style={S.milestonesWrap}>
              {MILESTONES.map((m, i) => {
                const earned = longestStreak >= m.days;
                return (
                  <View key={i} style={[S.milestone, !earned && S.milestoneLocked]}>
                    <View style={[S.milestoneOrb, earned && S.milestoneOrbEarned]}>
                      <Text style={S.milestoneGlyph}>{earned ? m.glyph : '○'}</Text>
                    </View>
                    <View style={S.milestoneText}>
                      <Text style={[S.milestoneName, !earned && { color: COLORS.textTertiary }]}>
                        {m.label}
                      </Text>
                      <Text style={S.milestoneDesc}>{m.desc}</Text>
                    </View>
                    {earned && (
                      <View style={S.earnedBadge}>
                        <Text style={S.earnedBadgeTxt}>✓</Text>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          </View>

          {/* Motivational quote */}
          {streak >= 3 && (
            <View style={S.quoteCard}>
              <Text style={[S.quoteGlyph, { color: COLORS.accentGold + '40' }]}>"</Text>
              <Text style={S.quoteText}>
                {streak >= 30
                  ? 'You have built something extraordinary. This is who you are now.'
                  : streak >= 14
                  ? 'Two weeks of showing up. That is not luck — that is character.'
                  : streak >= 7
                  ? 'One week done. You are building a habit that will change your life.'
                  : 'Three days strong. Every master was once a beginner who refused to quit.'}
              </Text>
            </View>
          )}

          <View style={{ height: 44 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const S = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 22 },

  header: { paddingTop: 16, paddingBottom: 14 },
  eyebrow: {
    fontSize: 10, color: COLORS.textTertiary,
    fontFamily: FONTS.bodyMed, letterSpacing: 3.5, marginBottom: 6,
  },
  title: { fontSize: 40, color: COLORS.textPrimary, fontFamily: FONTS.display },

  heroCard: {
    borderRadius: RADIUS.xl, padding: 32, alignItems: 'center', gap: 6,
    borderWidth: 0.5, borderColor: 'rgba(212,160,85,0.20)',
    overflow: 'hidden', ...SHADOW.md,
  },
  heroGlyph:  { fontSize: 44, marginBottom: 6 },
  heroNumber: {
    fontSize: 80, color: '#FAF2E6', fontFamily: FONTS.display,
    lineHeight: 84, letterSpacing: -2,
  },
  heroLabel: {
    fontSize: 11, color: 'rgba(245,237,224,0.55)',
    fontFamily: FONTS.bodyMed, letterSpacing: 4,
  },
  heroProgress: { width: '100%', marginTop: 18, gap: 8 },
  progressTrack: {
    height: 3, backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 2, overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 2 },
  heroProgressLbl: {
    fontSize: 12, color: 'rgba(245,237,224,0.48)',
    fontFamily: FONTS.body, textAlign: 'center',
  },
  heroSub: {
    fontSize: 12, color: 'rgba(245,237,224,0.38)',
    fontFamily: FONTS.body, marginTop: 10, letterSpacing: 0.3,
  },

  statsGrid: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 24,
  },
  statCard: {
    width: (width - 54) / 2,
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: 20, borderWidth: 0.5, borderColor: COLORS.border,
    alignItems: 'center', gap: 4, ...SHADOW.xs,
  },
  statGlyph: { fontSize: 20, color: COLORS.textTertiary, marginBottom: 4 },
  statValue: { fontSize: 34, color: COLORS.textPrimary, fontFamily: FONTS.display },
  statLabel: { fontSize: 12, color: COLORS.textTertiary, fontFamily: FONTS.body, textAlign: 'center' },

  section: { marginBottom: 24 },
  sectionEyebrow: {
    fontSize: 10, color: COLORS.textTertiary,
    fontFamily: FONTS.bodyMed, letterSpacing: 3, marginBottom: 12,
  },
  sectionCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: 20, borderWidth: 0.5, borderColor: COLORS.border, ...SHADOW.xs,
  },
  heatmapNote: {
    fontSize: 12, color: COLORS.textTertiary, fontFamily: FONTS.body,
    marginTop: 14, textAlign: 'center',
  },

  milestonesWrap: { gap: 10 },
  milestone: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: 16, borderWidth: 0.5, borderColor: COLORS.border, ...SHADOW.xs,
  },
  milestoneLocked: { opacity: 0.42 },
  milestoneOrb: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.surfaceDim, borderWidth: 0.5, borderColor: COLORS.border,
    alignItems: 'center', justifyContent: 'center',
  },
  milestoneOrbEarned: {
    backgroundColor: COLORS.accentGold + '20',
    borderColor: COLORS.accentGold + '40',
  },
  milestoneGlyph: { fontSize: 20, color: COLORS.accentGold },
  milestoneText: { flex: 1 },
  milestoneName: {
    fontSize: 16, color: COLORS.textPrimary,
    fontFamily: FONTS.bodyMed, marginBottom: 3,
  },
  milestoneDesc: { fontSize: 12, color: COLORS.textTertiary, fontFamily: FONTS.body },
  earnedBadge: {
    width: 26, height: 26, borderRadius: 13,
    backgroundColor: COLORS.success + '20',
    borderWidth: 0.5, borderColor: COLORS.success + '40',
    alignItems: 'center', justifyContent: 'center',
  },
  earnedBadgeTxt: { fontSize: 12, color: COLORS.success, fontFamily: FONTS.bodyBold },

  quoteCard: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    padding: 22, marginBottom: 8,
    borderWidth: 0.5, borderColor: COLORS.border,
    borderLeftWidth: 2.5, borderLeftColor: COLORS.accentGold,
    ...SHADOW.xs,
  },
  quoteGlyph: {
    fontSize: 56, lineHeight: 44, fontFamily: FONTS.display,
    marginBottom: -6, alignSelf: 'flex-start',
  },
  quoteText: {
    fontSize: 15, color: COLORS.textSecondary,
    fontFamily: FONTS.displayItalic, lineHeight: 24,
  },
});
