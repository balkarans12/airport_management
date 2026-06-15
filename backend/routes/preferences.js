const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET preferences by passport number
router.get('/:passportNo', async (req, res) => {
  try {
    // SQL Query: Select preferences by passport number
    const sql = 'SELECT * FROM passenger_preferences WHERE passport_no = ?';
    console.log('Executing SQL Query:', sql, [req.params.passportNo]);
    
    const [rows] = await pool.query(sql, [req.params.passportNo]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Preferences not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching preferences:', error);
    res.status(500).json({ error: 'Error fetching preferences' });
  }
});

// POST create or update preferences
router.post('/', async (req, res) => {
  const { 
    passport_no, seat_type, window_preference, aisle_preference,
    meal_preference, class_preference, frequent_destinations 
  } = req.body;
  
  try {
    // SQL Query: Check if preferences already exist
    const checkSql = 'SELECT * FROM passenger_preferences WHERE passport_no = ?';
    console.log('Executing SQL Query:', checkSql, [passport_no]);
    
    const [existingRows] = await pool.query(checkSql, [passport_no]);
    
    if (existingRows.length > 0) {
      // SQL Query: Update existing preferences
      const updateSql = 'UPDATE passenger_preferences SET seat_type = ?, window_preference = ?, aisle_preference = ?, meal_preference = ?, class_preference = ?, frequent_destinations = ? WHERE passport_no = ?';
      console.log('Executing SQL Query:', updateSql, [seat_type, window_preference, aisle_preference, meal_preference, class_preference, frequent_destinations, passport_no]);
      
      await pool.query(updateSql, [seat_type, window_preference, aisle_preference, meal_preference, class_preference, frequent_destinations, passport_no]);
      res.json({ message: 'Preferences updated successfully' });
    } else {
      // SQL Query: Create new preferences
      const insertSql = 'INSERT INTO passenger_preferences (passport_no, seat_type, window_preference, aisle_preference, meal_preference, class_preference, frequent_destinations) VALUES (?, ?, ?, ?, ?, ?, ?)';
      console.log('Executing SQL Query:', insertSql, [passport_no, seat_type, window_preference, aisle_preference, meal_preference, class_preference, frequent_destinations]);
      
      await pool.query(insertSql, [passport_no, seat_type, window_preference, aisle_preference, meal_preference, class_preference, frequent_destinations]);
      res.status(201).json({ message: 'Preferences created successfully' });
    }
  } catch (error) {
    console.error('Error saving preferences:', error);
    res.status(500).json({ error: 'Error saving preferences' });
  }
});

module.exports = router;
