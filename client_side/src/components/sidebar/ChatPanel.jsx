import React, { useContext, useEffect, useState  , useRef} from 'react'
import { MeetingContext } from '../../context/MeetingContext'
import styles from './ChatPanel.module.css'
import { useAuth } from '../../hooks/useAuth'
import { useChat } from '../../hooks/useChat'

const ChatPanel = () => {
    const {socket , roomCode} = useContext(MeetingContext)
    const {user}= useAuth()
    const {messages , sendMessage} = useChat(socket, roomCode)
    const [input , setInput] = useState('')
    const lastText = useRef(null)

    useEffect(()=>{
        lastText.current?.scrollIntoView({behavior: "smooth"}) //khud hi scroll ho jaega
    },[messages])

    const handleSend = (e) => {
        e.preventDefault()
        if (!input.trim() || !socket) return;
        sendMessage(input)
        setInput('')
    }
    return (
        <div className={styles.main}>
            <div className={styles.textArea}> 
                {messages.map((msg , idx)=>{
                        const isMe = msg.senderId === user?.userId
                        return(
                            <div key={idx} className={`${styles.msgs} ${isMe ? styles.myMsg : ''}`}>
                                <div className={styles.sender}>{isMe ? 'You' : msg.senderName}</div>
                                <div className={styles.text}>{msg.content}</div>
                            </div>
                        )
                    })
                }
                <div ref={lastText}></div>
            </div>
            <form onSubmit={handleSend} className={styles.form}>
                <input type="text"
                value={input}
                placeholder="Type here..."
                onChange={(e)=> setInput(e.target.value)}
                className={styles.input}
                 />
                 <button type='submit' className={styles.btn}>Send</button>
            </form>
        </div>
    )
}

export default ChatPanel