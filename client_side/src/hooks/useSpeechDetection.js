import { useState, useEffect, useRef, useCallback } from 'react'

const KEYWORD_WINDOW_MS = 3000
const MIN_KEYWORD_LENGTH = 3

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all',
  'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day',
  'get', 'has', 'him', 'his', 'how', 'its', 'let', 'man',
  'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy',
  'did', 'she', 'use', 'may', 'say', 'each', 'which',
  'their', 'there', 'been', 'from', 'they', 'this', 'will',
  'with', 'have', 'that', 'what', 'when', 'your', 'said'
])

const useSpeechDetection = (isActive) => {
  const [recentKeywords, setRecentKeywords] = useState([])
  const [transcript, setTranscript] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [error, setError] = useState(null)

  const recognitionRef = useRef(null)
  const shouldRestartRef = useRef(false)
  const hasStartAttemptRef = useRef(false)
  const expiryTimerRef = useRef(null)

  const extractKeywords = useCallback((text) => (
    text
      .toLowerCase()
      .split(/\s+/)
      .map(word => word.replace(/[^a-z]/g, ''))
      .filter(word =>
        word.length >= MIN_KEYWORD_LENGTH &&
        !STOP_WORDS.has(word)
      )
  ), [])

  const addKeywords = useCallback((words) => {
    if (words.length === 0) return

    const detectedAt = Date.now()
    setRecentKeywords(prev => {
      const updated = [...prev]

      words.forEach(word => {
        const existingIndex = updated.findIndex(item => item.word === word)
        const keyword = { word, detectedAt }

        if (existingIndex >= 0) {
          updated[existingIndex] = keyword
        } else {
          updated.push(keyword)
        }
      })

      return updated
    })
  }, [])

  const stopListening = useCallback(() => {
    shouldRestartRef.current = false
    hasStartAttemptRef.current = false

    const recognition = recognitionRef.current
    recognitionRef.current = null

    if (recognition) {
      recognition.onstart = null
      recognition.onend = null
      recognition.onerror = null
      recognition.onresult = null

      try {
        recognition.stop()
      } catch (stopError) {
        if (stopError.name !== 'InvalidStateError') throw stopError
      }
    }

    setIsListening(false)
  }, [])

  const startListening = useCallback(() => {
    if (hasStartAttemptRef.current) return
    hasStartAttemptRef.current = true
    setError(null)

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition

    if (!SpeechRecognition) {
      shouldRestartRef.current = false
      setError('Speech recognition is not supported in this browser; gestures still work.')
      return
    }

    shouldRestartRef.current = true
    const recognition = new SpeechRecognition()
    recognitionRef.current = recognition
    recognition.continuous = true
    recognition.interimResults = true
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setIsListening(true)
      setError(null)
    }

    recognition.onend = () => {
      setIsListening(false)

      if (!shouldRestartRef.current || recognitionRef.current !== recognition) return

      try {
        recognition.start()
      } catch (restartError) {
        shouldRestartRef.current = false
        recognitionRef.current = null
        setError(`Could not restart speech recognition: ${restartError.message}`)
      }
    }

    recognition.onerror = (event) => {
      setIsListening(false)
      if (event.error === 'no-speech') return

      shouldRestartRef.current = false
      recognitionRef.current = null

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setError('Speech recognition permission or service is blocked; gestures still work.')
      } else if (event.error === 'network') {
        setError('Browser speech service could not connect. Check your connection or browser settings; gestures still work.')
      } else if (event.error === 'audio-capture') {
        setError('No microphone is available to speech recognition; gestures still work.')
      } else {
        console.warn('[speech] Recognition error:', event.error)
        setError(`Speech recognition failed (${event.error}); gestures still work.`)
      }
    }

    recognition.onresult = (event) => {
      const transcriptParts = Array.from(event.results, result => result[0].transcript)

      for (let index = event.resultIndex; index < event.results.length; index++) {
        const result = event.results[index]
        if (result.isFinal) {
          addKeywords(extractKeywords(result[0].transcript))
        }
      }

      setTranscript(transcriptParts.join(' ').trim())
    }

    try {
      recognition.start()
    } catch (startError) {
      shouldRestartRef.current = false
      recognitionRef.current = null
      setIsListening(false)
      setError(`Failed to start speech recognition: ${startError.message}`)
    }
  }, [addKeywords, extractKeywords])

  const expireOldKeywords = useCallback(() => {
    const cutoff = Date.now() - KEYWORD_WINDOW_MS
    setRecentKeywords(prev => prev.filter(keyword => keyword.detectedAt > cutoff))
  }, [])

  useEffect(() => {
    if (!isActive) {
      stopListening()
      if (expiryTimerRef.current) {
        clearInterval(expiryTimerRef.current)
        expiryTimerRef.current = null
      }

      setRecentKeywords([])
      setTranscript('')
      setError(null)
      return
    }

    startListening()
    expiryTimerRef.current = setInterval(expireOldKeywords, 500)

    return () => {
      stopListening()
      if (expiryTimerRef.current) {
        clearInterval(expiryTimerRef.current)
        expiryTimerRef.current = null
      }
    }
  }, [isActive, startListening, stopListening, expireOldKeywords])

  const lastKeyword = recentKeywords.reduce((latest, keyword) =>
    !latest || keyword.detectedAt >= latest.detectedAt ? keyword : latest
  , null)?.word ?? null

  return {
    recentKeywords,
    lastKeyword,
    transcript,
    isListening,
    error,
    startListening,
    stopListening
  }
}

export default useSpeechDetection
