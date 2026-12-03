import { useCallback, useEffect, useState } from 'react'
import { useWasteData } from './useWasteData'
import { latestDate, parseDataDate } from '../utils/targetPace'

/**
 * Year + Month selection shared by the Replan, Addpaper and Combined tabs.
 *
 * - On open, it defaults to the month of Replan's latest data date
 *   (e.g. data up to 22-Nov-2026 → Year 2026, Month Nov).
 * - Whatever the user picks on one tab stays picked on the others,
 *   until they change it again or reload the page.
 * - If the user changes it before Replan's data has loaded, the default is not applied.
 */
export interface SharedPeriod {
  years:    number[]
  month:    number | null
  setYears: (v: number[]) => void
  setMonth: (v: number | null) => void
}

export function useSharedPeriod(): SharedPeriod {
  const replanDetail = useWasteData('Replan', 'DETAIL')   // gasClient caches it, so the Replan tab reuses this fetch

  const [years, setYearsState] = useState<number[]>([])
  const [month, setMonthState] = useState<number | null>(null)
  const [settled, setSettled]  = useState(false)   // default applied, or the user already chose

  useEffect(() => {
    if (settled) return
    const d = parseDataDate(latestDate(replanDetail.rows))
    if (!d) return
    setYearsState([d.year])
    setMonthState(d.monthNo)
    setSettled(true)
  }, [settled, replanDetail.rows])

  const setYears = useCallback((v: number[]) => { setSettled(true); setYearsState(v) }, [])
  const setMonth = useCallback((v: number | null) => { setSettled(true); setMonthState(v) }, [])

  return { years, month, setYears, setMonth }
}
