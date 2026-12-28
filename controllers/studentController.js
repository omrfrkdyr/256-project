import { validationResult } from "express-validator";
import * as model from "../models/studentModel.js";
import { getSectors, getSettings } from "../models/adminModel.js";
import { getMatchedCompanies } from "../models/matchModel.js";

export async function showProfile(req, res) {
  const student = await model.getStudent(req.session.user.id);
  const sectors = await getSectors();
  const settings = await getSettings();
  const sectorIds = await model.getStudentSectorIds(student.userId);
  res.render("student/profile", {
    title: "My Profile", student, sectors, settings, values: { ...student, sectorIds }, errors: [],
  });
}

// Runs before saveProfile and saveCv
export async function checkDeadline(req, res, next) {
  const settings = await getSettings();
  if (settings.isClosed) {
    req.session.message = "The deadline has passed.";
    return res.redirect("/student");
  }
  next();
}

export async function saveProfile(req, res) {
  const id = req.session.user.id;
  const { name, surname, cgpa, language, sectorIds } = req.body;
  const errors = validationResult(req).array();

  if (errors.length > 0) {
    const student = await model.getStudent(id);
    const sectors = await getSectors();
    const settings = await getSettings();
    return res.render("student/profile", { title: "My Profile", student, sectors, settings, values: req.body, errors });
  }

  await model.updateStudent(id, name, surname, cgpa, language);
  await model.updateStudentSectors(id, sectorIds);
  req.session.message = "Profile saved.";
  res.redirect("/student");
}

export async function saveCv(req, res) {
  // multer does not save the file if it is not a PDF
  if (!req.file) {
    req.session.message = "Only PDF files are allowed.";
  } else {
    await model.updateCv(req.session.user.id, req.file.filename);
    req.session.message = "CV uploaded.";
  }
  res.redirect("/student");
}

export async function showMatches(req, res) {
  const settings = await getSettings();
  const companies = await getMatchedCompanies(req.session.user.id);
  res.render("student/matches", { title: "My Matches", finalized: settings.finalized, companies });
}
