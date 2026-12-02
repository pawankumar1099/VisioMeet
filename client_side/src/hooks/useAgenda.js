import {useState, useEffect, useCallback} from 'react'
import {SOCKET_EVENTS} from '../utils/constants'

export const useAgenda =(socket, roomCode)=> {
    const [agenda, setAgenda] = useState('')
    useEffect(() => {
        if (!socket || !roomCode) return
        const newAgenda= (payload) => {
            if (!payload) return
            // current => { agenda: { content: "..." } }
            //  updated => { content: "..." }
            const text = payload.agenda ? payload.agenda.content : payload.content
            setAgenda(text)
        }
        socket.on(SOCKET_EVENTS.AGENDA_UPDATED, newAgenda)
        socket.on(SOCKET_EVENTS.AGENDA_CURRENT, newAgenda)
        socket.emit(SOCKET_EVENTS.AGENDA_FETCH, { roomCode })
        return () => {
            socket.off(SOCKET_EVENTS.AGENDA_UPDATED, newAgenda)
            socket.off(SOCKET_EVENTS.AGENDA_CURRENT, newAgenda)
        }
    }, [socket, roomCode])

    const saveAgenda = useCallback((content) => {
        if (socket && roomCode) {
            setAgenda(content)
            socket.emit(SOCKET_EVENTS.AGENDA_SAVE, {roomCode, content})
        }
    }, [socket, roomCode])

    return {
        agenda,
        saveAgenda,
    }
}