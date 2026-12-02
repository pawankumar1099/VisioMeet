import { useContext } from 'react'
import { useParams } from 'react-router-dom'
import { MeetingContext } from '../../context/MeetingContext'
import { MediaContext } from '../../context/MediaContext'
import { AuthContext } from '../../context/AuthContext'
import useWebRTC from '../../hooks/useWebRTC'
import LocalVideoTile from './LocalVideoTile'
import VideoTile from './VideoTile'
import styles from './VideoGrid.module.css'

function VideoGrid({ localVideoRef }) {
    const { roomCode } = useParams()
    const { socket, participants } = useContext(MeetingContext)
    const { localStream } = useContext(MediaContext)
    const { user } = useContext(AuthContext)
    const { remoteStreams, connectionStates } = useWebRTC(localStream, roomCode, socket)

    const otherParticipants = participants.filter(p => String(p.userId) !== String(user?.userId))

    const totalParticipants = 1 + otherParticipants.length;
    
    const cols = Math.ceil(Math.sqrt(totalParticipants));
    const rows = Math.ceil(totalParticipants / cols);

    return (
        <div 
            className={styles.grid}
            style={{ 
                '--cols': cols, 
                '--rows': rows 
            }}
        >
            <LocalVideoTile localVideoRef={localVideoRef} />

            {otherParticipants.map((participant) => {
                const remote = remoteStreams.find(rs => rs.userId === participant.userId)

                return (
                    <VideoTile
                        key={participant.userId}
                        stream={remote?.stream}
                        userName={participant.userName }
                        connectionState={connectionStates[participant.userId] || 'connecting'}
                    />
                )
            })}
        </div>
    )
}
export default VideoGrid