import { pool } from "../dbpool.js";

const SELECT_STUDENTS = `
  SELECT s.*, u.email, d.name AS departmentName
  FROM students s, users u, departments d
  WHERE u.id = s.userId AND d.id = s.departmentId`;

export async function getStudents() {
  const [students] = await pool.query(SELECT_STUDENTS + " ORDER BY s.name");
  return students;
}

export async function getStudent(id) {
  const [rows] = await pool.query(SELECT_STUDENTS + " AND s.userId = ?", [id]);
  return rows[0];
}

export async function getStudentByNo(studentNo) {
  const [rows] = await pool.query("SELECT * FROM students WHERE studentNo = ?", [studentNo]);
  return rows[0];
}

export async function addStudent(userId, studentNo, name, surname, departmentId) {
  await pool.query(
    "INSERT INTO students (userId, studentNo, name, surname, departmentId) VALUES (?, ?, ?, ?, ?)",
    [userId, studentNo, name, surname, departmentId]
  );
}

export async function updateStudent(id, name, surname, cgpa, language) {
  await pool.query(
    "UPDATE students SET name = ?, surname = ?, cgpa = ?, language = ? WHERE userId = ?",
    [name, surname, cgpa, language, id]
  );
}

export async function updateCv(id, cvFile) {
  await pool.query("UPDATE students SET cvFile = ? WHERE userId = ?", [cvFile, id]);
}

export async function updateScore(id, score) {
  await pool.query("UPDATE students SET score = ? WHERE userId = ?", [score, id]);
}

export async function getStudentSectorIds(id) {
  const [rows] = await pool.query("SELECT sectorId FROM student_sectors WHERE studentId = ?", [id]);
  return rows.map((row) => row.sectorId);
}

// Delete the old choices, then add the new ones
export async function updateStudentSectors(id, sectorIds) {
  await pool.query("DELETE FROM student_sectors WHERE studentId = ?", [id]);
  for (const sectorId of sectorIds) {
    await pool.query("INSERT INTO student_sectors VALUES (?, ?)", [id, sectorId]);
  }
}
