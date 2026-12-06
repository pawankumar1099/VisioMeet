import styles from './MeetingHistoryCard.module.css'
import { useEffect, useState } from 'react'
import { meetingsService } from '../../services/meetingService'
import { useAuth } from '../../hooks/useAuth'

const MeetingHistoryCard = () => {
  const { token } = useAuth()
  const [meetings, setMeetings] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!token) return

    const fetchHistory = async () => {
      setIsLoading(true)
      try {
        const res = await meetingsService.getMyMeetings(token)
        setMeetings(res.data || [])
        setIsLoading(false)
      } catch (err) {
        console.log(err)
        setError('Nhi mili history')
        setIsLoading(false)
      }
    }
    fetchHistory()
  }, [token])

  let message = ''
  if (error) {
    message = error
  } else if (isLoading) {
    message = 'Loading...'
  } else if (meetings.length === 0) {
    message = 'No past meetings yet.'
  }

  return (
    <div className={styles.card}>
      <h3 className={styles.title}>Meeting History</h3>
      <ul >
        {meetings.map((m, index) => (
          <li key={index} >
            {m.title} - Code: {m.roomCode}
          </li>
        ))}
      </ul>
      <p>{message}</p>
    </div>
  )
}

export default MeetingHistoryCard