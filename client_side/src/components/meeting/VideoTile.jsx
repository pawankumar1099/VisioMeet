import { useEffect, useRef } from 'react'
import styles from './VideoGrid.module.css'

const VideoTile = ({ stream, userName, connectionState }) => {
    const videoRef = useRef(null)

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream
        }
    }, [stream])

    return (
        <div className={styles.tile}>
            <video ref={videoRef}
            autoPlay
            playsInline
            className={styles.video} />
            <span className={styles.nameBadge}>
                {userName} {connectionState === 'connecting' && '(Connecting...)'}
            </span>
        </div>
    )
}
export default VideoTile