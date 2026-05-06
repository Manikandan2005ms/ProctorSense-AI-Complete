import { useEffect, useRef, useCallback } from 'react'
import api from '../utils/api'
import { captureScreenshot, base64ToFile, classifyContext, detectApp, getScreenTitle } from '../utils/proctoring'

export const useProctor = ({ sessionId, enabled = true, onViolation }) => {
  const blurTime   = useRef(null)
  const violations = useRef([])

  const logViolation = useCallback(async (eventType, extra = {}) => {
    if (!enabled || !sessionId) return

    const { duration = 0, appDetected = '', category } = extra
    const cat = category || classifyContext(appDetected)

    // Capture screenshot on suspicious/cheating events
    let screenshotFile = null
    if (cat !== 'personal') {
      const b64 = await captureScreenshot()
      if (b64) screenshotFile = base64ToFile(b64)
    }

    const formData = new FormData()
    formData.append('sessionId',  sessionId)
    formData.append('eventType',  eventType)
    formData.append('appDetected', appDetected)
    formData.append('category',   cat)
    formData.append('duration',   String(Math.round(duration)))
    if (screenshotFile) formData.append('screenshot', screenshotFile)

    try {
      const { data } = await api.post('/violations', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      violations.current.push(data.violation)
      onViolation?.(data.violation, data.riskScore)
    } catch (err) {
      console.warn('Violation log failed:', err.message)
    }
  }, [sessionId, enabled, onViolation])

  useEffect(() => {
    if (!enabled) return

    const onBlur = () => { blurTime.current = Date.now() }

    const onFocus = () => {
      if (!blurTime.current) return
      const duration = Math.round((Date.now() - blurTime.current) / 1000)
      blurTime.current = null
      const app = document.hidden ? getScreenTitle() : (document.title || getScreenTitle())
      logViolation('tab_switch', { duration, appDetected: detectApp(app) || app, category: classifyContext(app) })
    }

    const onVisibility = () => {
      if (document.hidden) {
        blurTime.current = Date.now()
        // Take an immediate screenshot when hidden since we are now sharing the entire screen
        const app = getScreenTitle()
        logViolation('tab_switch', { duration: 0, appDetected: detectApp(app) || app, category: classifyContext(app) })
      } else {
        if (!blurTime.current) return
        const duration = Math.round((Date.now() - blurTime.current) / 1000)
        blurTime.current = null
        logViolation('tab_switch', { duration })
      }
    }

    const onFullscreenChange = () => {
      if (!document.fullscreenElement) {
        const duration = blurTime.current ? Math.round((Date.now() - blurTime.current) / 1000) : 0
        logViolation('fullscreen_exit', { duration, category: 'suspicious' })
      }
    }

    const onCopy  = () => logViolation('copy_paste', { category: 'suspicious' })
    const onPaste = () => logViolation('copy_paste', { category: 'suspicious' })
    const onContextMenu = (e) => { e.preventDefault(); logViolation('right_click', { category: 'personal' }) }

    window.addEventListener('blur',              onBlur)
    window.addEventListener('focus',             onFocus)
    document.addEventListener('visibilitychange', onVisibility)
    document.addEventListener('fullscreenchange', onFullscreenChange)
    document.addEventListener('copy',             onCopy)
    document.addEventListener('paste',            onPaste)
    document.addEventListener('contextmenu',      onContextMenu)

    return () => {
      window.removeEventListener('blur',              onBlur)
      window.removeEventListener('focus',             onFocus)
      document.removeEventListener('visibilitychange', onVisibility)
      document.removeEventListener('fullscreenchange', onFullscreenChange)
      document.removeEventListener('copy',             onCopy)
      document.removeEventListener('paste',            onPaste)
      document.removeEventListener('contextmenu',      onContextMenu)
    }
  }, [enabled, logViolation])

  return { violations: violations.current }
}
