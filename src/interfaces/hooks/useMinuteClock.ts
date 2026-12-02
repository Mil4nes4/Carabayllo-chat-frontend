import { useEffect, useState } from 'react'

/** Fecha y hora actuales, renovadas cada minuto (alineadas al cambio de minuto). */
export function useMinuteClock(): Date {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let timer: number | undefined
    const schedule = () => {
      const wait = 60_000 - (Date.now() % 60_000) + 50
      timer = window.setTimeout(() => {
        setNow(new Date())
        schedule()
      }, wait)
    }
    schedule()
    return () => {
      window.clearTimeout(timer)
    }
  }, [])
  return now
}
