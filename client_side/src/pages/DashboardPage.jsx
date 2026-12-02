import CreateMeetingModal from "../components/dashboard/CreateMeetingModal"
import JoinMeetingModal from "../components/dashboard/JoinMeetingModal"
import MeetingHistoryCard from "../components/dashboard/MeetingHistoryCard"
import styles from './DashboardPage.module.css'
import {useAuth} from '../hooks/useAuth'
import {useNavigate} from 'react-router-dom'

function DashboardPage() {
    const {user, logout} = useAuth()
    const navigate = useNavigate()

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <div className={styles.page}>
        <header className={styles.nav}>
            <div className={styles.logo}>VisioMeet</div>
            <div className={styles.userInfo}>
                <span>Welcome {user?.name || 'User'}</span>
                <button className={styles.Btn} onClick={handleLogout}>Logout</button>
            </div>
        </header>
        <div className={styles.main}>
            <div className={styles.topRow}>
                <CreateMeetingModal />
                <JoinMeetingModal />
            </div>
            <MeetingHistoryCard />
        </div>
        </div>
    )
}
export default DashboardPage