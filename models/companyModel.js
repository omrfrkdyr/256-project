import { pool } from "../dbpool.js";

const SELECT_COMPANIES = `
  SELECT c.*, u.email
  FROM companies c, users u
  WHERE u.id = c.userId`;

export async function getCompanies() {
  const [companies] = await pool.query(SELECT_COMPANIES + " ORDER BY c.name");
  return companies;
}

export async function getCompany(id) {
  const [rows] = await pool.query(SELECT_COMPANIES + " AND c.userId = ?", [id]);
  return rows[0];
}

export async function addCompany(userId, name, representative) {
  await pool.query(
    "INSERT INTO companies (userId, name, representative) VALUES (?, ?, ?)",
    [userId, name, representative]
  );
}

// Used by the admin
export async function updateCompany(id, name, representative, email) {
  await pool.query("UPDATE companies SET name = ?, representative = ? WHERE userId = ?", [name, representative, id]);
  await pool.query("UPDATE users SET email = ? WHERE id = ?", [email, id]);
}

// Used by the company
export async function updateProfile(id, name, representative, description, language, quota, minCgpa) {
  await pool.query(
    `UPDATE companies
     SET name = ?, representative = ?, description = ?, language = ?, quota = ?, minCgpa = ?
     WHERE userId = ?`,
    [name, representative, description, language, quota, minCgpa, id]
  );
}

// The company row is also deleted (ON DELETE CASCADE)
export async function deleteCompany(id) {
  await pool.query("DELETE FROM users WHERE id = ? AND role = 'company'", [id]);
}

export async function getCompanySectorIds(id) {
  const [rows] = await pool.query("SELECT sectorId FROM company_sectors WHERE companyId = ?", [id]);
  return rows.map((row) => row.sectorId);
}

export async function getCompanyDepartmentIds(id) {
  const [rows] = await pool.query("SELECT departmentId FROM company_departments WHERE companyId = ?", [id]);
  return rows.map((row) => row.departmentId);
}

export async function updatePreferences(id, sectorIds, departmentIds) {
  await pool.query("DELETE FROM company_sectors WHERE companyId = ?", [id]);
  for (const sectorId of sectorIds) {
    await pool.query("INSERT INTO company_sectors VALUES (?, ?)", [id, sectorId]);
  }

  await pool.query("DELETE FROM company_departments WHERE companyId = ?", [id]);
  for (const departmentId of departmentIds) {
    await pool.query("INSERT INTO company_departments VALUES (?, ?)", [id, departmentId]);
  }
}
