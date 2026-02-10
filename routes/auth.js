const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET;

// REGISTER
router.post('/register', async (req, res) => {
    const { login, password } = req.body;
    try {
      // Sprawdź, czy użytkownik już istnieje
      const [existing] = await db.execute('SELECT id FROM users WHERE login = ?', [login]);
      if (existing.length > 0) {
        return res.status(400).json({ error: 'User with this login already exists' });
      }
  
      // Haszuj i zapisz użytkownika
      const hash = await bcrypt.hash(password, 10);
      await db.execute(
        'INSERT INTO users (login, password, is_logged_in) VALUES (?, ?, ?)',
        [login, hash, false]
      );
      res.status(201).json({ message: 'User registered successfully' });
    } catch (err) {
      res.status(500).json({ error: 'Registration failed', details: err.message });
    }
  });
  

// LOGIN
router.post('/login', async (req, res) => {
  const { login, password } = req.body; 
  try {
    const [rows] = await db.execute('SELECT * FROM users WHERE login = ?', [login]);
    const user = rows[0];
    if (!user) return res.status(401).json({ error: 'Invalid login or password' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid login or password' });

    // Update is_logged_in
    await db.execute('UPDATE users SET is_logged_in = ? WHERE id = ?', [true, user.id]);

    // Generate JWT
    const token = jwt.sign({ id: user.id, login: user.login }, JWT_SECRET, { expiresIn: '1h' });

    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

// LOGOUT
router.post('/logout', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Token missing' });

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    await db.execute('UPDATE users SET is_logged_in = ? WHERE id = ?', [false, decoded.id]);
    res.json({ message: 'Logout successful' });
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  } 
});

module.exports = router;
