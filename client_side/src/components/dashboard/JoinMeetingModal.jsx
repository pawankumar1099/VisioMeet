import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {meetingsService} from '../../services/meetingService'
import {useAuth} from '../../hooks/useAuth'
import styles from './JoinMeetingModal.module.css'

function JoinMeetingModal(){
    const { token } = useAuth()
    const navigate = useNavigate()
    
    const [roomCode, setRoomCode] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const handleJoin = async () => {
        if (!roomCode.trim()) {
            setError('Please enter a room code')
            return
        }
        setIsLoading(true)
        setError('')
        try {
            await meetingsService.validateRoom(roomCode, token)
            navigate('/meeting/' + roomCode)
        } catch (err) {
            console.log(err)
            setError('Wrong Code')
            setIsLoading(false)
        }
    }

    return (
        <div className={styles.card}>
            <h3 className={styles.title}>Join a Meeting</h3>
            <p className={styles.description}>
                Enter a room code to join an existing meeting.
            </p>
            <p style={{ color: 'red' }}>{error}</p>
            <div className={styles.code}>
                <input 
                    type="text" 
                    placeholder="e.g. abc-defg" 
                    className={styles.input}
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                />
                <button className={styles.btn}
                    onClick={handleJoin}
                    disabled={isLoading}
                >
                    {isLoading ? 'Joining...' : 'Join'}
                </button>
            </div>
        </div>
    )
}
export default JoinMeetingModal