import { useEffect, useContext, useState, useRef } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { MeetingContext } from '../context/MeetingContext'
import { MediaContext } from '../context/MediaContext'
import ControlBar from "../components/meeting/ControlBar"
import VideoGrid from "../components/meeting/VideoGrid"
import AgendaModal from "../components/meeting/AgendaModal"
import styles from './MeetingRoomPage.module.css'
import Sidebar from '../components/sidebar/Sidebar'
import useGestureDetection from '../hooks/useGestureDetection'
import useSpeechDetection from '../hooks/useSpeechDetection'
import useMagicTrigger from '../hooks/useMagicTrigger'
import OverlayCanvas from '../components/meeting/OverlayCanvas'
import { getAssetMap } from '../services/magicService'
import { useAuth } from '../hooks/useAuth'
import { MAGIC_EVENTS } from '../utils/constants'

function MeetingRoomPage() {
    const { roomCode } = useParams()
    const navigate = useNavigate()
    const { joinMeeting, leaveMeeting, meetEnded, setMeetEnded, error, saveAgenda, agenda, socket } = useContext(MeetingContext)
    const location = useLocation()
    const isHost = location.state?.isHost || false
    const { token } = useAuth()

    const { localStream } = useContext(MediaContext)
    const [activeTab, setActiveTab] = useState('chat')
    const [initialAgenda, setInitialAgenda] = useState(!isHost) //boolean hai
    const leaveMeetingRef = useRef(leaveMeeting)
    leaveMeetingRef.current = leaveMeeting

    // Phase 2--------------
    const localVideoRef = useRef(null)
    const [isActive, setIsActive] = useState(false)
    const [isModelLoading, setIsModelLoading] = useState(false)
    const [keywordAssetMap, setKeywordAssetMap] = useState({})

    const handleToggleMagic = async () => { //magic button ke liye
        if (!isActive) {
            startListening()
            setIsModelLoading(true)
            try {
                const assetMap = await getAssetMap(token)
                setKeywordAssetMap(assetMap)
                if (Object.keys(assetMap).length === 0) {
                    console.warn('Magic mode has no keyword graphics configured')
                }
                socket?.emit(MAGIC_EVENTS.MODE_STARTED, { roomCode })
                setIsActive(true)
            } catch (err) {
                stopListening()
                console.error("Failed to load asset map", err)
            } finally {
                setIsModelLoading(false)
            }
        } else {
            setIsActive(false)
            socket?.emit(MAGIC_EVENTS.MODE_STOPPED, { roomCode })
        }
    }

    const { gestureDetected, gestureCoordinates, gestureType, isModelLoaded } = useGestureDetection(localVideoRef, isActive)
    const {
        recentKeywords,
        transcript,
        isListening,
        error: speechError,
        startListening,
        stopListening
    } = useSpeechDetection(isActive)
    const { activeTriggers, dismissTrigger } = useMagicTrigger(gestureDetected, gestureCoordinates, gestureType,
        recentKeywords, roomCode, socket, keywordAssetMap, isListening, isActive)
    const latestMappedKeyword = recentKeywords.reduce((latest, candidate) => {
        const word = candidate.word.toLowerCase()
        const isFresh = Date.now() - candidate.detectedAt <= 3000

        if (!isFresh || !keywordAssetMap[word]) return latest
        return !latest || candidate.detectedAt > latest.detectedAt
            ? { word, detectedAt: candidate.detectedAt }
            : latest
    }, null)
    const transcriptStatus = transcript
        ? ` · "${transcript.slice(-50)}"${latestMappedKeyword ? ` → ${latestMappedKeyword.word} graphic` : ''}`
        : ''
    const magicStatus = speechError || (
        !isActive
            ? ''
            : isListening
                ? `${gestureDetected ? 'Gesture detected' : 'Point for a star or show an open palm for party'}${transcriptStatus}`
                : 'Starting speech recognition…'
    )

    useEffect(() => {
        if (isActive && isModelLoaded) {
            setIsModelLoading(false)
        }
    }, [isModelLoaded, isActive])
    //----------------------

    useEffect(() => {
        if (roomCode && localStream) {
            joinMeeting(roomCode)
        }
    }, [roomCode, localStream, joinMeeting])

    useEffect(() => {
        if (!roomCode) return

        return () => {
            leaveMeetingRef.current()
            setMeetEnded(false)
        }
    }, [roomCode, setMeetEnded])

    useEffect(() => {
        if (agenda) {
            setInitialAgenda(true)
        }
    }, [agenda])

    useEffect(() => {
        if (meetEnded || error) {
            navigate('/dashboard')
        }
    }, [meetEnded, error, navigate])

    const handleAgendaSubmit = (agendaText) => {
        saveAgenda(agendaText)
        setInitialAgenda(true)
    }

    return (
        <div className={styles.page}>
            {!initialAgenda && (<AgendaModal onSubmit={handleAgendaSubmit} />)}
            <div className={styles.mainArea}>
                <div className={styles.gridSection}>
                    <div className={styles.videobox}>
                        <VideoGrid localVideoRef={localVideoRef} />
                        <OverlayCanvas activeTriggers={activeTriggers} onDismiss={dismissTrigger} isHost={isHost} />
                    </div>
                    <ControlBar
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        isHost={isHost}
                        isMagicActive={isActive}
                        toggleMagicMode={handleToggleMagic}
                        isModelLoading={isModelLoading}
                        magicStatus={magicStatus}
                    />
                </div>
                <Sidebar activeTab={activeTab} />
            </div>
        </div>
    )
}
export default MeetingRoomPage;