import { useState } from "react"
import styles from './AgendaModal.module.css'

function AgendaModal({ onSubmit }) { 
    const [agenda , setAgenda] = useState('')
    const [error , setError] = useState('')

    const handleSave = () => {
        setError('')
        if (!agenda.trim()) {
            setError('Meetting kyu kr rhe ho bhai.')
            return
        }
        onSubmit(agenda)
    }

    return (
        <div className={styles.overlay}>
            <div className={styles.main}>
                <h1 className={styles.title}>Meeting Agenda</h1>
                <p className={styles.subtitle}>Set the purpose for this meeting</p>
                <input 
                    className={styles.input}
                    onChange={(e)=> setAgenda(e.target.value)}
                    placeholder="Type agenda here"
                    maxLength={50}
                    value={agenda}
                />
                {error && <span className={styles.error}>{error}</span>}
                <button className={styles.btn} onClick={handleSave}>
                    Start Meeting
                </button>
            </div>
        </div>
    )
}

export default AgendaModal