import { body } from "express-validator";

// Validation rules of the forms

const email = body("email").trim().isEmail().withMessage("Enter a valid email.");
const password = body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters.");
const language = body("language").isIn(["Turkish", "English"]).withMessage("Select an interview language.");
const companyName = body("name").trim().notEmpty().withMessage("Company name is required.");
const representative = body("representative").trim().notEmpty().withMessage("Representative name is required.");

export const name = [
  body("name").trim().notEmpty().withMessage("Name is required."),
];

export const registerStudent = [
  body("studentNo").trim().matches(/^\d{8}$/).withMessage("Student ID must be 8 digits."),
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("surname").trim().notEmpty().withMessage("Surname is required."),
  // name@bilkent.edu.tr or name@ug.bilkent.edu.tr
  body("email").trim().matches(/^[\w.]+@(ug\.)?bilkent\.edu\.tr$/).withMessage("Enter your Bilkent email."),
  body("departmentId").isInt().withMessage("Select a department."),
  password,
];

export const registerCompany = [companyName, representative, email, password];

export const editCompany = [companyName, representative, email];

export const studentProfile = [
  body("name").trim().notEmpty().withMessage("Name is required."),
  body("surname").trim().notEmpty().withMessage("Surname is required."),
  body("cgpa").isFloat({ min: 0, max: 4 }).withMessage("CGPA must be between 0 and 4."),
  language,
  // toArray: one checkbox comes as text, this makes it an array
  body("sectorIds").toArray().isArray({ min: 1, max: 5 }).withMessage("Select 1 to 5 sectors."),
];

export const companyProfile = [
  companyName,
  representative,
  body("description").trim().notEmpty().withMessage("Description is required."),
  language,
  body("quota").isInt({ min: 1 }).withMessage("Quota must be at least 1."),
  body("minCgpa").optional({ values: "falsy" }).isFloat({ min: 0, max: 4 }).withMessage("Minimum CGPA must be between 0 and 4."),
  body("sectorIds").toArray().isArray({ min: 1 }).withMessage("Select at least one sector."),
  body("departmentIds").toArray(),
];

export const score = [
  body("score").isInt({ min: 0, max: 100 }).withMessage("Score must be between 0 and 100."),
];

export const deadline = [
  body("deadline").isDate().withMessage("Enter a valid date."),
];
