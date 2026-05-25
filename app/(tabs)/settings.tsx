import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Switch, Alert, ScrollView, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useApp } from '@/contexts/AppContext';
import {
  requestNotificationPermissions, scheduleDailyNotification,
  cancelNotifications, notificationsAvailable,
} from '@/lib/notifications';
import { OrnDivider } from '@/components/ui/Sparkle';
import { COLORS, FONTS, RADIUS, SHADOW } from '@/lib/theme';

const { width } = Dimensions.get('window');
const HOURS = [5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22];

function fmtHour(h: number) {
  if (h === 0) return '12 AM';
  if (h < 12)  return `${h} AM`;
  if (h === 12) return '12 PM';
  return `${h - 12} PM`;
}

function SecLabel({ label }: { label: string }) {
  return (
    <Text style={SL.txt}>{label}</Text>
  );
}
const SL = StyleSheet.create({
  txt: {
    fontSize: 10, color: COLORS.textTertiary,
    fontFamily: FONTS.bodyMed, letterSpacing: 3.5,
    marginBottom: 10,
  },
});

function SettingRow({
  label, sub, right, onPress, showDivider = true,
}: {
  label: string; sub?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  showDivider?: boolean;
}) {
  const inner = (
    <View>
      <View style={SR.row}>
        <View style={SR.left}>
          <Text style={SR.label}>{label}</Text>
          {sub && <Text style={SR.sub}>{sub}</Text>}
        </View>
        {right}
      </View>
      {showDivider && <View style={SR.divider} />}
    </View>
  );
  if (onPress) return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.70}>{inner}</TouchableOpacity>
  );
  return inner;
}
const SR = StyleSheet.create({
  row: { flexDirection:'row', alignItems:'center', justifyContent:'space-between', padding:16 },
  left: { flex:1, marginRight:12 },
  label: { fontSize:16, color:COLORS.textPrimary, fontFamily:FONTS.bodyMed, marginBottom:2 },
  sub:   { fontSize:13, color:COLORS.textTertiary, fontFamily:FONTS.body },
  divider: { height:0.5, backgroundColor:COLORS.divider, marginHorizontal:16 },
});

