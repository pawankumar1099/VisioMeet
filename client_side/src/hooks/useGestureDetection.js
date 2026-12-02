import { useState, useEffect, useRef } from 'react'

const useGestureDetection = (videoElement, isActive) => {
  const [gestureDetected, setGestureDetected] = useState(false)
  const [gestureCoordinates, setGestureCoordinates] = useState(null)
  const [gestureType, setGestureType] = useState(null)
  const [isModelLoaded, setIsModelLoaded] = useState(false)

  const handsRef = useRef(null)


  const isFingerExtended = (landmarks, tipIndex, pipIndex) => {
    return landmarks[tipIndex].y < landmarks[pipIndex].y
  }


  const classifyGesture = (landmarks) => {


    const indexExtended = isFingerExtended(landmarks, 8, 6)
    const middleExtended = isFingerExtended(landmarks, 12, 10)
    const ringExtended = isFingerExtended(landmarks, 16, 14)
    const pinkyExtended = isFingerExtended(landmarks, 20, 18)

    if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
      return {
        type: 'pointing',

        coordinates: {
          x: landmarks[8].x,
          y: landmarks[8].y
        }
      }
    }

  
    if (indexExtended && middleExtended && ringExtended && pinkyExtended) {
      return {
        type: 'palm',

        coordinates: {
          x: landmarks[9].x,
          y: landmarks[9].y
        }
      }
    }

   
    return { type: null, coordinates: null }
  }

  useEffect(() => {

    if (!isActive || !videoElement?.current) return

    let cancelled = false
    let frameRequestId = null

    const initializeMediaPipe = async () => {
      try {
        const handsModule = await import('@mediapipe/hands')
        const Hands = handsModule.Hands || handsModule.default?.Hands || window.Hands

        if (cancelled) return

        const hands = new Hands({
          locateFile: (file) => {
            return `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4/${file}`
          }
        })

        await hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.7,
          minTrackingConfidence: 0.5
        })

        if (cancelled) {
          await hands.close()
          return
        }

        hands.onResults((results) => {
          if (!results.multiHandLandmarks ||
              results.multiHandLandmarks.length === 0) {
            setGestureDetected(false)
            setGestureType(null)
            setGestureCoordinates(null)
            return
          }

          const landmarks = results.multiHandLandmarks[0]

          const { type, coordinates } = classifyGesture(landmarks)

          if (type && coordinates) {
            setGestureDetected(true)
            setGestureType(type)
            setGestureCoordinates(coordinates)
          } else {
            setGestureDetected(false)
            setGestureType(null)
            setGestureCoordinates(null)
          }
        })

        handsRef.current = hands

        const processFrame = async () => {
          if (cancelled) return

          const video = videoElement.current
          if (video?.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
            try {
              await hands.send({ image: video })
            } catch (error) {
              if (!cancelled) {
                console.error('[gesture] Failed to process camera frame:', error)
              }
            }
          }

          if (!cancelled) {
            frameRequestId = requestAnimationFrame(processFrame)
          }
        }

        void processFrame()
        setIsModelLoaded(true)
        console.log('[gesture] MediaPipe Hands initialized and running')
      } catch (err) {
        if (!cancelled) {
          console.error('[gesture] Failed to initialize MediaPipe:', err)
        }
      }
    }

    void initializeMediaPipe()

    return () => {
      cancelled = true

      if (frameRequestId !== null) {
        cancelAnimationFrame(frameRequestId)
      }

      if (handsRef.current) {
        handsRef.current.close()
        handsRef.current = null
      }

      setGestureDetected(false)
      setGestureType(null)
      setGestureCoordinates(null)
      setIsModelLoaded(false)
    }
  }, [isActive, videoElement])


  return {
    gestureDetected,
    gestureCoordinates,
    gestureType,
    isModelLoaded
  }
}

export default useGestureDetection