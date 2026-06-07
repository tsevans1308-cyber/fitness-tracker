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
  tbar_row: 'T-Bar Row',
  pendulum_squat: 'Pendulum Squat',
}

export const SESSION_LIFTS = {
  Push:  'incline_smith',
  Pull:  'tbar_row',
  Lower: 'pendulum_squat',
}

// ── FDOE meal definitions (exact macros from spec) ────────────────────────────
// Training day total: 215.8P / 242.5C / 59.4F → 2,368 kcal
// Non-training total: 212.8P / 125.4C / 58.7F → 2,048 kcal (minus pre-WO)
export const MEALS = {
  breakfast: {
    label: 'Breakfast',
    detail: '1 kiwi · 3 eggs · 30ml Complete Dairy Milk · 100g mushrooms · 10g butter · 100g Ingham\'s Turkey · 25g Light Tasty Cheese',
    p: 49.2, c: 17.6, f: 32.3,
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
    label: 'Final Meal',
    detail: '200g porterhouse steak (trimmed) · salad · 1 kiwi',
    p: 56, c: 17, f: 12.2,
    trainingOnly: false,
  },
  dessert: {
    label: 'Dessert',
    detail: '200g protein pudding (10g P / 7.8g C / 1.5g F per 100g)',
    p: 20, c: 15.6, f: 3,
    trainingOnly: false,
  },
}

// ── Holistic checklist ────────────────────────────────────────────────────────
export const HOLISTIC_ITEMS = [
  { key: 'sleep',        label: 'Sleep 11pm–7am (8h)',             note: 'Lights out by 10:45pm' },
  { key: 'stretching',   label: 'Morning Stretching',              note: '10–15 mins' },
  { key: 'sun_am',       label: 'Morning Sun',                     note: '7am · 15–20 mins' },
  { key: 'sun_pm',       label: 'Afternoon Sun',                   note: '2–3pm · 15 mins' },
  { key: 'steps',        label: '10,000 Steps',                    note: 'Daily' },
  { key: 'walks',        label: 'Digestion Walks',                 note: '10–15 mins after every meal' },
  { key: 'water',        label: 'Water 6–8L',                      note: 'Steady sips, never chug' },
  { key: 'no_screens',   label: 'No Screens Before Bed',           note: '30 mins before 11pm' },
  { key: 'foam_roll',    label: 'Foam Rolling',                    note: '10 mins post-workout' },
  { key: 'stairmaster',  label: 'Stairmaster',                     note: '15 mins on training days (Zone 2)' },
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
// Phase 1 macros are locked. Phases 2–4 are TBD — using Phase 1 values as placeholder.
export const PHASE_MACROS = {
  1: { training: { p: 215.8, c: 242.5, f: 59.4 }, rest: { p: 212.8, c: 125.4, f: 58.7 } },
  2: { training: { p: 215.8, c: 242.5, f: 59.4 }, rest: { p: 212.8, c: 125.4, f: 58.7 } }, // TBD
  3: { training: { p: 215.8, c: 200,   f: 59.4 }, rest: { p: 212.8, c: 100,   f: 58.7 } }, // TBD (reduced carbs for cut)
  4: { training: { p: 215.8, c: 270,   f: 65   }, rest: { p: 212.8, c: 150,   f: 65   } }, // TBD (slight surplus)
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
