-- Run this in pgAdmin or psql to set up the database

CREATE DATABASE roxiler_db;

\c roxiler_db;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  address VARCHAR(400),
  role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user', 'store_owner')),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR(60) NOT NULL,
  email VARCHAR(255),
  address VARCHAR(400),
  owner_id INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ratings (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  store_id INTEGER REFERENCES stores(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, store_id)
);

-- Default admin user (password: Admin@123)
INSERT INTO users (name, email, password, address, role)
VALUES (
  'System Administrator Account',
  'admin@roxiler.com',
  '$2a$10$rqJ7QK8J1nPQY9M6RfGdreqEHijxDdqvj.UpJxdJ0FTvLjwz1uiH2',
  'Roxiler Systems HQ',
  'admin'
);