const soap = require('soap');
const db = require('./db');

const service = {
  DataService: {
    DataPort: {


      avgPriceAll: async function () {
        const connection = await db.getConnection();
        try {
          // Ustaw poziom izolacji transakcji
          await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
          await connection.beginTransaction();

          // Wykonaj zapytanie w ramach transakcji
          const [results] = await connection.execute(
            'SELECT AVG(value) AS avgPrice FROM housing_prices WHERE flat_size = "ogółem"'
          );

          await connection.commit();

          const avgPrice = results[0]?.avgPrice || 0;
          return { avgPrice };
        } catch (err) {
          await connection.rollback();
          console.error('Błąd podczas pobierania średniej ceny:', err);
          return { avgPrice: 0 };
        } finally {
          connection.release();
        }
      },

      avgPriceTo40: async function () {
        const connection = await db.getConnection();
        try {
          // Ustaw poziom izolacji transakcji
          await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
          await connection.beginTransaction();

          // Wykonaj zapytanie w ramach transakcji
          const [results] = await connection.execute(
            'SELECT AVG(value) AS avgPrice FROM housing_prices WHERE flat_size = "do 40 m2"'
          );

          await connection.commit();

          const avgPrice = results[0]?.avgPrice || 0;
          return { avgPrice };
        } catch (err) {
          await connection.rollback();
          console.error('Błąd podczas pobierania średniej ceny:', err);
          return { avgPrice: 0 };
        } finally {
          connection.release();
        }
      },

      avgPriceFrom40To60: async function () {
        const connection = await db.getConnection();
        try {
          // Ustaw poziom izolacji transakcji
          await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
          await connection.beginTransaction();

          // Wykonaj zapytanie w ramach transakcji
          const [results] = await connection.execute(
            'SELECT AVG(value) AS avgPrice FROM housing_prices WHERE flat_size = "od 40,1 do 60 m2"'
          );

          await connection.commit();

          const avgPrice = results[0]?.avgPrice || 0;
          return { avgPrice };
        } catch (err) {
          await connection.rollback();
          console.error('Błąd podczas pobierania średniej ceny:', err);
          return { avgPrice: 0 };
        } finally {
          connection.release();
        }
      },

      avgPriceFrom60To80: async function () {
        const connection = await db.getConnection();
        try {
          // Ustaw poziom izolacji transakcji
          await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
          await connection.beginTransaction();

          // Wykonaj zapytanie w ramach transakcji
          const [results] = await connection.execute(
            'SELECT AVG(value) AS avgPrice FROM housing_prices WHERE flat_size = "od 60,1 do 80 m2"'
          );

          await connection.commit();

          const avgPrice = results[0]?.avgPrice || 0;
          return { avgPrice };
        } catch (err) {
          await connection.rollback();
          console.error('Błąd podczas pobierania średniej ceny:', err);
          return { avgPrice: 0 };
        } finally {
          connection.release();
        }
      },


      avgPriceOver80: async function () {
        const connection = await db.getConnection();
        try {
          // Ustaw poziom izolacji transakcji
          await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
          await connection.beginTransaction();

          // Wykonaj zapytanie w ramach transakcji
          const [results] = await connection.execute(
            'SELECT AVG(value) AS avgPrice FROM housing_prices WHERE flat_size = "od 80,1 m2"'
          );

          await connection.commit();

          const avgPrice = results[0]?.avgPrice || 0;
          return { avgPrice };
        } catch (err) {
          await connection.rollback();
          console.error('Błąd podczas pobierania średniej ceny:', err);
          return { avgPrice: 0 };
        } finally {
          connection.release();
        }
      },


      avgRateValueYear: async function (args) {
        const connection = await db.getConnection();
        try {
          // Walidacja wejścia
          if (!args || typeof args.year === 'undefined') {
            throw new Error('Year parameter is required');
          }
      
          const yearValue = parseInt(args.year, 10);
          if (isNaN(yearValue)) {
            throw new Error('Year must be a valid number');
          }
      
          // Dodatkowa walidacja zakresu roku
          const currentYear = new Date().getFullYear();
          if (yearValue < 1900 || yearValue > currentYear + 1) {
            throw new Error(`Year must be between 1900 and ${currentYear + 1}`);
          }
      
          await connection.query('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
          await connection.beginTransaction();
      
          const startDate = new Date(yearValue, 0, 1); // 1 stycznia
          const endDate = new Date(yearValue, 11, 31); // 31 grudnia
      
          const [results] = await connection.execute(
            'SELECT AVG(rate_value) AS avgRate FROM interest_rates WHERE date BETWEEN ? AND ?', 
            [startDate, endDate]
          );
      
          await connection.commit();
      
          const avgRate = results[0]?.avgRate || 0;
          return { avgRate };
        } catch (err) {
          await connection.rollback();
          console.error('Error while calculating average rate:', err.message);
          // Zwracamy bardziej szczegółowy komunikat błędu
          return { 
            avgRate: 0,
            error: err.message,
            status: 'ERROR'
          };
        } finally {
          connection.release();
        }
      }


    }
  }
};

module.exports = { service };

