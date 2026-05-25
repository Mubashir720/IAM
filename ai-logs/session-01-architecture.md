# AI Development Log — Session 1: Architecture & Design System
**Date:** 2026-05-25
**Tool:** Claude (claude-sonnet-4-20250514)
**Session duration:** ~2 hours

---

## Prompt 1 — Project Direction

**Me:**
I need to build an "I Am" daily affirmations app clone for the 8x Engineer contest. The reference app makes $600K+/year and has beautiful full-screen card UI, mood personalization, push notifications, streak tracking, and a favorites collection. I want to win. What's the architecture that gives me the best chance?

**Claude:**
To win this contest, the judging order matters: screenshots → Loom video → AI logs → code quality → reflection. That means design quality is the #1 priority — if it doesn't look stunning, nothing else matters.

For architecture: use the 8x Engineer starter template as your base (Expo Router + NativeWind). Match the tech stack exactly. This earns you priority review from judges and shows you read the brief carefully.

Key insight: the reference app uses a warm **beige/cream aesthetic** — completely opposite to the dark gradients most developers default to. Looking at the App Store screenshots: warm parchment background (#F5EFE6), deep brown text (#2C1810), rich dark card backgrounds for the affirmation cards. This creates that premium, editorial feel.

The winning differentiator: AI-generated affirmations via Anthropic API. Every affirmation unique. This is a real product feature, not a demo.

**Architecture decision:** Expo Router (file-based) to match the template, AsyncStorage for all persistence, Anthropic API for affirmation generation with a 216-affirmation fallback library so the app works offline.

---

## Prompt 2 — Design System

**Me:**
How do I replicate the warm, editorial aesthetic of the reference app? Looking at the screenshots, it has this parchment/cream background, beautiful typography, and the affirmation card has a dark rich background.

**Claude:**
The reference app has a very specific visual language:

1. **Background:** Warm cream (`#F5EFE6`) — not white, not gray. This warmth immediately makes the app feel personal and premium.

2. **Typography:** Playfair Display for affirmations (serif, elegant, editorial) + DM Sans for UI (clean, modern). This pairing is the heart of the design.

3. **Card design:** The affirmation card has a DARK background (deep brown/forest/navy depending on mood) while the app shell is light. This contrast makes the card feel like a piece of art.

4. **Mood system:** Each mood should have its own gradient palette — not just one color but 4 gradient variants that cycle with each swipe. The ENTIRE card (and ambient glow behind it) shifts with mood.

5. **Decorative sparkles:** The reference app has small 4-pointed star decorations floating around the card. These are animated — subtle pulse/fade. Essential for the premium feel.

6. **Quote mark:** Large decorative `"` in the corner of the card, very faint (the mood accent color at ~12% opacity). Creates depth and literary feel.

**My iteration:** First version of the card used white text everywhere. Claude pointed out that mood-specific text colors (slightly tinted toward the mood accent) make each card feel holistically designed. Calm gets a blue-white tint, healing gets amber-white, etc. Small detail, huge impact.

---

## Prompt 3 — Mood Color Architecture

**Me:**
How should I design the 6 mood × 6 life area system? That's 36 combinations. I need gradients, accent colors, text colors that all work together.

**Claude:**
Design the color system in layers:

```
MOOD_GRADS    — Array of 3-color gradient for card background
MOOD_ACCENTS  — Single strong color for badges, borders, active states
MOOD_TEXT     — Slightly tinted white for the affirmation text
```

For the moods, use these psychological color associations:
- Calm → Deep navy/slate (stillness, depth, trust)
- Motivated → Deep purple (ambition, power, creativity)
- Grateful → Forest green (nature, abundance, life)
- Healing → Warm amber/brown (earth, healing, warmth)
- Confident → Deep crimson (strength, fire, confidence)
- Hopeful → Dark amber/gold (dawn, light, possibility)

The trick: use DARK, DESATURATED backgrounds on the card (not bright/saturated). This makes the lightly tinted affirmation text pop beautifully — like words illuminated in the dark.

**Key decision I made:** Each mood also gets 3 gradient variants that cycle with each card swipe. So even within the same mood, no two consecutive cards look identical. The whole screen background shifts — not just the card. This makes every new affirmation feel like a fresh atmosphere.

---

## Prompt 4 — Affirmation Quality

**Me:**
How do I write a system prompt that generates affirmations that feel genuinely premium, not generic?

**Claude:**
The common mistake: asking for "motivational affirmations" produces output like "I am strong. I am worthy. I am enough." — these are meaningless because they're universal. Real affirmations need specificity.

My system prompt for this:
```
You write powerful, poetic "I am" affirmations. Rules:
• Always begin with "I am", "I have", "I attract", "I carry", "I radiate", "I hold", or "I embrace"
• 10–22 words — complete, lyrical, emotionally resonant
• Specific and evocative, never vague or generic
• Avoid ALL clichés: "I am enough", "I am worthy", "I am beautiful" — go deeper
• The affirmation should feel like a gift the person will want to carry all day
```

**Iteration 1:** Too short system prompt → generic output.

**Iteration 2:** Added mood descriptions and area descriptions as context → much more specific.

**Iteration 3:** Added a "do not repeat" list of the last 8 shown affirmations → no more duplicates in a session.

**Result I'm proud of:**
- Calm × Healing: *"I am healing the parts of me that forgot their own deep, inherent worth."*
- Motivated × Career: *"I am a force of nature who transforms bold vision into real results."*

These feel like they were written specifically for the person, not copy-pasted from a poster.

---

## Prompt 5 — Swipe Gesture Implementation

**Me:**
How do I build the card swipe that feels natural and matches what users expect from apps like Tinder?

**Claude:**
Use `PanResponder` (native, no dependency needed). Key things that make it feel good:

1. **Filter properly:** `Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 8` — only capture clearly horizontal swipes. Without this, vertical scrolling fights the gesture.

2. **Rotation on drag:** Interpolate `dx` to rotation angle. `[-width/2, 0, width/2]` → `['-7deg', '0deg', '7deg']`. The rotation should be subtle — 7° max.

3. **Velocity matters:** Check `Math.abs(vx) > 0.9` in addition to distance. A fast flick should swipe even if distance is below threshold.

4. **Spring snap-back:** If they don't complete the swipe, use `Animated.spring` with tension:80, friction:10 for a satisfying snap.

5. **Animate the OLD card off, not the new one on:** Throw the current card off screen (200ms timing), reset position to center, THEN fetch the next affirmation. The entrance animation for the new card is separate (spring + fade).

**Bug I hit:** Setting `useNativeDriver: true` on `cardPosition` breaks because ValueXY with native driver has limitations. Solution: use `useNativeDriver: true` for scale/opacity (the expensive operations) and `false` for position — then compose them.

