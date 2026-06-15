const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET all tickets
router.get('/', async (req, res) => {
  try {
    // SQL Query: Select all tickets
    const sql = 'SELECT * FROM tickets';
    console.log('Executing SQL Query:', sql);
    
    const [rows] = await pool.query(sql);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ error: 'Error fetching tickets' });
  }
});

// GET ticket by ticket number
router.get('/:ticketNumber', async (req, res) => {
  try {
    // SQL Query: Select ticket by ticket number
    const sql = 'SELECT * FROM tickets WHERE ticket_number = ?';
    console.log('Executing SQL Query:', sql, [req.params.ticketNumber]);
    
    const [rows] = await pool.query(sql, [req.params.ticketNumber]);
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    console.error('Error fetching ticket:', error);
    res.status(500).json({ error: 'Error fetching ticket' });
  }
});

// GET tickets by passport number
router.get('/passenger/:passportNo', async (req, res) => {
  try {
    // SQL Query: Select tickets by passport number
    const sql = 'SELECT * FROM tickets WHERE passport_no = ?';
    console.log('Executing SQL Query:', sql, [req.params.passportNo]);
    
    const [rows] = await pool.query(sql, [req.params.passportNo]);
    res.json(rows);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ error: 'Error fetching tickets' });
  }
});

// POST create new ticket
router.post('/', async (req, res) => {
  const { 
    ticket_number, flight_no, passport_no, passenger_name, 
    source, destination, date_of_booking, date_of_travel, 
    seat_no, class: ticketClass, last_date_of_cancellation, status 
  } = req.body;
  
  try {
    // Begin transaction
    await pool.query('START TRANSACTION');
    
    // SQL Query: Insert ticket
    const ticketSql = 'INSERT INTO tickets (ticket_number, flight_no, passport_no, passenger_name, source, destination, date_of_booking, date_of_travel, seat_no, class, last_date_of_cancellation, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    console.log('Executing SQL Query:', ticketSql, [ticket_number, flight_no, passport_no, passenger_name, source, destination, date_of_booking, date_of_travel, seat_no, ticketClass, last_date_of_cancellation, status]);
    
    await pool.query(ticketSql, [ticket_number, flight_no, passport_no, passenger_name, source, destination, date_of_booking, date_of_travel, seat_no, ticketClass, last_date_of_cancellation, status]);
    
    // SQL Query: Get passenger phone number
    const phoneSql = 'SELECT phone FROM passengers WHERE passport_no = ?';
    console.log('Executing SQL Query:', phoneSql, [passport_no]);
    
    const [phoneRows] = await pool.query(phoneSql, [passport_no]);
    
    if (phoneRows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Passenger not found' });
    }
    
    const phone = phoneRows[0].phone;
    
    // SQL Query: Add passenger to flight_passengers table
    const passengerSql = 'INSERT INTO flight_passengers (flight_no, passport_no, passenger_name, seat_no, class, phone) VALUES (?, ?, ?, ?, ?, ?)';
    console.log('Executing SQL Query:', passengerSql, [flight_no, passport_no, passenger_name, seat_no, ticketClass, phone]);
    
    await pool.query(passengerSql, [flight_no, passport_no, passenger_name, seat_no, ticketClass, phone]);
    
    // SQL Query: Create notification for booking confirmation
    const notifySql = 'INSERT INTO notifications (passport_no, flight_no, message) VALUES (?, ?, ?)';
    const message = `Your ticket ${ticket_number} for flight ${flight_no} from ${source} to ${destination} on ${date_of_travel} has been booked successfully.`;
    console.log('Executing SQL Query:', notifySql, [passport_no, flight_no, message]);
    
    await pool.query(notifySql, [passport_no, flight_no, message]);
    
    // Commit transaction
    await pool.query('COMMIT');
    
    res.status(201).json({ message: 'Ticket booked successfully' });
  } catch (error) {
    // Rollback transaction in case of error
    await pool.query('ROLLBACK');
    console.error('Error booking ticket:', error);
    res.status(500).json({ error: 'Error booking ticket' });
  }
});

// PATCH update ticket status (for cancellation)
router.patch('/:ticketNumber/status', async (req, res) => {
  const { status } = req.body;
  
  try {
    // Begin transaction
    await pool.query('START TRANSACTION');
    
    // SQL Query: Get ticket details
    const ticketSql = 'SELECT * FROM tickets WHERE ticket_number = ?';
    console.log('Executing SQL Query:', ticketSql, [req.params.ticketNumber]);
    
    const [ticketRows] = await pool.query(ticketSql, [req.params.ticketNumber]);
    
    if (ticketRows.length === 0) {
      await pool.query('ROLLBACK');
      return res.status(404).json({ error: 'Ticket not found' });
    }
    
    const ticket = ticketRows[0];
    
    // SQL Query: Update ticket status
    const updateSql = 'UPDATE tickets SET status = ? WHERE ticket_number = ?';
    console.log('Executing SQL Query:', updateSql, [status, req.params.ticketNumber]);
    
    await pool.query(updateSql, [status, req.params.ticketNumber]);
    
    // If cancelled, remove from flight_passengers
    if (status === 'Cancelled') {
      // SQL Query: Remove from flight_passengers
      const deleteSql = 'DELETE FROM flight_passengers WHERE flight_no = ? AND passport_no = ?';
      console.log('Executing SQL Query:', deleteSql, [ticket.flight_no, ticket.passport_no]);
      
      await pool.query(deleteSql, [ticket.flight_no, ticket.passport_no]);
      
      // SQL Query: Create notification for cancellation
      const notifySql = 'INSERT INTO notifications (passport_no, flight_no, message) VALUES (?, ?, ?)';
      const message = `Your ticket ${req.params.ticketNumber} for flight ${ticket.flight_no} has been cancelled.`;
      console.log('Executing SQL Query:', notifySql, [ticket.passport_no, ticket.flight_no, message]);
      
      await pool.query(notifySql, [ticket.passport_no, ticket.flight_no, message]);
    }
    
    // Commit transaction
    await pool.query('COMMIT');
    
    res.json({ message: 'Ticket status updated successfully' });
  } catch (error) {
    // Rollback transaction in case of error
    await pool.query('ROLLBACK');
    console.error('Error updating ticket status:', error);
    res.status(500).json({ error: 'Error updating ticket status' });
  }
});

module.exports = router;
