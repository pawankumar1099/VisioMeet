const fs = require('fs');
const path = require('path');
const { pool } = require('../src/config/db');

const schemaPath = path.join(__dirname, '..', 'schema.sql');

const setupDatabase = async () => {
    const schema = fs.readFileSync(schemaPath, 'utf8');

    if (!schema.trim()) {
        throw new Error(`Database schema is empty: ${schemaPath}`);
    }

    await pool.query(schema);
    console.log('Database schema applied successfully');
};

setupDatabase()
    .catch((error) => {
        console.error('Failed to apply database schema:', error.message);
        process.exitCode = 1;
    })
    .finally(() => pool.end());
