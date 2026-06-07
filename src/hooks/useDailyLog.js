import { useEffect, useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { format } from 'date-fns'

export function useDailyLog(date) {
  const dateStr = date || format(new Date(), 'yyyy-MM-dd')
  const [log, setLog] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('checkins')
      .select('*')
      .eq('date', dateStr)
      .maybeSingle()
    setLog(data || null)
    setLoading(false)
  }, [dateStr])

  useEffect(() => { fetch() }, [fetch])

  async function upsert(fields) {
    const row = { date: dateStr, ...fields }
    const { error } = await supabase.from('checkins').upsert(row, { onConflict: 'date' })
    if (!error) await fetch()
    return error
  }

  return { log, loading, upsert, refresh: fetch }
}

export function useDailyLogs(limit = 90) {
  const [logs, setLogs] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('checkins')
      .select('*')
      .order('date', { ascending: false })
      .limit(limit)
    setLogs(data || [])
    setLoading(false)
  }, [limit])

  useEffect(() => { fetch() }, [fetch])

  return { logs, loading, refresh: fetch }
}
