import { pool } from "../dbpool.js";

// THE MATCHING ALGORITHM
// Finds the best students for one company. Every line in WHERE is one rule.
export async function findStudentsFor(company) {
  const [students] = await pool.query(`
    SELECT s.userId
    FROM students s
    WHERE s.score IS NOT NULL
      AND s.language = ?
      AND s.cgpa >= ?
      AND s.userId IN (SELECT ss.studentId
                       FROM student_sectors ss, company_sectors cs
                       WHERE ss.sectorId = cs.sectorId AND cs.companyId = ?)
    ORDER BY s.departmentId IN (SELECT departmentId FROM company_departments WHERE companyId = ?) DESC,
             s.score DESC
    LIMIT ?`,
    [company.language, company.minCgpa, company.userId, company.userId, company.quota]
  );
  return students;
}

export async function addMatch(studentId, companyId) {
  await pool.query("INSERT INTO matches (studentId, companyId) VALUES (?, ?)", [studentId, companyId]);
}

export async function deleteMatch(studentId, companyId) {
  await pool.query("DELETE FROM matches WHERE studentId = ? AND companyId = ?", [studentId, companyId]);
}

export async function deleteAllMatches() {
  await pool.query("DELETE FROM matches");
}

export async function hasCommonSector(studentId, companyId) {
  const [rows] = await pool.query(
    `SELECT * FROM student_sectors ss, company_sectors cs
     WHERE ss.sectorId = cs.sectorId AND ss.studentId = ? AND cs.companyId = ?`,
    [studentId, companyId]
  );
  return rows.length > 0;
}

// Matched students of a company
export async function getMatchedStudents(companyId) {
  const [students] = await pool.query(
    `SELECT s.*, u.email, d.name AS departmentName
     FROM matches m, students s, users u, departments d
     WHERE s.userId = m.studentId AND u.id = s.userId AND d.id = s.departmentId
       AND m.companyId = ?`,
    [companyId]
  );
  return students;
}

// Matched companies of a student
export async function getMatchedCompanies(studentId) {
  const [companies] = await pool.query(
    `SELECT c.*, u.email
     FROM matches m, companies c, users u
     WHERE c.userId = m.companyId AND u.id = c.userId AND m.studentId = ?`,
    [studentId]
  );
  return companies;
}
