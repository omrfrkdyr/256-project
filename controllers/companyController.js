import { validationResult } from "express-validator";
import * as model from "../models/companyModel.js";
import { getDepartments, getSectors, getSettings } from "../models/adminModel.js";
import { getMatchedStudents } from "../models/matchModel.js";

export async function showProfile(req, res) {
  const company = await model.getCompany(req.session.user.id);
  const sectors = await getSectors();
  const departments = await getDepartments();
  const sectorIds = await model.getCompanySectorIds(company.userId);
  const departmentIds = await model.getCompanyDepartmentIds(company.userId);
  res.render("company/profile", {
    title: "Company Profile", sectors, departments, values: { ...company, sectorIds, departmentIds }, errors: [],
  });
}

export async function saveProfile(req, res) {
  const id = req.session.user.id;
  const { name, representative, description, language, quota, minCgpa, sectorIds, departmentIds } = req.body;
  const errors = validationResult(req).array();

  const matchedStudents = await getMatchedStudents(id);
  if (quota < matchedStudents.length) {
    errors.push({ msg: "Quota cannot be smaller than the number of matched students." });
  }
  if (errors.length > 0) {
    const sectors = await getSectors();
    const departments = await getDepartments();
    return res.render("company/profile", { title: "Company Profile", sectors, departments, values: req.body, errors });
  }

  await model.updateProfile(id, name, representative, description, language, quota, minCgpa || 0);
  await model.updatePreferences(id, sectorIds, departmentIds);
  req.session.message = "Profile saved.";
  res.redirect("/company");
}

export async function showStudents(req, res) {
  const settings = await getSettings();
  const students = await getMatchedStudents(req.session.user.id);
  res.render("company/students", { title: "Assigned Students", finalized: settings.finalized, students });
}

// A company can download only the CVs of its own matched students
export async function downloadCv(req, res) {
  const settings = await getSettings();
  const students = await getMatchedStudents(req.session.user.id);
  const student = students.find((s) => s.userId === Number(req.params.id));

  if (!settings.finalized || !student) {
    return res.redirect("/company/students");
  }
  res.download("uploads/" + student.cvFile, student.studentNo + ".pdf");
}
