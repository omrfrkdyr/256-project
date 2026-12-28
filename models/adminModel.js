import { pool } from "../dbpool.js";

// ============ DEPARTMENTS ============
export async function getDepartments() {
  const [departments] = await pool.query("SELECT * FROM departments ORDER BY name");
  return departments;
}

export async function addDepartment(name) {
  await pool.query("INSERT INTO departments (name) VALUES (?)", [name]);
}

export async function updateDepartment(id, name) {
  await pool.query("UPDATE departments SET name = ? WHERE id = ?", [name, id]);
}

export async function deleteDepartment(id) {
  await pool.query("DELETE FROM departments WHERE id = ?", [id]);
}

// ============ SECTORS ============
export async function getSectors() {
  const [sectors] = await pool.query("SELECT * FROM sectors ORDER BY name");
  return sectors;
}

export async function addSector(name) {
  await pool.query("INSERT INTO sectors (name) VALUES (?)", [name]);
}

export async function updateSector(id, name) {
  await pool.query("UPDATE sectors SET name = ? WHERE id = ?", [name, id]);
}

export async function deleteSector(id) {
  await pool.query("DELETE FROM sectors WHERE id = ?", [id]);
}

// ============ SETTINGS (one row) ============
// isClosed is 1 if the deadline has passed
export async function getSettings() {
  const [rows] = await pool.query("SELECT *, CURDATE() > deadline AS isClosed FROM settings");
  return rows[0];
}

export async function updateDeadline(deadline) {
  await pool.query("UPDATE settings SET deadline = ?", [deadline]);
}

export async function updateFinalized(finalized) {
  await pool.query("UPDATE settings SET finalized = ?", [finalized]);
}

// ============ REPORTS ============
export async function getTotals() {
  const [rows] = await pool.query(`
    SELECT (SELECT COUNT(*) FROM students) AS students,
           (SELECT COUNT(*) FROM companies) AS companies,
           (SELECT COUNT(DISTINCT studentId) FROM matches) AS matchedStudents`);
  return rows[0];
}

export async function getQuotas() {
  const [rows] = await pool.query(`
    SELECT c.name, c.quota,
           (SELECT COUNT(*) FROM matches m WHERE m.companyId = c.userId) AS matched
    FROM companies c ORDER BY c.name`);
  return rows;
}

export async function getDepartmentStats() {
  const [rows] = await pool.query(`
    SELECT d.name,
           (SELECT COUNT(*) FROM students s WHERE s.departmentId = d.id) AS students
    FROM departments d ORDER BY d.name`);
  return rows;
}

export async function getSectorStats() {
  const [rows] = await pool.query(`
    SELECT sec.name,
           (SELECT COUNT(*) FROM student_sectors ss WHERE ss.sectorId = sec.id) AS students,
           (SELECT COUNT(*) FROM company_sectors cs WHERE cs.sectorId = sec.id) AS companies
    FROM sectors sec ORDER BY sec.name`);
  return rows;
}
