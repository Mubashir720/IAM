import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Mood = 'calm' | 'motivated' | 'grateful' | 'healing' | 'confident' | 'hopeful';
export type LifeArea = 'love' | 'career' | 'health' | 'wealth' | 'growth' | 'creativity';

export interface SavedAffirmation {
  id: string;
  text: string;
  mood: Mood;
  lifeArea: LifeArea;
  savedAt: number;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  count: number;
  mood: Mood;
}

interface AppCtx {
  // Personalization
  selectedMood: Mood;
  selectedLifeArea: LifeArea;
  setSelectedMood: (m: Mood) => Promise<void>;
  setSelectedLifeArea: (a: LifeArea) => Promise<void>;
  // Favorites
  favorites: SavedAffirmation[];
  addFavorite: (aff: Omit<SavedAffirmation, 'savedAt'>) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  isFavorite: (id: string) => boolean;
  // Stats
  streak: number;
  longestStreak: number;
  totalRead: number;
  dailyHistory: DailyRecord[];
  recordRead: (mood: Mood) => Promise<void>;
  // Notifications
  notifEnabled: boolean;
  notifHour: number;
  setNotifEnabled: (v: boolean) => Promise<void>;
  setNotifHour: (h: number) => Promise<void>;
  // Onboarding
  onboarded: boolean;
  completeOnboarding: () => Promise<void>;
  resetOnboarding: () => Promise<void>;
  // Loading
  ready: boolean;
}

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedMood, setMoodState] = useState<Mood>('calm');
  const [selectedLifeArea, setAreaState] = useState<LifeArea>('growth');
  const [favorites, setFavorites] = useState<SavedAffirmation[]>([]);
  const [streak, setStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);
  const [totalRead, setTotalRead] = useState(0);
  const [dailyHistory, setDailyHistory] = useState<DailyRecord[]>([]);
  const [notifEnabled, setNotifEnabledState] = useState(false);
  const [notifHour, setNotifHourState] = useState(8);
  const [onboarded, setOnboarded] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => { boot(); }, []);

  async function boot() {
    try {
      const pairs = await AsyncStorage.multiGet([
        'mood','area','favorites','streak','longestStreak','totalRead',
        'dailyHistory','notifEnabled','notifHour','onboarded','lastVisit',
      ]);
      const d: Record<string, string | null> = {};
      pairs.forEach(([k, v]) => { d[k] = v; });

      if (d.mood)         setMoodState(d.mood as Mood);
      if (d.area)         setAreaState(d.area as LifeArea);
      if (d.favorites)    setFavorites(JSON.parse(d.favorites));
      if (d.longestStreak) setLongestStreak(parseInt(d.longestStreak));
      if (d.totalRead)    setTotalRead(parseInt(d.totalRead));
      if (d.dailyHistory) setDailyHistory(JSON.parse(d.dailyHistory));
      if (d.notifEnabled) setNotifEnabledState(d.notifEnabled === 'true');
      if (d.notifHour)    setNotifHourState(parseInt(d.notifHour));
      if (d.onboarded === 'true') setOnboarded(true);

      // Streak calculation
      const today = todayStr();
      const yesterday = dayAgoStr(1);
      const prevStreak = parseInt(d.streak || '0');
      const lastVisit = d.lastVisit;

      let newStreak = prevStreak;
      if (lastVisit !== today) {
        newStreak = lastVisit === yesterday ? prevStreak + 1 : 1;
        const longest = Math.max(newStreak, parseInt(d.longestStreak || '0'));
        setStreak(newStreak);
        setLongestStreak(longest);
        await AsyncStorage.multiSet([
          ['streak', String(newStreak)],
          ['longestStreak', String(longest)],
          ['lastVisit', today],
        ]);
      } else {
        setStreak(prevStreak);
      }
    } catch (e) {
      console.warn('Boot error', e);
    } finally {
      setReady(true);
    }
  }

  function todayStr() { return new Date().toISOString().split('T')[0]; }
  function dayAgoStr(n: number) {
    return new Date(Date.now() - n * 86400000).toISOString().split('T')[0];
  }

  const setSelectedMood = async (m: Mood) => {
    setMoodState(m);
    await AsyncStorage.setItem('mood', m);
  };
  const setSelectedLifeArea = async (a: LifeArea) => {
    setAreaState(a);
    await AsyncStorage.setItem('area', a);
  };

  const addFavorite = async (aff: Omit<SavedAffirmation, 'savedAt'>) => {
    const item: SavedAffirmation = { ...aff, savedAt: Date.now() };
    const updated = [item, ...favorites];
    setFavorites(updated);
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
  };
  const removeFavorite = async (id: string) => {
    const updated = favorites.filter(f => f.id !== id);
    setFavorites(updated);
    await AsyncStorage.setItem('favorites', JSON.stringify(updated));
  };
  const isFavorite = (id: string) => favorites.some(f => f.id === id);

  const recordRead = async (mood: Mood) => {
    const today = todayStr();
    const newTotal = totalRead + 1;
    setTotalRead(newTotal);
    const existing = dailyHistory.find(r => r.date === today);
    let updated: DailyRecord[];
    if (existing) {
      updated = dailyHistory.map(r => r.date === today ? { ...r, count: r.count + 1 } : r);
    } else {
      updated = [{ date: today, count: 1, mood }, ...dailyHistory].slice(0, 90);
    }
    setDailyHistory(updated);
    await AsyncStorage.multiSet([
      ['totalRead', String(newTotal)],
      ['dailyHistory', JSON.stringify(updated)],
    ]);
  };

  const setNotifEnabled = async (v: boolean) => {
    setNotifEnabledState(v);
    await AsyncStorage.setItem('notifEnabled', String(v));
  };
  const setNotifHour = async (h: number) => {
    setNotifHourState(h);
    await AsyncStorage.setItem('notifHour', String(h));
  };

  const completeOnboarding = async () => {
    setOnboarded(true);
    await AsyncStorage.setItem('onboarded', 'true');
  };
  const resetOnboarding = async () => {
    setOnboarded(false);
    await AsyncStorage.setItem('onboarded', 'false');
  };

  return (
    <Ctx.Provider value={{
      selectedMood, selectedLifeArea, setSelectedMood, setSelectedLifeArea,
      favorites, addFavorite, removeFavorite, isFavorite,
      streak, longestStreak, totalRead, dailyHistory, recordRead,
      notifEnabled, notifHour, setNotifEnabled, setNotifHour,
      onboarded, completeOnboarding, resetOnboarding,
      ready,
    }}>
      {children}
    </Ctx.Provider>
  );
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp must be inside AppProvider');
  return c;
}