export default function SettingsTab() {
  const {
    notifEnabled, notifHour,
    setNotifEnabled, setNotifHour,
    resetOnboarding, selectedMood, selectedLifeArea,
    streak, longestStreak, totalRead, favorites,
  } = useApp();
  const router = useRouter();
  const [selHour, setSelHour] = useState(notifHour);

  const MOOD_PALETTE: Record<string, string> = {
    calm:'#87BED4', motivated:'#B490F5', grateful:'#6EC990',
    healing:'#D4A055', confident:'#E07070', hopeful:'#D4AC30',
  };
  const moodColor = MOOD_PALETTE[selectedMood] ?? COLORS.accentGold;

  async function toggleNotif(val: boolean) {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (!notificationsAvailable) {
      Alert.alert(
        'Requires a Development Build',
        'Push notifications work in development builds, not Expo Go. Build the app to enable daily reminders.'
      );
      return;
    }
    if (val) {
      const ok = await requestNotificationPermissions();
      if (!ok) {
        Alert.alert('Permission Needed', 'Enable notifications in your device Settings to receive daily affirmations.');
        return;
      }
      await scheduleDailyNotification(selHour);
      await setNotifEnabled(true);
    } else {
      await cancelNotifications();
      await setNotifEnabled(false);
    }
  }

  async function pickHour(h: number) {
    await Haptics.selectionAsync();
    setSelHour(h);
    await setNotifHour(h);
    if (notifEnabled) await scheduleDailyNotification(h);
  }

  function handleChangeMood() {
    Alert.alert('Change Mood & Focus',
      'This will take you back to the setup screens to pick a new mood and focus area.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Continue', onPress: async () => {
          await resetOnboarding();
          router.replace('/(onboarding)/mood');
        }},
      ]
    );
  }

  const MOOD_GLYPHS: Record<string, string> = {
    calm:'☽', motivated:'✦', grateful:'❋', healing:'✿', confident:'▲', hopeful:'☀',
  };

  return (
    <LinearGradient colors={[COLORS.bg, COLORS.bgDeep, '#EAE3D8']} style={S.container}>
      <SafeAreaView style={S.safe}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={S.scroll}>

          {/* Header */}
          <View style={S.header}>
            <Text style={S.eyebrow}>YOUR PREFERENCES</Text>
            <Text style={S.title}>Settings</Text>
          </View>

          {/* Current mood hero card */}
          <View style={S.moodHeroWrap}>
            <LinearGradient
              colors={['#1A100A', '#2A1810']}
              style={S.moodHero}
            >
              <LinearGradient
                colors={[moodColor + '14', 'transparent']}
                style={StyleSheet.absoluteFillObject}
                borderRadius={RADIUS.lg}
              />
              <View style={S.moodHeroLeft}>
                <Text style={S.moodHeroEyebrow}>CURRENT MOOD</Text>
                <Text style={[S.moodHeroName, { color: moodColor }]}>
                  {MOOD_GLYPHS[selectedMood]}  {selectedMood.charAt(0).toUpperCase() + selectedMood.slice(1)}
                </Text>
                <Text style={S.moodHeroArea}>
                  Focus: {selectedLifeArea.charAt(0).toUpperCase() + selectedLifeArea.slice(1)}
                </Text>
              </View>
              <TouchableOpacity
                style={[S.moodHeroBtn, { borderColor: moodColor + '55', backgroundColor: moodColor + '14' }]}
                onPress={handleChangeMood}
                activeOpacity={0.80}
              >
                <Text style={[S.moodHeroBtnTxt, { color: moodColor }]}>Change</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          {/* Stats row */}
          <View style={S.statsRow}>
            {[
              { v: streak,           l: 'Streak 🔥', accent: COLORS.accentGold },
              { v: longestStreak,    l: 'Best ◆',    accent: undefined },
              { v: favorites.length, l: 'Saved ♡',   accent: undefined },
              { v: totalRead,        l: 'Read ✦',    accent: undefined },
            ].map((s, i) => (
              <View key={i} style={[S.stat, i < 3 && S.statBorder]}>
                <Text style={[S.statVal, s.accent ? { color: s.accent } : {}]}>{s.v}</Text>
                <Text style={S.statLbl}>{s.l}</Text>
              </View>
            ))}
          </View>

          {/* Daily Reminder */}
          <SecLabel label="DAILY REMINDER" />
          <View style={S.card}>
            <SettingRow
              label="Morning affirmation"
              sub="One reminder, every day"
              showDivider={notifEnabled}
              right={
                <Switch
                  value={notifEnabled}
                  onValueChange={toggleNotif}
                  disabled={!notificationsAvailable}
                  trackColor={{ false: COLORS.surfaceDim, true: COLORS.accentGold }}
                  thumbColor="#fff"
                  ios_backgroundColor={COLORS.surfaceDim}
                />
              }
            />
            {notifEnabled && (
              <View style={S.timePicker}>
                <View style={S.timePickerTop}>
                  <Text style={S.timePickerLabel}>Remind me at</Text>
                  <Text style={[S.timePickerVal, { color: COLORS.accentGold }]}>
                    {fmtHour(selHour)}
                  </Text>
                </View>
                <ScrollView
                  horizontal showsHorizontalScrollIndicator={false}
                  contentContainerStyle={S.hourRow}
                >
                  {HOURS.map(h => {
                    const on = h === selHour;
                    return (
                      <TouchableOpacity
                        key={h}
                        style={[S.hourPill, on && S.hourPillOn]}
                        onPress={() => pickHour(h)}
                      >
                        <Text style={[S.hourTxt, on && S.hourTxtOn]}>{fmtHour(h)}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}
          </View>

          {/* Personalization */}
          <SecLabel label="PERSONALIZATION" />
          <View style={S.card}>
            <SettingRow
              label="Mood & Focus"
              sub="Update what today's affirmations center on"
              showDivider={false}
              right={<Text style={S.chevron}>→</Text>}
              onPress={handleChangeMood}
            />
          </View>

          {/* About */}
          <SecLabel label="ABOUT" />
          <View style={S.card}>
            <View style={S.aboutWrap}>
              {/* Logo mark */}
              <View style={S.aboutLogo}>
                <LinearGradient
                  colors={[COLORS.accentGold, '#B8833A']}
                  style={S.aboutLogoGrad}
                  start={{ x:0, y:0 }} end={{ x:1, y:1 }}
                >
                  <Text style={S.aboutLogoTxt}>✦</Text>
                </LinearGradient>
              </View>
              <Text style={S.aboutName}>I Am</Text>
              <Text style={S.aboutTagline}>Daily Affirmations</Text>

              <View style={{ marginVertical: 16, width: '80%' }}>
                <OrnDivider color="rgba(139,110,89,0.20)" />
              </View>

              <Text style={S.aboutDesc}>
                Every affirmation is crafted uniquely by Claude AI, tuned to your exact mood and life focus. A deeply personal practice, every single day.
              </Text>

              <View style={S.aboutMeta}>
                <Text style={S.aboutMetaTxt}>Version 2.0.0</Text>
                <View style={S.aboutMetaDot} />
                <Text style={S.aboutMetaTxt}>Powered by Claude ✦</Text>
              </View>
            </View>
          </View>

          <View style={{ height: 50 }} />
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const S = StyleSheet.create({
  container: { flex: 1 },
  safe: { flex: 1 },
  scroll: { paddingHorizontal: 22 },

  header: { paddingTop: 16, paddingBottom: 16 },
  eyebrow: {
    fontSize: 10, color: COLORS.textTertiary,
    fontFamily: FONTS.bodyMed, letterSpacing: 3.5, marginBottom: 6,
  },
  title: { fontSize: 40, color: COLORS.textPrimary, fontFamily: FONTS.display },

  moodHeroWrap: { marginBottom: 22 },
  moodHero: {
    borderRadius: RADIUS.lg, padding: 20,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    borderWidth: 0.5, borderColor: 'rgba(212,160,85,0.20)',
    overflow: 'hidden', ...SHADOW.sm,
  },
  moodHeroLeft: { flex: 1 },
  moodHeroEyebrow: {
    fontSize: 9, color: 'rgba(245,237,224,0.38)',
    fontFamily: FONTS.bodyMed, letterSpacing: 3, marginBottom: 6,
  },
  moodHeroName: { fontSize: 20, fontFamily: FONTS.display, marginBottom: 4 },
  moodHeroArea: { fontSize: 13, color: 'rgba(245,237,224,0.45)', fontFamily: FONTS.body },
  moodHeroBtn: {
    paddingHorizontal: 16, paddingVertical: 9,
    borderRadius: RADIUS.full, borderWidth: 0.5,
  },
  moodHeroBtnTxt: { fontSize: 13, fontFamily: FONTS.bodyMed },

  statsRow: {
    flexDirection: 'row', marginBottom: 26,
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.border,
    overflow: 'hidden', ...SHADOW.xs,
  },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 18 },
  statBorder: { borderRightWidth: 0.5, borderRightColor: COLORS.divider },
  statVal: { fontSize: 24, color: COLORS.textPrimary, fontFamily: FONTS.display, marginBottom: 4 },
  statLbl: { fontSize: 10, color: COLORS.textTertiary, fontFamily: FONTS.body, textAlign: 'center' },

  card: {
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg,
    borderWidth: 0.5, borderColor: COLORS.border,
    marginBottom: 26, overflow: 'hidden', ...SHADOW.xs,
  },
  timePicker: { padding: 16 },
  timePickerTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 12,
  },
  timePickerLabel: { fontSize: 14, color: COLORS.textSecondary, fontFamily: FONTS.body },
  timePickerVal:   { fontSize: 15, fontFamily: FONTS.bodyMed },
  hourRow: { gap: 8, paddingBottom: 2 },
  hourPill: {
    paddingHorizontal: 15, paddingVertical: 8, borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceDim, borderWidth: 0.5, borderColor: COLORS.border,
  },
  hourPillOn: { backgroundColor: COLORS.accentGold + '18', borderColor: COLORS.accentGold + '55' },
  hourTxt:    { fontSize: 13, color: COLORS.textTertiary, fontFamily: FONTS.body },
  hourTxtOn:  { color: COLORS.accentGold, fontFamily: FONTS.bodyMed },
  chevron: { fontSize: 16, color: COLORS.textTertiary },

  aboutWrap: { padding: 24, alignItems: 'center' },
  aboutLogo: { marginBottom: 12 },
  aboutLogoGrad: {
    width: 56, height: 56, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  aboutLogoTxt: { fontSize: 24, color: '#1C0E04' },
  aboutName: {
    fontSize: 24, color: COLORS.textPrimary, fontFamily: FONTS.display,
    letterSpacing: 1, marginBottom: 4,
  },
  aboutTagline: {
    fontSize: 11, color: COLORS.textTertiary,
    fontFamily: FONTS.bodyMed, letterSpacing: 3,
  },
  aboutDesc: {
    fontSize: 14, color: COLORS.textSecondary, fontFamily: FONTS.body,
    textAlign: 'center', lineHeight: 22,
  },
  aboutMeta: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 12 },
  aboutMetaTxt: { fontSize: 12, color: COLORS.textTertiary, fontFamily: FONTS.body },
  aboutMetaDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: COLORS.border },
});
