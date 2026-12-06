import {io} from 'socket.io-client'
import {SOCKET_URL} from '../utils/constants'

let socket = null

export const initSocket = (token) => {
    if(socket && socket.connected) return socket

    socket = io(SOCKET_URL, {
        auth: {token},
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 7,
        reconnectionDelay: 1000
    })
    return socket
}

export const getSocket = () => socket
export const disconnectSocket = () => {
    if(socket) {
        socket.disconnect()
        socket = null 
    }
}