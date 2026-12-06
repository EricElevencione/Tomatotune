import { useCallback, useEffect, useRef } from 'react'
import alarmSound from '../assets/sounds/alarm.mp3'

export function useAlarm() {
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // 1. Initialize audio and cleanup when unmounting
  useEffect(() => {
    if (audioRef.current === null) {
      audioRef.current = new Audio(alarmSound)

      audioRef.current.loop = true
    }

    return () => {
      if (audioRef.current !== null) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
    }
  }, [])

  // 2. Play audio
  const start = useCallback((): void => {
    if (audioRef.current === null) return

    audioRef.current.play().catch((error) => {
      console.warn('Audio playback failed:', error)
    })
  }, [])

  // 3. Stop audio
  const stop = useCallback((): void => {
    if (audioRef.current === null) return

    audioRef.current.pause()
    audioRef.current.currentTime = 0
  }, [])

  // 4. Return only these two functions
  return { start, stop }
}
