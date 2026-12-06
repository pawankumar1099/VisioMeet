import React from 'react'
import styles from './ControlBar.module.css'
import {useContext} from 'react'
import {useNavigate} from 'react-router-dom'
import {MeetingContext} from '../../context/MeetingContext'
import {MediaContext} from '../../context/MediaContext'
import MagicButton from './MagicButton'

function ControlBar({activeTab,setActiveTab, isHost, isMagicActive, toggleMagicMode, isModelLoading, magicStatus}) {
    const {leaveMeeting} = useContext(MeetingContext)
    const { isMuted, isCameraOff, toggleMute, toggleCamera} = useContext(MediaContext)
    const navigate = useNavigate()

    const handleLeave = () => {
        leaveMeeting()
        navigate(  '/dashboard')
    }

    return (
        <div className={styles.controlBar}>
            <button className={styles.Btn} title='Mic' onClick={toggleMute}>
                {isMuted ? '🔇' : '🎤'}
            </button>
            <button className={styles.Btn} title='Camera' onClick={toggleCamera}>
                {isCameraOff ? '🚫' : '📷'}
            </button>
            <button className={ styles.Btn}  title='Chat' onClick={() => setActiveTab('chat')}>👽</button>
            <button className={styles.Btn} title='Agenda' onClick={() => setActiveTab('agenda')}>📝</button>
            <button className={styles.Btn} title='Share' onClick={() => setActiveTab('share')}>🔗</button>     
            <MagicButton 
                isMagicActive={isMagicActive}
                onToggle={toggleMagicMode}
                isHost={isHost}
                isModelLoading={isModelLoading}
            />
            {isHost && magicStatus && (
                <span className={styles.magicStatus} role="status">{magicStatus}</span>
            )}
            <button className={styles.leaveBtn} title='Leave Meeting' onClick={handleLeave}>Leave🌻</button>
        </div>
    )
}
export default ControlBar