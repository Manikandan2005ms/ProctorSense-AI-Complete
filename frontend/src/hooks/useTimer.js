import { useState, useEffect, useRef, useCallback } from 'react'

export const useTimer = ({ totalSeconds, onExpire, autoStart = false }) => {
  const [remaining, setRemaining]   = useState(totalSeconds)
  const [isRunning, setIsRunning]   = useState(autoStart)
  const [elapsed,   setElapsed]     = useState(0)
  const intervalRef = useRef(null)
  const startRef    = useRef(null)

  const start = useCallback(() => {
    startRef.current = Date.now()
    setIsRunning(true)
  }, [])

  const pause  = useCallback(() => setIsRunning(false), [])
  const reset  = useCallback(() => { setRemaining(totalSeconds); setElapsed(0); setIsRunning(false) }, [totalSeconds])

  useEffect(() => {
    if (!isRunning) { clearInterval(intervalRef.current); return }
    intervalRef.current = setInterval(() => {
      setRemaining(prev => {
        if (prev <= 1) { clearInterval(intervalRef.current); setIsRunning(false); onExpire?.(); return 0 }
        return prev - 1
      })
      setElapsed(e => e + 1)
    }, 1000)
    return () => clearInterval(intervalRef.current)
  }, [isRunning, onExpire])

  const format = (secs) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0')
    const s = (secs % 60).toString().padStart(2, '0')
    return `${m}:${s}`
  }

  const percent = Math.round(((totalSeconds - remaining) / totalSeconds) * 100)

  return { remaining, elapsed, isRunning, start, pause, reset, format, formatRemaining: format(remaining), percent }
}
