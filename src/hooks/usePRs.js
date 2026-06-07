import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function usePRs() {
  const [prs, setPRs] = useState({})
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase.from('prs').select('*')
    const map = {}
    for (const row of data || []) map[row.lift_name] = row
    setPRs(map)
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  async function checkAndUpdatePR(liftName, weightKg, volume, date) {
    const current = prs[liftName]
    const isWeightPR = !current || weightKg > current.best_weight_kg
    const isVolumePR = !current || volume > current.best_volume

    if (!isWeightPR && !isVolumePR) return { isWeightPR: false, isVolumePR: false }

    const update = {
      lift_name: liftName,
      best_weight_kg: isWeightPR ? weightKg : current?.best_weight_kg,
      best_volume: isVolumePR ? volume : current?.best_volume,
      best_weight_date: isWeightPR ? date : current?.best_weight_date,
      best_volume_date: isVolumePR ? date : current?.best_volume_date,
    }

    await supabase.from('prs').upsert(update, { onConflict: 'lift_name' })
    await fetch()
    return { isWeightPR, isVolumePR }
  }

  return { prs, loading, checkAndUpdatePR, refresh: fetch }
}
