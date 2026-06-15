const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET all passengers for a flight
router.get('/flight/:flightNo', async (req, res) => {
  try {
    // SQL Query: Get flight details
    const flightSql = 'SELECT * FROM flights WHERE flight_no = ?';
    console.log('Executing SQL Query:', flightSql, [req.params.flightNo]);
    
    const [flightRows] = await pool.query(flightSql, [req.params.flightNo]);
    
    if (flightRows.length === 0) {
      return res.status(404).json({ error: 'Flight not found' });
    }
    
    // SQL Query: Select passengers for a flight
    const passengersSql = 'SELECT * FROM flight_passengers WHERE flight_no = ?';
    console.log('Executing SQL Query:', passengersSql, [req.params.flightNo]);
    
    const [rows] = await pool.query(passengersSql, [req.params.flightNo]);
    
    res.json({
      flight: flightRows[0],
      totalPassengers: rows.length,
      passengers: rows
    });
  } catch (error) {
    console.error('Error fetching flight passengers:', error);
    res.status(500).json({ error: 'Error fetching flight passengers' });
  }
});

// POST add passenger to flight manually (usually done through ticket booking)
router.post('/', async (req, res) => {
  const { flight_no, passport_no, passenger_name, seat_no, class: passengerClass, phone } = req.body;
  
  try {
    // SQL Query: Insert passenger to flight
    const sql = 'INSERT INTO flight_passengers (flight_no, passport_no, passenger_name, seat_no, class, phone) VALUES (?, ?, ?, ?, ?, ?)';
    console.log('Executing SQL Query:', sql, [flight_no, passport_no, passenger_name, seat_no, passengerClass, phone]);
    
    await pool.query(sql, [flight_no, passport_no, passenger_name, seat_no, passengerClass, phone]);
    res.status(201).json({ message: 'Passenger added to flight successfully' });
  } catch (error) {
    console.error('Error adding passenger to flight:', error);
    res.status(500).json({ error: 'Error adding passenger to flight' });
  }
});

// DELETE remove passenger from flight
router.delete('/:flightNo/:passportNo', async (req, res) => {
  try {
    // SQL Query: Delete passenger from flight
    const sql = 'DELETE FROM flight_passengers WHERE flight_no = ? AND passport_no = ?';
    console.log('Executing SQL Query:', sql, [req.params.flightNo, req.params.passportNo]);
    
    const [result] = await pool.query(sql, [req.params.flightNo, req.params.passportNo]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Passenger not found on this flight' });
    }
    
    res.json({ message: 'Passenger removed from flight successfully' });
  } catch (error) {
    console.error('Error removing passenger from flight:', error);
    res.status(500).json({ error: 'Error removing passenger from flight' });
  }
});

module.exports = router;
