const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
});

(async () => {
  try {
    const connection = await pool.getConnection();
    console.log('Połączono z bazą danych MySQL');

    // Ustawienie is_logged_in = 0 dla wszystkich użytkowników
    await connection.query('UPDATE users SET is_logged_in = 0');
    console.log('Wszyscy użytkownicy zostali ustawieni jako wylogowani.');

    connection.release();
  } catch (err) {
    console.error('Błąd połączenia z bazą danych:', err.message);
  }
})();

module.exports = pool;
