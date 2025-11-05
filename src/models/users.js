import pool from '../config/db.js';

const findEmail = (email) => {
  return pool.query('SELECT * FROM users WHERE email = $1', [email]);
};

const create = ({ username, email, password, role, avatar_url }) => {
  return pool.query(
    `INSERT INTO users (username, email, password, role, avatar_url)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, username, email, role, avatar_url, created_at, updated_at`,
    [username, email, password, role, avatar_url]
  );
};
const getAllUsers = () => {
  return pool.query(
    `SELECT id, username, email, role, avatar_url, created_at, updated_at 
     FROM users 
     ORDER BY created_at DESC`
  );
};

export { findEmail, create, getAllUsers };
