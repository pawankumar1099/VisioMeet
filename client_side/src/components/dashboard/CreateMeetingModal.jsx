import styles from './CreateMeetingModal.module.css'
import {useState} from 'react'
import {useNavigate} from 'react-router-dom'
import {meetingsService} from '../../services/meetingService'
import {useAuth} from '../../hooks/useAuth'

function CreateMeetingModal() {
    const { token } = useAuth()
    const navigate = useNavigate()
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')

    const handleMeeting = async () => {
        setIsLoading(true)
        setError('')
        try {
            const res = await meetingsService.createInstantMeeting(token)  
            navigate(`/meeting/${res.data.roomCode}`, { state: { isHost: true } })
        } catch (err) {
            console.log(err)
            setError('galat code hai')
            setIsLoading(false)
        }
    }
    return (
        <div className={styles.card}>
            <h3 className={styles.title}>Start a Meeting</h3>
            <p className={styles.description}>
                Create an instant meeting and invite others.
            </p>
            <p style={{ color: 'red' }}>{error}</p>
            <button className={styles.btn}
                onClick={handleMeeting}
                disabled={isLoading}
            >
                {isLoading ? 'Creating...' : 'Start Instant'}
            </button>
        </div>
    )
}
export default CreateMeetingModal