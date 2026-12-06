const { pool } = require('../../config/db');

const createMeeting = async (hostId, title, roomCode) => {
    const query = `
        INSERT INTO meetings (host_id, title, room_code) 
        VALUES ($1, $2, $3)
        RETURNING id, title, room_code, host_id, status
    `;
    const result = await pool.query(query, [hostId, title, roomCode]);
    return result.rows[0];
};

const getMeetingByCode = async (roomCode) => {
    const query = `SELECT id, title, room_code, host_id, status FROM meetings WHERE room_code = $1`;
    const result = await pool.query(query, [roomCode]);
    return result.rows[0];
};

const getMeetingsByHostId = async (hostId) => {
    const query = `SELECT id, title, room_code, host_id, status FROM meetings WHERE host_id= $1 
    ORDER BY created_at DESC`
    const result = await pool.query(query, [hostId])
    return result.rows
}

const saveAgenda = async (roomCode, content, userId) => {
    const meetingRes = await pool.query('SELECT id FROM meetings WHERE room_code = $1', [roomCode]);
    if (!meetingRes.rows[0]) return null;
    const meetingId = meetingRes.rows[0].id;

    const existing = await pool.query('SELECT id FROM agendas WHERE meeting_id = $1', [meetingId]);
    if (existing.rows[0]) {
        const updateQuery = `
            UPDATE agendas 
            SET content = $1, last_updated_by = $2, updated_at = NOW()
            WHERE meeting_id = $3
            RETURNING content, updated_at, last_updated_by;
        `;
        const res = await pool.query(updateQuery, [content, userId, meetingId]);
        return res.rows[0];
    } else {
        const insertQuery = `
            INSERT INTO agendas (meeting_id, content, last_updated_by, updated_at)
            VALUES ($1, $2, $3, NOW())
            RETURNING content, updated_at, last_updated_by;
        `;
        const res = await pool.query(insertQuery, [meetingId, content, userId]);
        return res.rows[0];
    }
};

const getAgenda = async (roomCode) => {
    const query = `
        SELECT a.content, a.updated_at, u.name as updated_by_name 
        FROM agendas a 
        JOIN meetings m ON a.meeting_id = m.id 
        LEFT JOIN users u ON a.last_updated_by = u.id 
        WHERE m.room_code = $1
    `;
    const result = await pool.query(query, [roomCode]);
    return result.rows[0] || { content: '', updated_at: null, updated_by_name: null };
};

module.exports = {
    createMeeting,
    getMeetingByCode,
    getMeetingsByHostId,
    saveAgenda,
    getAgenda
};
