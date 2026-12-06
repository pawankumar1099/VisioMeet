const { pool } = require('../../config/db');

const getAllAssets = async () => {
    const query = `SELECT id, keyword, asset_url, asset_type, created_at FROM graphic_assets ORDER BY keyword ASC`;
    const result = await pool.query(query);
    return result.rows;
};

const getAssetByKeyword = async (keyword) => {
    const query = `SELECT id, keyword, asset_url, asset_type, created_at FROM graphic_assets WHERE LOWER(keyword) = LOWER($1)`;
    const result = await pool.query(query, [keyword]);
    return result.rows[0];
};

const createAsset = async (keyword, assetUrl, assetType) => {
    const query = `
        INSERT INTO graphic_assets (keyword, asset_url, asset_type)
        VALUES ($1, $2, $3)
        ON CONFLICT (keyword) DO UPDATE 
        SET asset_url = EXCLUDED.asset_url, asset_type = EXCLUDED.asset_type
        RETURNING id, keyword, asset_url, asset_type, created_at
    `;
    const result = await pool.query(query, [keyword, assetUrl, assetType]);
    return result.rows[0];
};

const logTriggerEvent = async (meetingId, userId, keyword, assetUrl, xCoordinate, yCoordinate) => {
    const query = `
        INSERT INTO meeting_triggers (meeting_id, triggered_by, keyword, asset_url, x_coordinate, y_coordinate, triggered_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW())
        RETURNING id, meeting_id, triggered_by, keyword, asset_url, x_coordinate, y_coordinate, triggered_at
    `;
    const result = await pool.query(query, [meetingId, userId, keyword, assetUrl, xCoordinate, yCoordinate]);
    return result.rows[0];
};

module.exports = {
    getAllAssets,
    getAssetByKeyword,
    createAsset,
    logTriggerEvent
};
