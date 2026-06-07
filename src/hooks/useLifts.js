import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useLifts() {
  const [lifts, setLifts] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('lifts')
      .select('*')
      .order('checkin_date', { ascending: false })
    setLifts(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  async function insertLift(row) {
    const { error } = await supabase.from('lifts').insert(row)
    if (!error) await fetch()
    return error
  }

  async function deleteLiftsByDate(date) {
    const { error } = await supabase.from('lifts').delete().eq('checkin_date', date)
    if (!error) await fetch()
    return error
  }

  function liftHistory(liftName) {
    return lifts
      .filter(l => l.lift_name === liftName)
      .map(l => ({
        date: l.checkin_date,
        weight: l.weight_kg,
        sets: l.sets,
        reps: l.reps,
        volume: l.volume,
      }))
      .reverse()
  }

  return { lifts, loading, insertLift, deleteLiftsByDate, liftHistory, refresh: fetch }
}
