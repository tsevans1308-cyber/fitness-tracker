import { createClient } from '@supabase/supabase-js'

const rawUrl = import.meta.env.VITE_SUPABASE_URL || ''
const rawKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

const isValidUrl = rawUrl.startsWith('https://') && rawUrl.includes('.supabase.co')
const isValidKey = rawKey.length > 20 && !rawKey.includes('your_supabase')
export const isConfigured = isValidUrl && isValidKey

const url = isConfigured ? rawUrl : 'https://xyzxyzxyz.supabase.co'
const key = isConfigured ? rawKey : 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.placeholder'

export const supabase = createClient(url, key)

// ── Training session types ────────────────────────────────────────────────────
export const SESSION_TYPES = ['Lower', 'Push', 'Pull']

// ── Key tracked lifts ─────────────────────────────────────────────────────────
export const LIFT_NAMES = {
  incline_smith: 'Incline Smith Machine',
  tbar_row:      'T-Bar Row',
  pendulum_squat:'Pendulum Squat',
}

export const SESSION_LIFTS = {
  Push:  'incline_smith',
  Pull:  'tbar_row',
  Lower: 'pendulum_squat',
}

// ── FDOE meal definitions ─────────────────────────────────────────────────────
// Breakfast updated: Turkey → D'Orosagna Leg Ham 80g (12.8P / 5.12C / 2.24F)
// Old turkey 100g was: 18.6P / 2.6C / 2.2F
// New breakfast: (49.2-18.6+12.8)P / (17.6-2.6+5.12)C / (32.3-2.2+2.24)F = 43.4P / 20.1C / 32.3F
//
// Final meal: steak weight is variable (220–270g typical).
// Steak per 100g TRIMMED (fat cap removed): 27P / 0C / 5.85F
// Fixed component (salad + kiwi):            2P / 17C / 0.5F
// At default 200g: 54+2=56P / 0+17=17C / 11.7+0.5=12.2F ✓
//
// Training day total: ~210P / 245C / 59.4F → ~2,355 kcal
// Non-training total: ~207P / 128C / 58.7F → ~2,036 kcal
export const MEALS = {
  breakfast: {
    label: 'Breakfast',
    detail: '1 kiwi · 3 eggs · 30ml Complete Dairy Milk · 100g mushrooms · 10g butter · 80g D\'Orosagna Leg Ham · 25g Light Tasty Cheese',
    p: 43.4, c: 20.1, f: 32.3,
    trainingOnly: false,
  },
  pre_wo: {
    label: 'Pre-Workout',
    detail: '3 bananas · 500ml H2Coco Mango Coconut Water',
    p: 3, c: 114.5, f: 0.9,
    trainingOnly: true,
  },
  post_wo: {
    label: 'Post-Workout',
    detail: '1 scoop whey isolate · 1 banana · water',
    p: 31, c: 28, f: 0.8,
    trainingOnly: false,
  },
  yopro: {
    label: 'YoPro Snack',
    detail: '150g YoPRO Protein Yoghurt Pouch Mango',
    p: 15, c: 7.2, f: 0.4,
    trainingOnly: false,
  },
  next_meal: {
    label: 'Chicken + Potatoes',
    detail: '200g chicken thighs (skin-off) · 200g white potatoes · 100g salad',
    p: 41.6, c: 41, f: 10,
    trainingOnly: false,
  },
  final_meal: {
    label: 'Steak + Salad + Kiwi',
    detail: 'Porterhouse TRIMMED (fat cap off) · salad · 1 kiwi — enter actual steak weight',
    p: 56, c: 17, f: 12.2,
    trainingOnly: false,
    // Variable steak weight support
    variableWeight: {
      defaultGrams: 200,
      // Per 100g trimmed porterhouse (fat cap removed)
      perHundredGrams: { p: 27, c: 0, f: 5.85 },
      // Fixed (salad + kiwi — doesn't change with steak weight)
      fixed: { p: 2, c: 17, f: 0.5 },
    },
  },
  dessert: {
    label: 'Dessert',
    detail: '200g protein pudding (10g P / 7.8g C / 1.5g F per 100g)',
    p: 20, c: 15.6, f: 3,
    trainingOnly: false,
  },
}

// Helper: calculate final_meal macros from steak weight
export function calcSteakMacros(weightG) {
  const v = MEALS.final_meal.variableWeight
  const factor = weightG / 100
  return {
    p: +(v.perHundredGrams.p * factor + v.fixed.p).toFixed(1),
    c: +(v.perHundredGrams.c * factor + v.fixed.c).toFixed(1),
    f: +(v.perHundredGrams.f * factor + v.fixed.f).toFixed(1),
  }
}

