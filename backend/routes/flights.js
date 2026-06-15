const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET all flights
router.get('/', async (req, res) => {
  try {
    // SQL Query: Select all flights
    const sql = 'SELECT * FROM flights';
    console.log('Executing SQL Query:', sql);
    
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching flights:', error);
    res.status(500).json({ error: 'Error fetching flights' });
  }
});

// GET flight by flight number
router.get('/:flightNo', async (req, res) => {
  try {
    // SQL Query: Select flight by flight number
    const sql = 'SELECT * FROM flights WHERE flight_no = ?';
    console.log('Executing SQL Query:', sql, [req.params.flightNo]);
    
    const [rows] = await pool.query(sql, [req.params.flightNo]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Flight not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching flight:', error);
    res.status(500).json({ error: 'Error fetching flight' });
  }
});

// POST create new flight
router.post('/', async (req, res) => {
  const { flight_no, airline, origin, destination, scheduled_departure, scheduled_arrival, aircraft_type, gate, status } = req.body;
  
  try {
    // SQL Query: Insert new flight
    const sql = 'INSERT INTO flights (flight_no, airline, origin, destination, scheduled_departure, scheduled_arrival, aircraft_type, gate, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)';
    console.log('Executing SQL Query:', sql, [flight_no, airline, origin, destination, scheduled_departure, scheduled_arrival, aircraft_type, gate, status]);
    
    const [result] = await pool.query(sql, [flight_no, airline, origin, destination, scheduled_departure, scheduled_arrival, aircraft_type, gate, status]);
    res.status(201).json({ message: 'Flight created successfully' });
  } catch (error) {
    console.error('Error creating flight:', error);
    res.status(500).json({ error: 'Error creating flight' });
  }
});

// PUT update flight
router.put('/:flightNo', async (req, res) => {
  const { airline, origin, destination, scheduled_departure, scheduled_arrival, aircraft_type, gate, status } = req.body;
  
  try {
    // SQL Query: Update flight
    const sql = 'UPDATE flights SET airline = ?, origin = ?, destination = ?, scheduled_departure = ?, scheduled_arrival = ?, aircraft_type = ?, gate = ?, status = ? WHERE flight_no = ?';
    console.log('Executing SQL Query:', sql, [airline, origin, destination, scheduled_departure, scheduled_arrival, aircraft_type, gate, status, req.params.flightNo]);
    
    const [result] = await pool.query(sql, [airline, origin, destination, scheduled_departure, scheduled_arrival, aircraft_type, gate, status, req.params.flightNo]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Flight not found' });
    }
    
    res.json({ message: 'Flight updated successfully' });
  } catch (error) {
    console.error('Error updating flight:', error);
    res.status(500).json({ error: 'Error updating flight' });
  }
});

// PATCH update flight status
router.patch('/:flightNo/status', async (req, res) => {
  const { status } = req.body;
  
  try {
    // Begin transaction
    await pool.query('START TRANSACTION');
    
    // SQL Query: Update flight status
    const updateSql = 'UPDATE flights SET status = ? WHERE flight_no = ?';
    console.log('Executing SQL Query:', updateSql, [status, req.params.flightNo]);
    
    const [result] = await pool.query(updateSql, [status, req.params.flightNo]);
    
    if (result.affectedRows === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Flight not found' });
    }
    
    // If status is Delayed or Cancelled, create notifications for passengers
    if (status === 'Delayed' || status === 'Cancelled') {
      // SQL Query: Get passengers for this flight
      const passengersSql = 'SELECT fp.passport_no, f.flight_no FROM flight_passengers fp JOIN flights f ON fp.flight_no = f.flight_no WHERE f.flight_no = ?';
      console.log('Executing SQL Query:', passengersSql, [req.params.flightNo]);
      
      const [passengers] = await pool.query(passengersSql, [req.params.flightNo]);
      
      const message = status === 'Delayed' 
        ? `Your flight ${req.params.flightNo} has been delayed.` 
        : `Your flight ${req.params.flightNo} has been cancelled.`;
      
      // Create notifications for each passenger
      for (const passenger of passengers) {
        // SQL Query: Insert notification
        const notifySql = 'INSERT INTO notifications (passport_no, flight_no, message) VALUES (?, ?, ?)';
        console.log('Executing SQL Query:', notifySql, [passenger.passport_no, req.params.flightNo, message]);
        
        await pool.query(notifySql, [passenger.passport_no, req.params.flightNo, message]);
      }
    }
    
    // Commit transaction
    await pool.query('COMMIT');
    
    res.json({ message: 'Flight status updated successfully' });
  } catch (error) {
    // Rollback transaction in case of error
    await pool.query('ROLLBACK');
    console.error('Error updating flight status:', error);
    res.status(500).json({ error: 'Error updating flight status' });
  }
});

// DELETE flight
router.delete('/:flightNo', async (req, res) => {
  try {
    // SQL Query: Delete flight
    const sql = 'DELETE FROM flights WHERE flight_no = ?';
    console.log('Executing SQL Query:', sql, [req.params.flightNo]);
    
    const [result] = await pool.query(sql, [req.params.flightNo]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Flight not found' });
    }
    
    res.json({ message: 'Flight deleted successfully' });
  } catch (error) {
    console.error('Error deleting flight:', error);
    res.status(500).json({ error: 'Error deleting flight' });
  }
});

module.exports = router;
