import {useEffect, useState, useCallback} from 'react'
import {getSocket, initSocket} from '../services/socketService'

const useSocket = (token) => {
    const [isConnected, setIsConnected] = useState(false)

    useEffect(() => {
        if(!token) return
        const socket = initSocket(token)

        if(!socket) return 
        const onConnect = () => setIsConnected(true)
        const onDisconnect = () => setIsConnected(false)

        socket.on('connect', onConnect)
        socket.on('disconnect', onDisconnect)

        if(socket.connected) setIsConnected(true)
        return () => {
            socket.off('connect', onConnect)
            socket.off('disconnect', onDisconnect)
        }
    }, [token])

    const socket = getSocket()
    const emit = useCallback((event, data) => {
        socket?.emit(event, data)
    }, [socket])

    return {
        socket, 
        isConnected,
        emit
    }
}

export default useSocket
