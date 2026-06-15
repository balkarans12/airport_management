-- Create database
CREATE DATABASE IF NOT EXISTS delhi_airport_management;
USE delhi_airport_management;

-- Passengers table (primary entity)
CREATE TABLE passengers (
  passenger_id VARCHAR(10) PRIMARY KEY,
  passport_no VARCHAR(20) UNIQUE NOT NULL,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  age INT NOT NULL,
  gender ENUM('Male', 'Female', 'Other') NOT NULL,
  country VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Flights table (primary entity)
CREATE TABLE flights (
  flight_no VARCHAR(10) PRIMARY KEY,
  airline VARCHAR(50) NOT NULL,
  origin VARCHAR(50) NOT NULL,
  destination VARCHAR(50) NOT NULL,
  scheduled_departure DATETIME NOT NULL,
  scheduled_arrival DATETIME NOT NULL,
  aircraft_type VARCHAR(50) NOT NULL,
  gate VARCHAR(10),
  status ENUM('Scheduled', 'Boarding', 'Departed', 'Arrived', 'Delayed', 'Cancelled') NOT NULL DEFAULT 'Scheduled',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Passenger Preferences table (linked to passengers via passport_no)
CREATE TABLE passenger_preferences (
  preference_id INT AUTO_INCREMENT PRIMARY KEY,
  passport_no VARCHAR(20) NOT NULL,
  seat_type ENUM('Window', 'Aisle', 'Middle', 'Exit Row', 'Bulkhead') NOT NULL,
  window_preference BOOLEAN NOT NULL,
  aisle_preference BOOLEAN NOT NULL,
  meal_preference ENUM('Vegetarian', 'Non-Vegetarian', 'Vegan', 'Kosher', 'Halal', 'Diabetic', 'Gluten-Free', 'Low Sodium', 'No Preference') NOT NULL,
  class_preference ENUM('Economy', 'Premium Economy', 'Business', 'First Class', 'No Preference') NOT NULL,
  frequent_destinations TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (passport_no) REFERENCES passengers(passport_no) ON DELETE CASCADE,
  UNIQUE KEY (passport_no)
);

-- Travel History table (linked to passengers via passport_no and flights via flight_code)
CREATE TABLE travel_history (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  passport_no VARCHAR(20) NOT NULL,
  flight_code VARCHAR(10) NOT NULL,
  route VARCHAR(100) NOT NULL,
  travel_date DATE NOT NULL,
  seat_no VARCHAR(5) NOT NULL,
  class VARCHAR(20) NOT NULL,
  satisfaction DECIMAL(2,1),
  feedback TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (passport_no) REFERENCES passengers(passport_no) ON DELETE CASCADE,
  FOREIGN KEY (flight_code) REFERENCES flights(flight_no) ON DELETE CASCADE
);

-- Tickets table (links passengers and flights)
CREATE TABLE tickets (
  ticket_number VARCHAR(10) PRIMARY KEY,
  flight_no VARCHAR(10) NOT NULL,
  passport_no VARCHAR(20) NOT NULL,
  passenger_name VARCHAR(100) NOT NULL,
  source VARCHAR(50) NOT NULL,
  destination VARCHAR(50) NOT NULL,
  date_of_booking DATE NOT NULL,
  date_of_travel DATE NOT NULL,
  seat_no VARCHAR(5) NOT NULL,
  class VARCHAR(20) NOT NULL,
  last_date_of_cancellation DATE,
  status ENUM('Active', 'Completed', 'Cancelled') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (flight_no) REFERENCES flights(flight_no) ON DELETE CASCADE,
  FOREIGN KEY (passport_no) REFERENCES passengers(passport_no) ON DELETE CASCADE
);

-- Flight Passengers table (derived from tickets, but stored for quick access)
CREATE TABLE flight_passengers (
  id INT AUTO_INCREMENT PRIMARY KEY,
  flight_no VARCHAR(10) NOT NULL,
  passport_no VARCHAR(20) NOT NULL,
  passenger_name VARCHAR(100) NOT NULL,
  seat_no VARCHAR(5) NOT NULL,
  class VARCHAR(20) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (flight_no) REFERENCES flights(flight_no) ON DELETE CASCADE,
  FOREIGN KEY (passport_no) REFERENCES passengers(passport_no) ON DELETE CASCADE,
  UNIQUE KEY (flight_no, passport_no)
);

