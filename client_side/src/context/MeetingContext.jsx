import {createContext, useState, useContext, useEffect, useCallback} from 'react'
import {AuthContext} from './AuthContext'
import useSocket from '../hooks/useSocket'
import {SOCKET_EVENTS} from '../utils/constants'
import {useAgenda } from '../hooks/useAgenda'

export const MeetingContext = createContext(null)

export const MeetingProvider = ({children}) => {
    const { user, token } = useContext(AuthContext)
    const { socket, isConnected, emit } = useSocket(token)

    const [roomCode, setRoomCode] = useState(null)
    const [participants, setParticipants] = useState([])
    const [meetEnded, setMeetEnded] = useState(false)
    const [error, setError] = useState(null)

    const { agenda, saveAgenda } = useAgenda(socket, roomCode)

    useEffect(() => {
        if (!socket || !user) return
        socket.userId = user.userId;

        const userJoined = (payload) => {
            console.log(`${payload.userName} aaiye`)
            setParticipants((prev) => {
                if (prev.find(p => String(p.userId) === String(payload.userId))) return prev;
                return [...prev, payload];
            })
        }
        const userLeft = (payload) => {
            console.log(`${payload.userName} tata bye bye`)
            setParticipants((prev) => prev.filter((p) => String(p.userId) !== String(payload.userId)))
        }
        const handleParticipants = (payload) => {
            console.log('kon kon hai:', payload)
            setParticipants(payload.participants || [])
        }
        const handleMediaState = (payload) => {
            console.log('kya change kiya:', payload)
            setParticipants((prev) => prev.map((p) =>
                String(p.userId) === String(payload.userId)
                    ? { ...p, isMuted: payload.isMuted, isCameraOff: payload.isCameraOff }
                    : p
            ))
        }
        const handleMeetingEnded = () => {
            console.log('Radhe Radhe')
            setMeetEnded(true)
        }
        const handleUnauthorized = (payload) => {
            console.error('Unauthorized:', payload.message)
            setError(payload.message)
        }

        socket.on(SOCKET_EVENTS.ROOM_USER_JOINED, userJoined)
        socket.on(SOCKET_EVENTS.ROOM_USER_LEFT, userLeft)
        socket.on(SOCKET_EVENTS.ROOM_PARTICIPANTS, handleParticipants)
        socket.on(SOCKET_EVENTS.MEDIA_STATE_CHANGED, handleMediaState)
        socket.on(SOCKET_EVENTS.MEETING_ENDED, handleMeetingEnded)
        socket.on(SOCKET_EVENTS.ERROR_UNAUTHORIZED, handleUnauthorized)

        return () => {
            socket.off(SOCKET_EVENTS.ROOM_USER_JOINED, userJoined)
            socket.off(SOCKET_EVENTS.ROOM_USER_LEFT, userLeft)
            socket.off(SOCKET_EVENTS.ROOM_PARTICIPANTS, handleParticipants)
            socket.off(SOCKET_EVENTS.MEDIA_STATE_CHANGED, handleMediaState)
            socket.off(SOCKET_EVENTS.MEETING_ENDED, handleMeetingEnded)
            socket.off(SOCKET_EVENTS.ERROR_UNAUTHORIZED, handleUnauthorized)
        }
    }, [socket, user])

    const joinMeeting = useCallback((code) => {
        setRoomCode(code)
        setMeetEnded(false)
        setError(null)
        if (socket && user) {
            emit(SOCKET_EVENTS.ROOM_JOIN, {
                roomCode: code,
                userId: user.userId,
                userName: user.name
            })
        }
    }, [socket, emit, user])

    const leaveMeeting = useCallback(() => {
        if (socket && roomCode && user) {
            emit(SOCKET_EVENTS.ROOM_LEAVE, {
                roomCode,
                userId: user.userId
            })
        }
        setRoomCode(null)
        setParticipants([])
        setMeetEnded(true)
    }, [socket, emit, roomCode, user])

    const value = {
        socket,
        isConnected,
        emit,
        roomCode,
        participants,
        meetEnded,
        setMeetEnded,
        error,
        joinMeeting,
        leaveMeeting,
        agenda,
        saveAgenda
    }

    return (
        <MeetingContext.Provider value={value}>
            {children}
        </MeetingContext.Provider>
    )
}
