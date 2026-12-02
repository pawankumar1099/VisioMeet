import { useContext } from "react"
import ShareLinkPanel from "../meeting/ShareLinkPanel"
import AgendaPanel from "./AgendaPanel"
import ChatPanel from "./ChatPanel"
import { MeetingContext } from "../../context/MeetingContext"
import styles from './Sidebar.module.css'

function Sidebar({activeTab}) {
    const {agenda , roomCode} = useContext(MeetingContext)
    return(
        <div className={styles.sidebar}>
            <div className={styles.header}>
                <h3 className={styles.title}>Agenda : {agenda}</h3>
                <h4>RoomCode : {roomCode}</h4>
                <p className={styles.welcome}>Welcome to the meeting!</p>
            </div>   
            <div className={styles.content}>
                {activeTab==='chat' && <ChatPanel/>}
                {activeTab==='agenda' && <AgendaPanel/>}
                {activeTab==='share' && <ShareLinkPanel/>}
            </div>    
        </div>
    )
}
export default Sidebar