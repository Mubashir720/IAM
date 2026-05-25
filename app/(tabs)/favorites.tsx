import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  FlatList, Dimensions, Share,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useApp, Mood, LifeArea } from '@/contexts/AppContext';
import { OrnDivider } from '@/components/ui/Sparkle';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/lib/theme';

const { width } = Dimensions.get('window');

const ACCENTS: Record<Mood, string> = {
  calm:'#87BED4', motivated:'#B490F5', grateful:'#6EC990',
  healing:'#D4A055', confident:'#E07070', hopeful:'#D4AC30',
};
const GLYPHS: Record<Mood, string> = {
  calm:'☽', motivated:'✦', grateful:'❋', healing:'✿', confident:'▲', hopeful:'☀',
};
const AREA_GLYPHS: Record<LifeArea, string> = {
  love:'♡', career:'◈', health:'✦', wealth:'◇', growth:'❋', creativity:'✿',
};

export default function FavoritesTab() {
  const { favorites, removeFavorite } = useApp();
  const [filter, setFilter] = useState<'all' | Mood>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const sorted   = [...favorites].sort((a, b) => b.savedAt - a.savedAt);
  const filtered = filter === 'all' ? sorted : sorted.filter(f => f.mood === filter);
  const moods    = Array.from(new Set(favorites.map(f => f.mood))) as Mood[];

  async function doShare(text: string) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try { await Share.share({ message: `"${text}"\n\n— I Am · Daily Affirmations` }); } catch {}
  }

  async function doRemove(id: string) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (confirmId === id) { removeFavorite(id); setConfirmId(null); }
    else { setConfirmId(id); setTimeout(() => setConfirmId(null), 2500); }
  }

  return (
    <LinearGradient colors={[COLORS.bg, COLORS.bgDeep, '#EAE3D8']} style={S.container}>
      <SafeAreaView style={S.safe}>

        {/* ── Header ── */}
        <View style={S.header}>
          <Text style={S.eyebrow}>YOUR COLLECTION</Text>
          <Text style={S.title}>Saved</Text>
          <View style={S.countRow}>
            <View style={S.countPill}>
              <Text style={S.countPillTxt}>
                {favorites.length} affirmation{favorites.length !== 1 ? 's' : ''}
              </Text>
            </View>
          </View>
        </View>

        {/* ── Filter chips ── */}
        {moods.length > 1 && (
          <View style={S.filterRow}>
            <TouchableOpacity
              style={[S.chip, filter === 'all' && S.chipActive]}
              onPress={() => setFilter('all')}
            >
              <Text style={[S.chipTxt, filter === 'all' && S.chipTxtActive]}>All</Text>
            </TouchableOpacity>
            {moods.map(m => {
              const on  = filter === m;
              const col = ACCENTS[m];
              return (
                <TouchableOpacity
                  key={m}
                  style={[S.chip, on && { borderColor: col + '60', backgroundColor: col + '14' }]}
                  onPress={() => setFilter(on ? 'all' : m)}
                >
                  <Text style={{ fontSize: 11 }}>{GLYPHS[m]}</Text>
                  <Text style={[S.chipTxt, on && { color: col }]}>
                    {m.charAt(0).toUpperCase() + m.slice(1)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* ── Empty State ── */}
        {favorites.length === 0 ? (
          <View style={S.emptyWrap}>
            <View style={S.emptyOrb}>
              <Text style={S.emptyOrbTxt}>♡</Text>
            </View>
            <Text style={S.emptyTitle}>Nothing saved yet</Text>
            <Text style={S.emptySub}>
              When an affirmation moves you,{'\n'}tap the heart to keep it here.
            </Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={i => i.id}
            contentContainerStyle={S.list}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View style={[S.emptyWrap, { paddingTop: 30 }]}>
                <Text style={S.emptyTitle}>No {filter} affirmations saved</Text>
                <TouchableOpacity onPress={() => setFilter('all')} style={{ marginTop: 12 }}>
                  <Text style={S.emptyLink}>Show all →</Text>
                </TouchableOpacity>
              </View>
            }
            renderItem={({ item }) => {
              const accent = ACCENTS[item.mood as Mood] ?? COLORS.accent;
              const conf   = confirmId === item.id;
              const date   = new Date(item.savedAt).toLocaleDateString('en', { month: 'short', day: 'numeric' });

              return (
                <View style={[S.card, { ...SHADOW.sm }]}>
                  {/* Left accent bar */}
                  <View style={[S.accentBar, { backgroundColor: accent }]} />

                  {/* Top gradient blush */}
                  <LinearGradient
                    colors={[accent + '14', 'transparent']}
                    style={S.cardBlush}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  />

                  <View style={S.cardInner}>
                    {/* Meta row */}
                    <View style={S.cardMeta}>
                      <View style={S.badges}>
                        <View style={[S.badge, {
                          backgroundColor: accent + '18',
                          borderColor: accent + '38',
                        }]}>
                          <Text style={[S.badgeTxt, { color: accent }]}>
                            {GLYPHS[item.mood as Mood]}  {item.mood}
                          </Text>
                        </View>
                        <View style={S.badgeFaint}>
                          <Text style={S.badgeFaintTxt}>
                            {AREA_GLYPHS[item.lifeArea as LifeArea]}  {item.lifeArea}
                          </Text>
                        </View>
                      </View>
                      <Text style={S.dateStr}>{date}</Text>
                    </View>

                    {/* Affirmation text */}
                    <Text style={S.cardText}>{item.text}</Text>

                    <OrnDivider color="rgba(139,110,89,0.14)" />

                    {/* Actions */}
                    <View style={S.cardActions}>
                      <TouchableOpacity onPress={() => doShare(item.text)}>
                        <Text style={S.actShare}>Share ↑</Text>
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => doRemove(item.id)}>
                        <Text style={[S.actRemove, conf && S.actConfirm]}>
                          {conf ? 'Tap to confirm' : 'Remove'}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            }}
          />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const S = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },

  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 14 },
  eyebrow: {
    fontSize: 10, color: COLORS.textTertiary,
    fontFamily: FONTS.bodyMed, letterSpacing: 3.5,
    marginBottom: 6,
  },
  title: {
    fontSize: 40, color: COLORS.textPrimary,
    fontFamily: FONTS.display, marginBottom: 12,
  },
  countRow: { flexDirection: 'row' },
  countPill: {
    paddingHorizontal: 12, paddingVertical: 5,
    backgroundColor: COLORS.surfaceDim, borderRadius: RADIUS.full,
    borderWidth: 0.5, borderColor: COLORS.border,
  },
  countPillTxt: {
    fontSize: 12, color: COLORS.textTertiary,
    fontFamily: FONTS.body, letterSpacing: 0.3,
  },

  filterRow: {
    flexDirection: 'row', gap: 8, paddingHorizontal: 22,
    paddingBottom: 14, flexWrap: 'wrap',
  },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 14, paddingVertical: 7,
    borderRadius: RADIUS.full, backgroundColor: COLORS.surfaceDim,
    borderWidth: 0.5, borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.accentLight, borderColor: COLORS.accentBorder },
  chipTxt: { fontSize: 13, color: COLORS.textSecondary, fontFamily: FONTS.bodyMed },
  chipTxtActive: { color: COLORS.accent },

  emptyWrap: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 44, gap: 14,
  },
  emptyOrb: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: COLORS.surfaceDim, borderWidth: 1,
    borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center',
    marginBottom: 4,
  },
  emptyOrbTxt: { fontSize: 36, color: COLORS.textTertiary },
  emptyTitle: {
    fontSize: 22, color: COLORS.textSecondary,
    fontFamily: FONTS.displayReg, textAlign: 'center',
  },
  emptySub: {
    fontSize: 14, color: COLORS.textTertiary,
    fontFamily: FONTS.body, textAlign: 'center', lineHeight: 22,
  },
  emptyLink: { fontSize: 14, color: COLORS.accent, fontFamily: FONTS.bodyMed },

  list: { paddingHorizontal: 20, paddingBottom: 50, gap: 14 },
  card: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.border,
    overflow: 'hidden', flexDirection: 'row',
  },
  accentBar: { width: 3, alignSelf: 'stretch' },
  cardBlush: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, opacity: 0.7,
  },
  cardInner: { flex: 1, padding: 18 },
  cardMeta: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 14,
  },
  badges: { flexDirection: 'row', gap: 7, flexWrap: 'wrap', flex: 1 },
  badge: {
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: RADIUS.full, borderWidth: 0.5,
  },
  badgeTxt: { fontSize: 11, fontFamily: FONTS.bodyMed, letterSpacing: 0.3 },
  badgeFaint: {
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceDim, borderWidth: 0.5, borderColor: COLORS.border,
  },
  badgeFaintTxt: { fontSize: 11, color: COLORS.textTertiary, fontFamily: FONTS.body },
  dateStr: { fontSize: 11, color: COLORS.textTertiary, fontFamily: FONTS.body, marginLeft: 8 },
  cardText: {
    fontSize: 18, lineHeight: 28,
    fontFamily: FONTS.displayItalic, color: COLORS.textPrimary,
    marginBottom: 16,
  },
  cardActions: { flexDirection: 'row', gap: 22, marginTop: 12 },
  actShare:   { fontSize: 13, fontFamily: FONTS.bodyMed, color: COLORS.textTertiary },
  actRemove:  { fontSize: 13, fontFamily: FONTS.bodyMed, color: 'rgba(180,60,60,0.45)' },
  actConfirm: { color: '#C0392B' },
});