// ── Holistic checklist ────────────────────────────────────────────────────────
export const HOLISTIC_ITEMS = [
  { key: 'sleep',       label: 'Sleep 11pm–7am (8h)',      note: 'Lights out by 10:45pm' },
  { key: 'stretching',  label: 'Morning Stretching',       note: '10–15 mins' },
  { key: 'sun_am',      label: 'Morning Sun',              note: '7am · 15–20 mins' },
  { key: 'sun_pm',      label: 'Afternoon Sun',            note: '2–3pm · 15 mins' },
  { key: 'steps',       label: '10,000 Steps',             note: 'Daily' },
  { key: 'walks',       label: 'Digestion Walks',          note: '10–15 mins after every meal' },
  { key: 'water',       label: 'Water 6–8L',               note: 'Steady sips, never chug' },
  { key: 'no_screens',  label: 'No Screens Before Bed',    note: '30 mins before 11pm' },
  { key: 'foam_roll',   label: 'Foam Rolling',             note: '10 mins post-workout' },
  { key: 'stairmaster', label: 'Stairmaster',              note: '15 mins on training days (Zone 2)' },
]

// ── Evening / night-before prep checklist ─────────────────────────────────────
export const EVENING_PREP_ITEMS = [
  { key: 'prep_bottle1',   label: 'Pre-mix Bottle 1',           note: 'Creatine · sodium · potassium · mag · theanine · glucosamine into 500ml' },
  { key: 'prep_bottle2',   label: 'Pre-mix Bottle 2',           note: 'Beta alanine · citrulline · caffeine · glutamine into 350ml' },
  { key: 'prep_breakfast', label: 'Prep Breakfast Ingredients', note: 'Set out eggs, ham, cheese, mushrooms, butter' },
  { key: 'prep_meals',     label: 'Portion Lunch & Dinner',     note: 'Chicken thighs, potatoes, steak weighed and ready' },
  { key: 'prep_gym_bag',   label: 'Pack Gym Bag',               note: 'Clothes, shoes, water bottle' },
  { key: 'prep_alarm',     label: 'Set 7am Alarm',              note: '' },
  { key: 'prep_supps',     label: 'Set Out Morning Supps',      note: 'Omega-3, probiotics visible for breakfast' },
]

// ── Supplement checklist ──────────────────────────────────────────────────────
export const SUPPLEMENT_ITEMS = [
  {
    key: 'bottle1',
    label: 'Bottle 1 — Hydration (daily)',
    detail: '5g creatine · 1.5g sodium · 2g potassium · 400mg mag citrate · 150mg L-theanine · 2.5g glucosamine',
  },
  {
    key: 'bottle2',
    label: 'Bottle 2 — Pre-Workout (training days)',
    detail: '5g beta alanine · 8g L-citrulline · 250mg caffeine · 5g L-glutamine',
    trainingOnly: true,
  },
  {
    key: 'omega3',
    label: 'Omega-3 (1–2g EPA/DHA)',
    detail: 'With breakfast',
  },
  {
    key: 'mag_glycinate',
    label: 'Magnesium Glycinate 800mg',
    detail: 'Before bed',
  },
  {
    key: 'probiotics',
    label: 'Probiotics',
    detail: 'With breakfast',
  },
]

// ── Phase macro targets ───────────────────────────────────────────────────────
// Phase 1 locked in. Phases 2–4 TBD — flagged as estimates.
export const PHASE_MACROS = {
  1: { training: { p: 210, c: 245, f: 59.4 }, rest: { p: 207, c: 128, f: 58.7 } },
  2: { training: { p: 210, c: 245, f: 59.4 }, rest: { p: 207, c: 128, f: 58.7 } }, // TBD
  3: { training: { p: 210, c: 200, f: 59.4 }, rest: { p: 207, c: 100, f: 58.7 } }, // TBD cut
  4: { training: { p: 210, c: 270, f: 65   }, rest: { p: 207, c: 150, f: 65   } }, // TBD bulk
}

// ── Phases ────────────────────────────────────────────────────────────────────
export const PHASES = {
  1: { label: 'Phase 1 — Building / Recomp', startDate: '2026-06-06', endDate: '2026-06-26', goalWeight: 95, goalBf: 18, focus: 'Progressive overload, muscle preservation, mild deficit (~2,254 cal)' },
  2: { label: 'Phase 2 — Maintenance',        startDate: '2026-06-27', endDate: '2026-07-17', goalWeight: 95, goalBf: 18, focus: 'Hold gains from Phase 1, maintenance calories' },
  3: { label: 'Phase 3 — Cut → Rebuild',      startDate: '2026-07-18', endDate: '2026-10-17', goalWeight: 88, goalBf: 14, focus: 'Part A: cut 95→88kg. Part B: rebuild 88→90kg' },
  4: { label: 'Phase 4 — Bulk',               startDate: '2026-10-18', endDate: '2027-01-17', goalWeight: 92, goalBf: 15, focus: 'Slow muscle gain, slight surplus' },
}

export function getCurrentPhase() {
  const today = new Date()
  for (const [num, phase] of Object.entries(PHASES)) {
    const end = new Date(phase.endDate)
    if (today <= end) return Number(num)
  }
  return 4
}
