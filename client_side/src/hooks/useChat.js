import {useState, useEffect, useCallback} from 'react';
import {SOCKET_EVENTS} from '../utils/constants';

export const useChat = (socket, roomCode) => {
    const [messages, setMessages] = useState([])

    useEffect(() => {
        if (!socket) return
        const newMessage = (payload) => {
            setMessages((prev) => [...prev, payload])
        }
        socket.on(SOCKET_EVENTS.CHAT_NEW_MESSAGE, newMessage)
        return () => {
            socket.off(SOCKET_EVENTS.CHAT_NEW_MESSAGE, newMessage)
        }
    }, [socket])

    const sendMessage = useCallback((content) => {
        if (socket && roomCode) {
            socket.emit(SOCKET_EVENTS.CHAT_SEND_MESSAGE, { roomCode, content })
        }
    }, [socket, roomCode])

    return {
        messages,
        sendMessage,
    }
}