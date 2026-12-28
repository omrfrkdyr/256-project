import bcrypt from "bcrypt";
import { validationResult } from "express-validator";
import { getUserByEmail, addUser } from "../models/userModel.js";
import { addStudent, getStudentByNo } from "../models/studentModel.js";
import { addCompany } from "../models/companyModel.js";
import { getDepartments } from "../models/adminModel.js";

export function showLogin(req, res) {
  if (req.session.user) {
    return res.redirect("/" + req.session.user.role); // /admin, /student or /company
  }
  res.render("login", { title: "Login", email: "" });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await getUserByEmail(email);

  if (user && await bcrypt.compare(password, user.password)) {
    req.session.user = { id: user.id, role: user.role };
    return res.redirect("/" + user.role);
  }
  res.render("login", { title: "Login", email, message: "Invalid email or password" });
}

export function logout(req, res) {
  req.session.destroy(() => res.redirect("/"));
}

export async function showRegisterStudent(req, res) {
  const departments = await getDepartments();
  res.render("registerStudent", { title: "Student Registration", departments, values: {}, errors: [] });
}

export async function registerStudent(req, res) {
  const { studentNo, name, surname, email, departmentId, password } = req.body;
  const errors = validationResult(req).array();

  if (await getUserByEmail(email)) {
    errors.push({ msg: "This email is already registered." });
  }
  if (await getStudentByNo(studentNo)) {
    errors.push({ msg: "This student ID is already registered." });
  }
  if (errors.length > 0) {
    const departments = await getDepartments();
    return res.render("registerStudent", { title: "Student Registration", departments, values: req.body, errors });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = await addUser(email, hashedPassword, "student");
  await addStudent(userId, studentNo, name, surname, departmentId);

  req.session.message = "Registration successful. Please login.";
  res.redirect("/");
}

export function showRegisterCompany(req, res) {
  res.render("registerCompany", { title: "Company Registration", values: {}, errors: [] });
}

export async function registerCompany(req, res) {
  const { name, representative, email, password } = req.body;
  const errors = validationResult(req).array();

  if (await getUserByEmail(email)) {
    errors.push({ msg: "This email is already registered." });
  }
  if (errors.length > 0) {
    return res.render("registerCompany", { title: "Company Registration", values: req.body, errors });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const userId = await addUser(email, hashedPassword, "company");
  await addCompany(userId, name, representative);

  // The admin uses the same form to add a company
  if (req.session.user?.role === "admin") {
    return res.redirect("/admin/companies");
  }
  req.session.message = "Registration successful. Please login.";
  res.redirect("/");
}
