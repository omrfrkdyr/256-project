import { validationResult } from "express-validator";
import * as model from "../models/adminModel.js";
import * as companyModel from "../models/companyModel.js";
import * as studentModel from "../models/studentModel.js";
import * as matchModel from "../models/matchModel.js";
import { getUserByEmail } from "../models/userModel.js";

// Turns a MySQL error into a message for the user
function getErrorMessage(err) {
  if (err.code === "ER_DUP_ENTRY") return "This record already exists.";
  if (err.code === "ER_ROW_IS_REFERENCED_2") return "This record is in use, it cannot be deleted.";
  throw err;
}

// ============ REPORTS ============
export async function showReports(req, res) {
  const totals = await model.getTotals();
  const quotas = await model.getQuotas();
  const departments = await model.getDepartmentStats();
  const sectors = await model.getSectorStats();
  res.render("admin/reports", { title: "Reports", totals, quotas, departments, sectors });
}

// ============ DEPARTMENTS ============
export async function showDepartments(req, res) {
  const departments = await model.getDepartments();
  res.render("admin/departments", { title: "Departments", departments });
}

export async function addDepartment(req, res) {
  const errors = validationResult(req).array();
  if (errors.length > 0) {
    req.session.message = errors[0].msg;
    return res.redirect("/admin/departments");
  }
  try {
    await model.addDepartment(req.body.name);
  } catch (err) {
    req.session.message = getErrorMessage(err);
  }
  res.redirect("/admin/departments");
}

export async function editDepartment(req, res) {
  const errors = validationResult(req).array();
  if (errors.length > 0) {
    req.session.message = errors[0].msg;
    return res.redirect("/admin/departments");
  }
  try {
    await model.updateDepartment(req.params.id, req.body.name);
  } catch (err) {
    req.session.message = getErrorMessage(err);
  }
  res.redirect("/admin/departments");
}

export async function deleteDepartment(req, res) {
  try {
    await model.deleteDepartment(req.params.id);
  } catch (err) {
    req.session.message = getErrorMessage(err);
  }
  res.redirect("/admin/departments");
}

// ============ SECTORS ============
export async function showSectors(req, res) {
  const sectors = await model.getSectors();
  res.render("admin/sectors", { title: "Sectors", sectors });
}

export async function addSector(req, res) {
  const errors = validationResult(req).array();
  if (errors.length > 0) {
    req.session.message = errors[0].msg;
    return res.redirect("/admin/sectors");
  }
  try {
    await model.addSector(req.body.name);
  } catch (err) {
    req.session.message = getErrorMessage(err);
  }
  res.redirect("/admin/sectors");
}

export async function editSector(req, res) {
  const errors = validationResult(req).array();
  if (errors.length > 0) {
    req.session.message = errors[0].msg;
    return res.redirect("/admin/sectors");
  }
  try {
    await model.updateSector(req.params.id, req.body.name);
  } catch (err) {
    req.session.message = getErrorMessage(err);
  }
  res.redirect("/admin/sectors");
}

export async function deleteSector(req, res) {
  try {
    await model.deleteSector(req.params.id);
  } catch (err) {
    req.session.message = getErrorMessage(err);
  }
  res.redirect("/admin/sectors");
}

// ============ COMPANIES ============
export async function showCompanies(req, res) {
  const companies = await companyModel.getCompanies();
  res.render("admin/companies", { title: "Companies", companies });
}

export async function showEditCompany(req, res) {
  const company = await companyModel.getCompany(req.params.id);
  if (!company) return res.redirect("/admin/companies");
  res.render("admin/editCompany", { title: "Edit Company", id: company.userId, values: company, errors: [] });
}

export async function editCompany(req, res) {
  const { name, representative, email } = req.body;
  const id = Number(req.params.id);
  const errors = validationResult(req).array();

  const user = await getUserByEmail(email);
  if (user && user.id !== id) {
    errors.push({ msg: "This email is already registered." });
  }
  if (errors.length > 0) {
    return res.render("admin/editCompany", { title: "Edit Company", id, values: req.body, errors });
  }

  await companyModel.updateCompany(id, name, representative, email);
  res.redirect("/admin/companies");
}

export async function deleteCompany(req, res) {
  await companyModel.deleteCompany(req.params.id);
  res.redirect("/admin/companies");
}

// ============ STUDENT EVALUATION ============
export async function showStudents(req, res) {
  const students = await studentModel.getStudents();
  res.render("admin/students", { title: "Student Evaluation", students });
}

export async function saveScore(req, res) {
  const errors = validationResult(req).array();
  if (errors.length > 0) {
    req.session.message = errors[0].msg;
  } else {
    await studentModel.updateScore(req.params.id, req.body.score);
    req.session.message = "Score saved.";
  }
  res.redirect("/admin/students");
}

export async function downloadCv(req, res) {
  const student = await studentModel.getStudent(req.params.id);
  res.download("uploads/" + student.cvFile, student.studentNo + ".pdf");
}

// ============ MATCHING ============
export async function showMatching(req, res) {
  const settings = await model.getSettings();
  const students = await studentModel.getStudents();
  const companies = await companyModel.getCompanies();
  for (const company of companies) {
    company.students = await matchModel.getMatchedStudents(company.userId);
  }
  res.render("admin/matching", { title: "Matching", settings, students, companies });
}

export async function saveDeadline(req, res) {
  const errors = validationResult(req).array();
  if (errors.length > 0) {
    req.session.message = errors[0].msg;
  } else {
    await model.updateDeadline(req.body.deadline);
  }
  res.redirect("/admin/matching");
}

// Deletes the old matches and creates new ones for every company
export async function runMatching(req, res) {
  await matchModel.deleteAllMatches();
  await model.updateFinalized(0);

  const companies = await companyModel.getCompanies();
  for (const company of companies) {
    const students = await matchModel.findStudentsFor(company);
    for (const student of students) {
      await matchModel.addMatch(student.userId, company.userId);
    }
  }
  res.redirect("/admin/matching");
}

// Admin adds a match by hand
export async function addMatch(req, res) {
  const { studentId, companyId } = req.body;
  const company = await companyModel.getCompany(companyId);
  const matchedStudents = await matchModel.getMatchedStudents(companyId);

  if (!company || matchedStudents.length >= company.quota) {
    req.session.message = "The quota of this company is full.";
  } else if (!await matchModel.hasCommonSector(studentId, companyId)) {
    req.session.message = "The student and the company have no common sector.";
  } else {
    try {
      await matchModel.addMatch(studentId, companyId);
    } catch (err) {
      req.session.message = getErrorMessage(err);
    }
  }
  res.redirect("/admin/matching");
}

export async function removeMatch(req, res) {
  await matchModel.deleteMatch(req.body.studentId, req.body.companyId);
  res.redirect("/admin/matching");
}

// After this, students and companies can see the result
export async function finalizeMatching(req, res) {
  await model.updateFinalized(1);
  res.redirect("/admin/matching");
}
