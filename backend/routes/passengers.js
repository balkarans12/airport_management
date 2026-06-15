const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET all passengers
router.get('/', async (req, res) => {
  try {
    // SQL Query: Select all passengers
    const sql = 'SELECT * FROM passengers';
    console.log('Executing SQL Query:', sql);
    
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching passengers:', error);
    res.status(500).json({ error: 'Error fetching passengers' });
  }
});

// GET passenger by ID
router.get('/:id', async (req, res) => {
  try {
    // SQL Query: Select passenger by ID
    const sql = 'SELECT * FROM passengers WHERE passenger_id = ?';
    console.log('Executing SQL Query:', sql, [req.params.id]);
    
    const [rows] = await pool.query(sql, [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Passenger not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching passenger:', error);
    res.status(500).json({ error: 'Error fetching passenger' });
  }
});

// GET passenger by passport number
router.get('/passport/:passportNo', async (req, res) => {
  try {
    // SQL Query: Select passenger by passport number
    const sql = 'SELECT * FROM passengers WHERE passport_no = ?';
    console.log('Executing SQL Query:', sql, [req.params.passportNo]);
    
    const [rows] = await pool.query(sql, [req.params.passportNo]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Passenger not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching passenger:', error);
    res.status(500).json({ error: 'Error fetching passenger' });
  }
});

// POST create new passenger
router.post('/', async (req, res) => {
  const { passenger_id, passport_no, full_name, email, phone, age, gender, country } = req.body;
  
  try {
    // SQL Query: Insert new passenger
    const sql = 'INSERT INTO passengers (passenger_id, passport_no, full_name, email, phone, age, gender, country) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    console.log('Executing SQL Query:', sql, [passenger_id, passport_no, full_name, email, phone, age, gender, country]);
    
    const [result] = await pool.query(sql, [passenger_id, passport_no, full_name, email, phone, age, gender, country]);
    res.status(201).json({ id: passenger_id, message: 'Passenger created successfully' });
  } catch (error) {
    console.error('Error creating passenger:', error);
    res.status(500).json({ error: 'Error creating passenger' });
  }
});

// PUT update passenger
router.put('/:id', async (req, res) => {
  const { passport_no, full_name, email, phone, age, gender, country } = req.body;
  
  try {
    // SQL Query: Update passenger
    const sql = 'UPDATE passengers SET passport_no = ?, full_name = ?, email = ?, phone = ?, age = ?, gender = ?, country = ? WHERE passenger_id = ?';
    console.log('Executing SQL Query:', sql, [passport_no, full_name, email, phone, age, gender, country, req.params.id]);
    
    const [result] = await pool.query(sql, [passport_no, full_name, email, phone, age, gender, country, req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Passenger not found' });
    }
    
    res.json({ message: 'Passenger updated successfully' });
  } catch (error) {
    console.error('Error updating passenger:', error);
    res.status(500).json({ error: 'Error updating passenger' });
  }
});

// DELETE passenger
router.delete('/:id', async (req, res) => {
  try {
    // SQL Query: Delete passenger
    const sql = 'DELETE FROM passengers WHERE passenger_id = ?';
    console.log('Executing SQL Query:', sql, [req.params.id]);
    
    const [result] = await pool.query(sql, [req.params.id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Passenger not found' });
    }
    
    res.json({ message: 'Passenger deleted successfully' });
  } catch (error) {
    console.error('Error deleting passenger:', error);
    res.status(500).json({ error: 'Error deleting passenger' });
  }
});

module.exports = router;
