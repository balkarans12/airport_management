const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET travel history by passport number
router.get('/:passportNo', async (req, res) => {
  try {
    // SQL Query: Select travel history by passport number
    const historySql = 'SELECT * FROM travel_history WHERE passport_no = ? ORDER BY travel_date DESC';
    console.log('Executing SQL Query:', historySql, [req.params.passportNo]);
    
    const [historyRows] = await pool.query(historySql, [req.params.passportNo]);
    
    // SQL Query: Get passenger details
    const passengerSql = 'SELECT * FROM passengers WHERE passport_no = ?';
    console.log('Executing SQL Query:', passengerSql, [req.params.passportNo]);
    
    const [passengerRows] = await pool.query(passengerSql, [req.params.passportNo]);
    
    if (passengerRows.length === 0) {
      return res.status(404).json({ error: 'Passenger not found' });
    }
    
    // Calculate statistics
    const totalFlights = historyRows.length;
    
    let avgSatisfaction = 0;
    if (totalFlights > 0) {
      const totalSatisfaction = historyRows.reduce((sum, row) => sum + (row.satisfaction || 0), 0);
      avgSatisfaction = (totalSatisfaction / totalFlights).toFixed(1);
    }
    
    // Find most frequent route
    const routeCounts = {};
    historyRows.forEach(row => {
      if (!routeCounts[row.route]) {
        routeCounts[row.route] = 0;
      }
      routeCounts[row.route]++;
    });
    
    let mostFrequentRoute = '';
    let maxCount = 0;
    for (const route in routeCounts) {
      if (routeCounts[route] > maxCount) {
        maxCount = routeCounts[route];
        mostFrequentRoute = route;
      }
    }
    
    // Find preferred class
    const classCounts = {};
    historyRows.forEach(row => {
      if (!classCounts[row.class]) {
        classCounts[row.class] = 0;
      }
      classCounts[row.class]++;
    });
    
    let preferredClass = '';
    maxCount = 0;
    for (const cls in classCounts) {
      if (classCounts[cls] > maxCount) {
        maxCount = classCounts[cls];
        preferredClass = cls;
      }
    }
    
    res.json({
      passenger: passengerRows[0],
      totalFlights,
      avgSatisfaction,
      mostFrequentRoute,
      preferredClass,
      history: historyRows
    });
  } catch (error) {
    console.error('Error fetching travel history:', error);
    res.status(500).json({ error: 'Error fetching travel history' });
  }
});

// POST add travel history entry
router.post('/', async (req, res) => {
  const { 
    passport_no, flight_code, route, travel_date, 
    seat_no, class: travelClass, satisfaction, feedback 
  } = req.body;
  
  try {
    // SQL Query: Insert travel history
    const sql = 'INSERT INTO travel_history (passport_no, flight_code, route, travel_date, seat_no, class, satisfaction, feedback) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
    console.log('Executing SQL Query:', sql, [passport_no, flight_code, route, travel_date, seat_no, travelClass, satisfaction, feedback]);
    
    await pool.query(sql, [passport_no, flight_code, route, travel_date, seat_no, travelClass, satisfaction, feedback]);
    res.status(201).json({ message: 'Travel history added successfully' });
  } catch (error) {
    console.error('Error adding travel history:', error);
    res.status(500).json({ error: 'Error adding travel history' });
  }
});

// PATCH update travel history (add satisfaction and feedback)
router.patch('/:historyId', async (req, res) => {
  const { satisfaction, feedback } = req.body;
  
  try {
    // SQL Query: Update travel history
    const sql = 'UPDATE travel_history SET satisfaction = ?, feedback = ? WHERE history_id = ?';
    console.log('Executing SQL Query:', sql, [satisfaction, feedback, req.params.historyId]);
    
    const [result] = await pool.query(sql, [satisfaction, feedback, req.params.historyId]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Travel history entry not found' });
    }
    
    res.json({ message: 'Travel history updated successfully' });
  } catch (error) {
    console.error('Error updating travel history:', error);
    res.status(500).json({ error: 'Error updating travel history' });
  }
});

module.exports = router;
