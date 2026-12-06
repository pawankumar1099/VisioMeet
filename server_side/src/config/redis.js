const { Redis } = require('@upstash/redis')
const { UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN } = require('./env')

const redisClient = new Redis({
    url: UPSTASH_REDIS_REST_URL,
    token: UPSTASH_REDIS_REST_TOKEN
})

const connectRedis = async () => {
    try {
        await redisClient.ping()
        console.log('Upstash Redis connected successfully')
    } catch (err) {
        console.error('Upstash Redis connection failed:', err.message)
        process.exit(1)
    }
}

module.exports = {redisClient, connectRedis}
