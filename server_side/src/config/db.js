const {Pool} = require('pg')
const {DATABASE_URL} = require('./env')

const pool= new Pool({
    connectionString: DATABASE_URL,
    connectionTimeoutMillis: 30000,
    ssl: {rejectUnauthorized: false}
})

const connectDB = async () => {
    try {
        await pool.query('SELECT 1')
        console.log('PostgreSQL connected successfully')
    } catch (err) {
        const details = {
            name: err && err.name,
            code: err && err.code,
            severity: err && err.severity,
            message: err && err.message
        }
        console.error('PostgreSQL connection failed:', details)
        process.exit(1)
    }
}

module.exports = {pool, connectDB}