const { redisClient } = require('../config/redis')
const ROOM_TTL_SECONDS = 3600
const addParticipant = async (roomCode, userId, data) => {
    const key = `room:${roomCode}`

    await redisClient.hset(key, { [userId]: data })

    await redisClient.expire(key, ROOM_TTL_SECONDS)
}

const removeParticipant = async (roomCode, userId) => {
    await redisClient.hdel(`room:${roomCode}`, userId)
}

const getParticipants = async (roomCode) => {
    const raw = await redisClient.hgetall(`room:${roomCode}`)

    if(!raw || Object.keys(raw).length == 0) return []

    return Object.entries(raw).map(([userId, participant]) => ({
        userId,
        ...participant
    }))
}

const updateParticipant = async (roomCode, userId, updates) => {
    const key = `room:${roomCode}`

    const existing = await redisClient.hget(key, userId)

    if(!existing) return

    const merged = {...existing, ...updates}

    await redisClient.hset(key, { [userId]: merged })
}

const deleteRoom = async (roomCode) => {
    await redisClient.del(`room:${roomCode}`)
}

const getSocketId = async (roomCode, userId) => {
    const raw = await redisClient.hget(`room:${roomCode}`, userId)
    if(!raw) return null
    return raw.socketId
}

module.exports = {
    addParticipant,
    removeParticipant,
    getParticipants,
    updateParticipant,
    deleteRoom,
    getSocketId
}