const express = require('express');
const jwt = require('jsonwebtoken');
const db = require('../db');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

router.get('/flat_data', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token missing' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const userId = decoded.id;

        // Sprawdź, czy użytkownik jest zalogowany
        const [userRows] = await db.execute('SELECT is_logged_in FROM users WHERE id = ?', [userId]);
        const user = userRows[0];
        if (!user || !user.is_logged_in) {
            return res.status(401).json({ error: 'User not logged in' });
        }

        // Pobierz dane z bazy
        const connection = await db.getConnection();
        try {
            // Ustaw poziom izolacji transakcji
            await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
            await connection.beginTransaction();

            // Zapytanie w ramach transakcji
            const [rows] = await connection.execute('SELECT * FROM housing_prices');

            await connection.commit();
            return res.json(rows);
        } catch (err) {
            await connection.rollback();
            console.error('Error while downloading data:', err);
            return [];
        } finally {
            connection.release();
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch data', details: err.message });
    }
});

router.get('/rates_data', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token missing' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const userId = decoded.id;
        const login = decoded.login;

        // Sprawdź, czy użytkownik jest zalogowany
        const [userRows] = await db.execute('SELECT is_logged_in FROM users WHERE id = ?', [userId]);
        const user = userRows[0];
        if (!user || !user.is_logged_in) {
            return res.status(401).json({ error: 'User not logged in' });
        } else if(login != 'jankowalski' && login != 'stopy') {
            return res.status(401).json({ error: 'You are not allowed to access this data' });
        }

        // Pobierz dane z bazy
        const connection = await db.getConnection();
        try {
            // Ustaw poziom izolacji transakcji
            await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
            await connection.beginTransaction();

            // Zapytanie w ramach transakcji
            const [rows] = await connection.execute('SELECT * FROM interest_rates');

            await connection.commit();
            return res.json(rows);
        } catch (err) {
            await connection.rollback();
            console.error('Error while downloading data:', err);
            return [];
        } finally {
            connection.release();
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to fetch data', details: err.message });
    }
});

router.get('/flat_data/download', async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Token missing' });

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        const userId = decoded.id;

        // Sprawdź, czy użytkownik jest zalogowany
        const [userRows] = await db.execute('SELECT is_logged_in FROM users WHERE id = ?', [userId]);
        const user = userRows[0];
        if (!user || !user.is_logged_in) {
            return res.status(401).json({ error: 'User not logged in' });
        }

        // Pobierz dane z bazy w ramach transakcji
        const connection = await db.getConnection();
        try {
            await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
            await connection.beginTransaction();

            const [rows] = await connection.execute('SELECT * FROM housing_prices');

            await connection.commit();

            // Przygotuj plik JSON do pobrania
            const jsonData = JSON.stringify(rows, null, 2); // sformatowany JSON
            res.setHeader('Content-Type', 'application/json');
            res.setHeader('Content-Disposition', 'attachment; filename="housing_prices.json"');
            res.send(jsonData);
        } catch (err) {
            await connection.rollback();
            console.error('Error while downloading data:', err);
            res.status(500).json({ error: 'Failed to fetch data', details: err.message });
        } finally {
            connection.release();
        }
    } catch (err) {
        res.status(500).json({ error: 'Failed to authenticate user', details: err.message });
    }
});


module.exports = router;
