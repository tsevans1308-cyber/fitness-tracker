import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useCheckins(limit = 60) {
  const [checkins, setCheckins] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('checkins')
      .select('*')
      .order('date', { ascending: false })
      .limit(limit)
    setCheckins(data || [])
    setLoading(false)
  }, [limit])

  useEffect(() => { fetch() }, [fetch])

  async function upsertCheckin(row) {
    const { error } = await supabase.from('checkins').upsert(row, { onConflict: 'date' })
    if (!error) await fetch()
    return error
  }

  const recent7 = checkins.slice(0, 7)

  function avg(field) {
    const vals = recent7.map(c => c[field]).filter(v => v != null)
    if (!vals.length) return null
    return +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1)
  }

  const rollingAvg = {
    weight: avg('weight_kg'),
    sleep: avg('sleep_score'),
    calories: avg('calories'),
    protein: avg('protein_g'),
    energy: avg('energy_level'),
  }

  function getStreak() {
    if (!checkins.length) return 0
    let streak = 0
    const today = new Date()
    for (let i = 0; i < checkins.length; i++) {
      const d = new Date(checkins[i].date + 'T12:00:00')
      const diff = Math.round((today - d) / 86400000)
      if (diff === streak) streak++
      else break
    }
    return streak
  }

  function getFatigueFlags() {
    const flags = []
    const last4Sleep = checkins.slice(0, 4).map(c => c.sleep_score).filter(v => v != null)
    if (last4Sleep.length >= 3 && last4Sleep.every(s => s < 65)) {
      flags.push('Sleep avg below 65 for 4+ days')
    }
    const last3Energy = checkins.slice(0, 3).map(c => c.energy_level).filter(v => v != null)
    if (last3Energy.length === 3 && last3Energy.every(e => e < 5)) {
      flags.push('Energy avg below 5 for 3 sessions')
    }
    return flags
  }

  return { checkins, loading, upsertCheckin, rollingAvg, getStreak, getFatigueFlags, refresh: fetch }
}
