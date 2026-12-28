import { pool } from "../dbpool.js";

export async function getUserByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  return rows[0];
}

export async function addUser(email, hashedPassword, role) {
  const [result] = await pool.query(
    "INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
    [email, hashedPassword, role]
  );
  return result.insertId;
}
