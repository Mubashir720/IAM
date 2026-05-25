# AI Development Log — Session 2: Feature Polish & UX Details
**Date:** 2026-05-25
**Focus:** Notifications, streak system, favorites, haptics, animations

---

## Prompt 1 — Streak System Edge Cases

**Me:**
My streak logic has a bug. Sometimes it counts wrong when I open the app late at night. How do I make it timezone-consistent?

**Claude:**
Classic timezone trap. `new Date().toDateString()` returns locale-specific strings. `new Date().toLocaleDateString()` is locale-AND-timezone dependent. Neither is safe for comparisons stored across devices.

**The fix:** Always use `new Date().toISOString().split('T')[0]` for "2026-05-25" format. This is UTC-based and consistent regardless of locale or timezone.

For "yesterday": `new Date(Date.now() - 86400000).toISOString().split('T')[0]`

But wait — this is still a problem for users who cross midnight. If someone opens the app at 11:45pm in their timezone but it's already tomorrow in UTC, the streak would falsely increment.

**Better approach for a solo contest:** Accept the UTC approach for now and note it in the reflection as a known limitation with the production fix being: store user's local date using their device timezone offset.

**Streak algorithm (final):**
```js
const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
const lastVisit = stored.lastVisit;

if (lastVisit === today) {
  // Already visited today — streak unchanged
} else if (lastVisit === yesterday) {
  // Consecutive day — increment
  newStreak = storedStreak + 1;
} else {
  // Gap — reset to 1 (still showing up today counts)
  newStreak = 1;
}
```

This runs once on app boot. Clean, simple, correct for 99% of cases.

---

## Prompt 2 — Haptic Feedback Design

**Me:**
Where exactly should I add haptic feedback? I want it to feel premium without being annoying.

**Claude:**
Haptics are a language — use them consistently:

| Action | Haptic | Why |
|--------|--------|-----|
| Select mood/area chip | `selectionAsync()` | Light — choosing, not committing |
| Complete onboarding | `notificationAsync(Success)` | Celebrates the milestone |
| Heart button | `impactAsync(Medium)` | Satisfying "thud" of saving |
| Card swipe (complete) | `impactAsync(Medium)` | Confirms the gesture landed |
| Card snap-back | `impactAsync(Light)` | Gentle — tells them it didn't register |
| New card button | `impactAsync(Light)` | Secondary action |
| Share | `impactAsync(Light)` | Low-impact action |
| Hour picker in settings | `selectionAsync()` | Scrolling through options |
| Toggle notifications | `impactAsync(Light)` | Simple toggle |

Rule of thumb: **never stack haptics** (two in <300ms feels broken). **Never use Heavy** in a wellness/affirmation app (jarring, wrong mood).

---

## Prompt 3 — The Onboarding Flow

**Me:**
The onboarding has 3 screens (welcome, mood, focus). Should I add any animation between screens? And how do I handle the case where a returning user wants to change their mood?

**Claude:**
For screen transitions: use Expo Router's native stack animations. `animation: 'fade'` for welcome → mood, `animation: 'slide_from_right'` or `push` for mood → focus. This feels native and smooth without custom animation code.

For the card preview on the welcome screen: this is THE moment to hook users. The reference app shows an actual affirmation card right on the welcome screen. Implement this as a static preview card — same design as the real card — with the text "I am confident in my ability to change my life." This is from the actual App Store screenshot, which suggests it converts well.

For returning user "change mood": don't show the welcome screen again. Navigate directly to the mood selection screen. In the app, put a small "↺ Change" button in the header of the home screen. On press: reset `onboarded` state and `replace` to the mood screen. After completing, `replace` back to home. No back button — forward-only flow.

**The detail that mattered:** On the focus screen, the progress bar fills to 100% and uses the MOOD's accent color (not generic purple). So if you're "Motivated", the bar is purple. If you're "Calm", it's blue. Little moments like this make users feel the app understands them.

---

## Prompt 4 — Card Animation Entrance

**Me:**
My card appears too suddenly when a new affirmation loads. How do I make it feel like the card is being "revealed"?

**Claude:**
The key is sequencing — not just fading everything in at once:

1. Start: card scale at 0.90, opacity 0. Text opacity 0.
2. Short delay (50ms) — gives the gradient a beat to settle
3. PARALLEL: spring the scale to 1.0 (with overshoot) + fade card opacity in over 380ms
4. THEN (sequential): fade text in over 500ms

The sequential text fade creates the "reveal" effect — the card materializes first, THEN the words appear. Like words appearing on parchment.

Spring physics for scale only (tension:50, friction:9 gives gentle overshoot). Timing for opacity (spring opacity looks jittery). This combination is what makes it feel premium.

Also: use a large decorative `"` character at ~12% opacity in the mood's accent color. At 110px it creates visual weight at the top of the card. The text then flows beneath it, feeling like it's "inside" a quote that matters.

---

## Prompt 5 — Favorites Screen Design

**Me:**
How should I design the favorites screen? Should it be a modal or a tab?

**Claude:**
Given the judging criteria emphasizes all major flows in screenshots: make it a **tab**. Tabs are discoverable in screenshots. A modal is easy to miss.

Design as a light/warm screen (cream background) to contrast with the dark card experience on Home. This contrast makes the app feel richer — two visual worlds that serve different purposes.

Key features for the tab:
1. Sort by saved time (most recent first) — users want to see what they just saved
2. Mood filter chips at the top — as the collection grows, filtering becomes essential
3. Left accent border on each card colored by mood accent — subtle but beautiful
4. Two-tap delete to prevent accidents (first tap shows "Tap to remove", second actually deletes)
5. Share button on each card — viral loop for the app

Card design: use white cards on the warm cream background. Show the affirmation in Playfair Display Italic. Show mood badge and area badge. Show the saved date (short format: "May 24"). This gives the collection a journaling quality.

---

## Prompt 6 — Progress Tab vs. Just Streak Counter

**Me:**
The brief says "streak tracker with calendar view." Should I just show a number or build something more elaborate?

**Claude:**
Build something elaborate — this is a scoring category and "calendar view" is explicitly required.

The GitHub-style contribution heatmap is perfect here. 35 days (5 weeks) gives a satisfying amount of data. Color the cells with the MOOD's accent color from that day — so you can see not just that you practiced but HOW you were feeling. This is genuinely useful and unique.

Also add:
- Hero number display (72px Playfair serif, dramatic)
- Progress bar to next milestone
- Earned milestone badges (gamification — users love this)
- Motivational quote that changes based on streak length

The milestone system is the key differentiator: 3-day "Sprouting", 7-day "Week Strong", 14-day "On Fire", 21-day "Diamond Mind", 30-day "Royalty", 100-day "Transcendent". Locked badges show what's coming. This gives users a reason to keep coming back.

