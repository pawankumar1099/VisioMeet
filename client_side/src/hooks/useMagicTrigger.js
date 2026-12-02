

import { useState, useEffect, useRef, useCallback } from 'react'
import { MAGIC_EVENTS } from '../utils/constants'

const DEBOUNCE_MS = 1500
const KEYWORD_WINDOW_MS = 3000
const SPEECH_GRACE_MS = 1200

const useMagicTrigger = (
  gestureDetected,
  gestureCoordinates,
  gestureType,
  recentKeywords,
  roomCode,
  socket,
  keywordAssetMap,
  isListening,
  isMagicActive
) => {

  const [activeTriggers, setActiveTriggers] = useState([])

  const lastTriggerTimeRef = useRef(0)
  const triggeredGestureRef = useRef(null)
  const pendingFallbackRef = useRef(null)
  const pendingFallbackTypeRef = useRef(null)
  const latestGestureRef = useRef(null)

  latestGestureRef.current = {
    gestureDetected,
    gestureCoordinates,
    gestureType,
    isMagicActive
  }

  useEffect(() => {
    if (!socket) return

    const handleTrigger = ({ triggerId, keyword, assetUrl, assetType, x, y }) => {
      const newTrigger = {
        id: triggerId,
        keyword,
        assetUrl,
        assetType,
        x,
        y,
        triggeredAt: Date.now()
      }

      setActiveTriggers(prev => [...prev, newTrigger])
    }


    const handleDismiss = ({ triggerId }) => {

      setActiveTriggers(prev => prev.filter(t => t.id !== triggerId))
    }

    const handleModeStopped = () => {
      setActiveTriggers([])
    }

    socket.on(MAGIC_EVENTS.GRAPHIC_TRIGGER, handleTrigger)
    socket.on(MAGIC_EVENTS.GRAPHIC_DISMISS, handleDismiss)
    socket.on(MAGIC_EVENTS.MODE_STOPPED, handleModeStopped)

    return () => {
      socket.off(MAGIC_EVENTS.GRAPHIC_TRIGGER, handleTrigger)
      socket.off(MAGIC_EVENTS.GRAPHIC_DISMISS, handleDismiss)
      socket.off(MAGIC_EVENTS.MODE_STOPPED, handleModeStopped)
    }
  }, [socket])


  useEffect(() => {
    if (!gestureDetected) {
      if (pendingFallbackRef.current) {
        clearTimeout(pendingFallbackRef.current)
        pendingFallbackRef.current = null
        pendingFallbackTypeRef.current = null
      }
      triggeredGestureRef.current = null
      return
    }

    if (!isMagicActive || !gestureCoordinates) {
      if (pendingFallbackRef.current) {
        clearTimeout(pendingFallbackRef.current)
        pendingFallbackRef.current = null
        pendingFallbackTypeRef.current = null
      }
      return
    }

    if (pendingFallbackRef.current && pendingFallbackTypeRef.current !== gestureType) {
      clearTimeout(pendingFallbackRef.current)
      pendingFallbackRef.current = null
      pendingFallbackTypeRef.current = null
    }

    const spokenKeyword = recentKeywords.reduce((latest, candidate) => {
      const word = candidate.word.toLowerCase()
      const isFresh = Date.now() - candidate.detectedAt <= KEYWORD_WINDOW_MS

      if (!isFresh || !keywordAssetMap[word]) return latest
      return !latest || candidate.detectedAt > latest.detectedAt
        ? { word, detectedAt: candidate.detectedAt }
        : latest
    }, null)?.word
    const fallbackKeyword = gestureType === 'pointing'
      ? 'star'
      : gestureType === 'palm'
        ? 'party'
        : null

    const emitTrigger = (keyword, coordinates = gestureCoordinates) => {
      if (triggeredGestureRef.current === gestureType) return

      const asset = keywordAssetMap[keyword]
      if (!asset) return

      const now = Date.now()
      if (now - lastTriggerTimeRef.current < DEBOUNCE_MS || !socket) return

      const triggerId = `trigger-${now}-${Math.random().toFixed(4)}`

      socket.emit(MAGIC_EVENTS.GRAPHIC_TRIGGER, {
        roomCode,
        triggerId,
        keyword,
        assetUrl: asset.assetUrl,
        assetType: asset.assetType,
        x: coordinates.x,
        y: coordinates.y
      })

      triggeredGestureRef.current = gestureType
      lastTriggerTimeRef.current = now
    }

    if (spokenKeyword) {
      if (pendingFallbackRef.current) {
        clearTimeout(pendingFallbackRef.current)
        pendingFallbackRef.current = null
        pendingFallbackTypeRef.current = null
      }
      emitTrigger(spokenKeyword)
      return
    }

    if (!fallbackKeyword) return
    if (isListening && !pendingFallbackRef.current) {
      pendingFallbackTypeRef.current = gestureType
      pendingFallbackRef.current = setTimeout(() => {
        pendingFallbackRef.current = null
        pendingFallbackTypeRef.current = null
        const latestGesture = latestGestureRef.current
        if (
          latestGesture?.gestureDetected &&
          latestGesture.isMagicActive &&
          latestGesture.gestureType === gestureType &&
          latestGesture.gestureCoordinates
        ) {
          emitTrigger(fallbackKeyword, latestGesture.gestureCoordinates)
        }
      }, SPEECH_GRACE_MS)
      return
    }

    if (isListening) return

    if (pendingFallbackRef.current) {
      clearTimeout(pendingFallbackRef.current)
      pendingFallbackRef.current = null
      pendingFallbackTypeRef.current = null
    }
    emitTrigger(fallbackKeyword)
  }, [gestureDetected, gestureCoordinates, gestureType, recentKeywords, isListening, isMagicActive, keywordAssetMap, socket, roomCode])

  useEffect(() => () => {
    if (pendingFallbackRef.current) {
      clearTimeout(pendingFallbackRef.current)
    }
  }, [])


  const dismissTrigger = useCallback((triggerId) => {
    if (!socket) return

    socket.emit(MAGIC_EVENTS.GRAPHIC_DISMISS, {
      roomCode,
      triggerId
    })

  }, [socket, roomCode])

  return {
    activeTriggers,
    dismissTrigger
  }
}

export default useMagicTrigger