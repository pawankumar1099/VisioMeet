import { useState, useEffect, useRef} from 'react'

const useMediaDevices = () => {
    const [localStream, setLocalStream] = useState(null)

    const [isMuted, setIsMuted] = useState(false)
    const [isCameraOff, setIsCameraOff] = useState(false)
    const [error, setError] = useState(null)

    const streamRef = useRef(null)

    useEffect( () => {
        const getMedia = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                })
                setLocalStream(stream)
                streamRef.current = stream
            } catch (err) {
                if(err.name === 'NotAllowedError') {
                    setError('Camera and microphone access denied. Please allow access and refresh')
                }else if (err.name === 'NotFoundError') {
                    setError('No camera or microphone found')
                }else {
                    setError('Could not access camera or microphone')
                }
            }
        }
        getMedia()

        return () => {
            if(streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop())
            }
        }
    }, [])

    const toggleMute = () => {
        if(!streamRef.current) return 

        const audioTrack = streamRef.current.getAudioTracks()[0]
        if(!audioTrack) return 

        audioTrack.enabled = !audioTrack.enabled
        setIsMuted(!audioTrack.enabled)

    }
    const toggleCamera = () => {
        if(!streamRef.current) return
        const videoTrack = streamRef.current.getVideoTracks()[0]
        if(!videoTrack) return 

        videoTrack.enabled = !videoTrack.enabled
        setIsCameraOff(!videoTrack.enabled) 
    }

    return {
        localStream,
        isMuted,
        isCameraOff,
        toggleMute,
        toggleCamera,
        error
    }
}
export default useMediaDevices