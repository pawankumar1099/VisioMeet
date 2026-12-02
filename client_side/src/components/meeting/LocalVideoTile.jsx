import { useContext, useEffect, useRef } from 'react'
import { MediaContext } from '../../context/MediaContext'
import styles from './VideoGrid.module.css'

const LocalVideoTile = ({ localVideoRef }) => {
    const { localStream, isMuted, isCameraOff } = useContext(MediaContext)  

    useEffect(() => {
        if (localVideoRef && localVideoRef.current && localStream) {
            localVideoRef.current.srcObject = localStream
        }
    }, [localStream, localVideoRef])

    return (
        <div className={styles.tile}>
            <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={styles.video}
                style={{transform : 'scaleX(-1)'}}
            />
            <span className={styles.nameBadge}>
                You {isMuted ? '🔇' : ''} {isCameraOff ? '🚫' : ''}
            </span>
        </div>
    )
}
export default LocalVideoTile