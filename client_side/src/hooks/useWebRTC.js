import { useEffect, useRef, useState } from "react"
import {SOCKET_EVENTS} from '../utils/constants'

const ICE_SERVERS = {
    iceServers: [
        {urls: 'stun:stun.l.google.com:19302'},
        {urls: 'stun:stun1.l.google.com:19302'}
    ]
}

const useWebRTC = (localStream, roomCode, socket) => {
    const peerConnections = useRef({})
    const pendingIceCandidates = useRef({})
    const [remoteStreams, setRemoteStreams] = useState([])
    const[connectionStates, setConnectionStates] = useState({})

    const queueIceCandidate = (userId, candidate) => {
        const key = String(userId)
        pendingIceCandidates.current[key] = [
            ...(pendingIceCandidates.current[key] || []),
            candidate
        ]
    }

    const flushIceCandidates = async (userId, pc) => {
        const key = String(userId)
        const candidates = pendingIceCandidates.current[key] || []
        delete pendingIceCandidates.current[key]

        for (const candidate of candidates) {
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate))
            } catch (err) {
                console.warn('Failed to add queued ICE candidate:', err)
            }
        }
    }

    const createPeerConnection = (userId, userName) => {
        const pc = new RTCPeerConnection(ICE_SERVERS)

        pc.onconnectionstatechange = () => {
            setConnectionStates(prev => ({
                ...prev,
                [userId]: pc.connectionState
            }))

            if(pc.connectionState == 'failed' || pc.connectionState == 'closed') {
                cleanupPeerConnection(userId)
            }
        }
        pc.onicecandidate = (event) => {
            if(event.candidate && socket) {
                socket.emit(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, {
                    toUserId: userId,
                    candidate: event.candidate
                })
            }
        }
        pc.ontrack = (event) => {
            const remoteStream = event.streams[0]

            setRemoteStreams(prev => {
                const existing = prev.find(s => s.userId === userId)
                if(existing){
                    return prev.map(s => s.userId === userId ? {...s, stream: remoteStream} : s)
                }
                return [...prev, {userId, userName, stream: remoteStream}]
            })
        }

        if(localStream) {
            localStream.getTracks().forEach(track => {
                pc.addTrack(track, localStream)
            })
        }

        peerConnections.current[userId] = pc
        return pc
    }
    
    const cleanupPeerConnection = (userId) => {
        const pc = peerConnections.current[userId]
        if(pc) {
            pc.close()
            delete peerConnections.current[userId]
        }
        delete pendingIceCandidates.current[String(userId)]

        setRemoteStreams(prev => prev.filter(s => s.userId !== userId))

        setConnectionStates(prev => {
            const next = {...prev}
            delete next[userId]
            return next
        })
    }

    useEffect(() => {
        if(!socket || !localStream) return 

        const handleRoomParticipants = async ({participants}) => {
            for(const participant of participants) {
                if(String(participant.userId) === String(socket.userId)) continue

                const pc = createPeerConnection(participant.userId, participant.userName)

                const offer = await pc.createOffer()

                await pc.setLocalDescription(offer)
                socket.emit(SOCKET_EVENTS.WEBRTC_OFFER, {
                    toUserId: participant.userId,
                    sdp: offer
                })
            }
        }
        const handleUserJoined = ({ userId, userName }) => {
            createPeerConnection(userId, userName)
        }
        const handleUserLeft = ({userId})  => {
            cleanupPeerConnection(userId)
        }
        const handleOffer = async ({fromUserId, sdp}) => {
            let pc = peerConnections.current[fromUserId]
            if(!pc) {
                pc = createPeerConnection(fromUserId, 'Shaktimaan')
            }

            await pc.setRemoteDescription(new RTCSessionDescription(sdp))
            await flushIceCandidates(fromUserId, pc)

            const answer = await pc.createAnswer()
            await pc.setLocalDescription(answer)
            socket.emit(SOCKET_EVENTS.WEBRTC_ANSWER, {
                toUserId: fromUserId,
                sdp: answer
            })
        }
        const handleAnswer = async ({fromUserId, sdp}) => {
            const pc = peerConnections.current[fromUserId]
            if(!pc) return 
            await pc.setRemoteDescription(new RTCSessionDescription(sdp))
            await flushIceCandidates(fromUserId, pc)
        }

        const handleIceCandidate = async ({ fromUserId, candidate}) => {
            const pc = peerConnections.current[fromUserId]
            if(!pc || !pc.remoteDescription) {
                queueIceCandidate(fromUserId, candidate)
                return
            }
            try {
                await pc.addIceCandidate(new RTCIceCandidate(candidate))
            }catch(err) {
                console.warn('Failed to add ICE candidate:', err)
            }
        }
        const handleMeetingEnded = () => {
            Object.keys(peerConnections.current).forEach(userId => {
                cleanupPeerConnection(userId)
            })
        }
        socket.on(SOCKET_EVENTS.ROOM_PARTICIPANTS, handleRoomParticipants)
        socket.on(SOCKET_EVENTS.ROOM_USER_JOINED, handleUserJoined)
        socket.on(SOCKET_EVENTS.ROOM_USER_LEFT, handleUserLeft)
        socket.on(SOCKET_EVENTS.WEBRTC_OFFER, handleOffer)
        socket.on(SOCKET_EVENTS.WEBRTC_ANSWER, handleAnswer)
        socket.on(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, handleIceCandidate)
        socket.on(SOCKET_EVENTS.MEETING_ENDED, handleMeetingEnded)

        return () => {
        socket.off(SOCKET_EVENTS.ROOM_PARTICIPANTS, handleRoomParticipants)
        socket.off(SOCKET_EVENTS.ROOM_USER_JOINED, handleUserJoined)
        socket.off(SOCKET_EVENTS.ROOM_USER_LEFT, handleUserLeft)
        socket.off(SOCKET_EVENTS.WEBRTC_OFFER, handleOffer)
        socket.off(SOCKET_EVENTS.WEBRTC_ANSWER, handleAnswer)
        socket.off(SOCKET_EVENTS.WEBRTC_ICE_CANDIDATE, handleIceCandidate)
        socket.off(SOCKET_EVENTS.MEETING_ENDED, handleMeetingEnded)
            
        Object.keys(peerConnections.current).forEach(userId => {
            peerConnections.current[userId].close()
        })
        peerConnections.current = {}
    }
}, [socket, localStream, roomCode])


    return {remoteStreams, connectionStates}
    }

export default useWebRTC