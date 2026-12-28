import express from "express";
import session from "express-session";
import multer from "multer";
import path from "path";
import * as auth from "./controllers/authController.js";
import * as admin from "./controllers/adminController.js";
import * as student from "./controllers/studentController.js";
import * as company from "./controllers/companyController.js";
import * as rules from "./rules.js";

const app = express();

app.set("view engine", "ejs");
app.use(express.static("public"));
app.use(express.urlencoded({ extended: false }));

app.use(session({
  secret: "yams-secret",
  resave: false,
  saveUninitialized: false,
}));

// user and message can be used in every view
app.use((req, res, next) => {
  res.locals.user = req.session.user;
  res.locals.message = req.session.message;
  delete req.session.message;
  next();
});

// CV upload: only .pdf, saved as uploads/<user id>.pdf
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, req.session.user.id + ".pdf"),
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => cb(null, path.extname(file.originalname).toLowerCase() === ".pdf"),
});

// ============ LOGIN / REGISTER ============
app.get("/", auth.showLogin);
app.post("/login", auth.login);
app.get("/logout", auth.logout);
app.get("/register/student", auth.showRegisterStudent);
app.post("/register/student", rules.registerStudent, auth.registerStudent);
app.get("/register/company", auth.showRegisterCompany);
app.post("/register/company", rules.registerCompany, auth.registerCompany);

// ============ ADMIN ============
app.use("/admin", (req, res, next) => {
  if (req.session.user?.role !== "admin") return res.redirect("/");
  next();
});
app.get("/admin", admin.showReports);

app.get("/admin/departments", admin.showDepartments);
app.post("/admin/departments/add", rules.name, admin.addDepartment);
app.post("/admin/departments/edit/:id", rules.name, admin.editDepartment);
app.post("/admin/departments/delete/:id", admin.deleteDepartment);

app.get("/admin/sectors", admin.showSectors);
app.post("/admin/sectors/add", rules.name, admin.addSector);
app.post("/admin/sectors/edit/:id", rules.name, admin.editSector);
app.post("/admin/sectors/delete/:id", admin.deleteSector);

app.get("/admin/companies", admin.showCompanies);
app.get("/admin/companies/edit/:id", admin.showEditCompany);
app.post("/admin/companies/edit/:id", rules.editCompany, admin.editCompany);
app.post("/admin/companies/delete/:id", admin.deleteCompany);

app.get("/admin/students", admin.showStudents);
app.post("/admin/students/score/:id", rules.score, admin.saveScore);
app.get("/admin/students/cv/:id", admin.downloadCv);

app.get("/admin/matching", admin.showMatching);
app.post("/admin/matching/deadline", rules.deadline, admin.saveDeadline);
app.post("/admin/matching/run", admin.runMatching);
app.post("/admin/matching/add", admin.addMatch);
app.post("/admin/matching/remove", admin.removeMatch);
app.post("/admin/matching/finalize", admin.finalizeMatching);

// ============ STUDENT ============
app.use("/student", (req, res, next) => {
  if (req.session.user?.role !== "student") return res.redirect("/");
  next();
});
app.get("/student", student.showProfile);
app.post("/student", student.checkDeadline, rules.studentProfile, student.saveProfile);
app.post("/student/cv", student.checkDeadline, upload.single("cv"), student.saveCv);
app.get("/student/matches", student.showMatches);

// ============ COMPANY ============
app.use("/company", (req, res, next) => {
  if (req.session.user?.role !== "company") return res.redirect("/");
  next();
});
app.get("/company", company.showProfile);
app.post("/company", rules.companyProfile, company.saveProfile);
app.get("/company/students", company.showStudents);
app.get("/company/students/cv/:id", company.downloadCv);

// 404: no route above matched
app.use((req, res) => {
  res.status(404).render("404", { title: "Page Not Found" });
});

app.listen(3000);
