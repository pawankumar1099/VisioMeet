import { useContext, useState, useEffect } from 'react'
import styles from './AgendaPanel.module.css'
import { MeetingContext } from '../../context/MeetingContext'

function AgendaPanel() {
    const { agenda, saveAgenda } = useContext(MeetingContext)
    const [localAgenda, setLocalAgenda] = useState(agenda)
    
    useEffect(()=>{
        setLocalAgenda(agenda)
    },[agenda])

    const handleSave = () => {
        if (!localAgenda.trim()) return
        saveAgenda(localAgenda)
    }
    return (
        <div className={styles.main} >
            <h1 className={styles.title}>Meeting Agenda</h1>
            <p className={styles.subtitle}>Update Current Agenda </p>
            <input
                type='text'
                className={styles.input}
                value={localAgenda}
                onChange={(e) => setLocalAgenda(e.target.value)}
            />
            <button className={styles.btn} onClick={handleSave}>Update Agenda</button>
        </div>
    )
    }

export default AgendaPanel