import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS } from '@/lib/theme';

function TabIcon({ glyph, focused, activeColor }: {
  glyph: string; focused: boolean; activeColor?: string;
}) {
  return (
    <View style={[TI.wrap, focused && TI.wrapActive]}>
      <Text style={[TI.glyph, focused && { color: activeColor ?? COLORS.accentGold }]}>
        {glyph}
      </Text>
      {focused && <View style={[TI.dot, { backgroundColor: activeColor ?? COLORS.accentGold }]} />}
    </View>
  );
}

const TI = StyleSheet.create({
  wrap: { alignItems: 'center', justifyContent: 'center', gap: 3, paddingTop: 2 },
  wrapActive: {},
  glyph: { fontSize: 18, color: COLORS.textTertiary },
  dot:   { width: 4, height: 4, borderRadius: 2 },
});

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.bg,
          borderTopWidth: 0.5,
          borderTopColor: COLORS.border,
          paddingBottom: 10,
          paddingTop: 6,
          height: 68,
          shadowColor: COLORS.shadow,
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 10,
        },
        tabBarActiveTintColor:   COLORS.accentGold,
        tabBarInactiveTintColor: COLORS.textTertiary,
        tabBarLabelStyle: {
          fontFamily: FONTS.bodyMed,
          fontSize: 10,
          marginTop: 0,
          letterSpacing: 0.3,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{
          title: 'Today',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="✦" focused={focused} activeColor={COLORS.accentGold} />
          ),
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: 'Saved',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="♡" focused={focused} activeColor={COLORS.heart} />
          ),
        }}
      />
      <Tabs.Screen
        name="streak"
        options={{
          title: 'Progress',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="◈" focused={focused} activeColor={COLORS.accentGold} />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <TabIcon glyph="◇" focused={focused} activeColor={COLORS.accentGold} />
          ),
        }}
      />
    </Tabs>
  );
}
