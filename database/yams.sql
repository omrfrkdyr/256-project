SET NAMES utf8mb4;
CREATE DATABASE IF NOT EXISTS yams CHARACTER SET utf8mb4;
USE yams;

-- ============ TABLES ============

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(100) NOT NULL,
  role VARCHAR(10) NOT NULL              -- admin, student or company
);

CREATE TABLE departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE sectors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE students (
  userId INT PRIMARY KEY,
  studentNo VARCHAR(8) NOT NULL UNIQUE,
  name VARCHAR(100) NOT NULL,
  surname VARCHAR(100) NOT NULL,
  departmentId INT NOT NULL,
  cgpa DECIMAL(3,2),
  language VARCHAR(10),
  cvFile VARCHAR(100),
  score INT,                             -- given by the admin
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (departmentId) REFERENCES departments(id)
);

CREATE TABLE companies (
  userId INT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  representative VARCHAR(100) NOT NULL,
  description TEXT,
  language VARCHAR(10),
  quota INT NOT NULL DEFAULT 0,
  minCgpa DECIMAL(3,2) NOT NULL DEFAULT 0,
  FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
);

-- sectors selected by students
CREATE TABLE student_sectors (
  studentId INT,
  sectorId INT,
  PRIMARY KEY (studentId, sectorId),
  FOREIGN KEY (studentId) REFERENCES students(userId) ON DELETE CASCADE,
  FOREIGN KEY (sectorId) REFERENCES sectors(id)
);

-- sectors selected by companies
CREATE TABLE company_sectors (
  companyId INT,
  sectorId INT,
  PRIMARY KEY (companyId, sectorId),
  FOREIGN KEY (companyId) REFERENCES companies(userId) ON DELETE CASCADE,
  FOREIGN KEY (sectorId) REFERENCES sectors(id)
);

-- departments preferred by companies
CREATE TABLE company_departments (
  companyId INT,
  departmentId INT,
  PRIMARY KEY (companyId, departmentId),
  FOREIGN KEY (companyId) REFERENCES companies(userId) ON DELETE CASCADE,
  FOREIGN KEY (departmentId) REFERENCES departments(id)
);

CREATE TABLE matches (
  studentId INT,
  companyId INT,
  PRIMARY KEY (studentId, companyId),
  FOREIGN KEY (studentId) REFERENCES students(userId) ON DELETE CASCADE,
  FOREIGN KEY (companyId) REFERENCES companies(userId) ON DELETE CASCADE
);

-- only one row
CREATE TABLE settings (
  deadline DATE NOT NULL,
  finalized INT NOT NULL                 -- 1: students and companies can see the matches
);

-- ============ DEMO DATA (all passwords: 123456) ============

INSERT INTO departments VALUES
(1, 'Computer Engineering'), (2, 'CTIS'), (3, 'Electrical Engineering'), (4, 'Management');

INSERT INTO sectors VALUES
(1, 'Banking'), (2, 'Defense'), (3, 'E-commerce'), (4, 'Retail'), (5, 'Software'), (6, 'Telecommunication');

INSERT INTO users VALUES
(1, 'admin@bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'admin'),
(2, 'anka@test.com', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'company'),
(3, 'bozkir@test.com', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'company'),
(4, 'mavi@test.com', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'company'),
(5, 'nova@test.com', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'company'),
(6, 'ayse@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student'),
(7, 'mehmet@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student'),
(8, 'zeynep@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student'),
(9, 'emre@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student'),
(10, 'can@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student'),
(11, 'irem@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student'),
(12, 'ozan@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student'),
(13, 'tolga@ug.bilkent.edu.tr', '$2b$10$DLFAtfTdjpMtQkOPwreepOV9VrpTNis5uxGagQce2rl8nhgLq/0SW', 'student');

INSERT INTO companies VALUES
(2, 'Anka Yazılım', 'Selin Aydın', 'Web and mobile applications', 'English', 2, 2.50),
(3, 'Bozkır Savunma', 'Murat Tekin', 'Radar systems', 'Turkish', 1, 3.00),
(4, 'Mavi Bank', 'Derya Koç', 'Digital banking', 'Turkish', 2, 2.75),
(5, 'Nova Telecom', 'Ceren Uslu', 'Mobile network', 'English', 2, 0);

INSERT INTO students VALUES
(6, '22201001', 'Ayşe', 'Yılmaz', 1, 3.72, 'English', '6.pdf', 92),
(7, '22201002', 'Mehmet', 'Demir', 2, 3.10, 'English', '7.pdf', 85),
(8, '22201003', 'Zeynep', 'Kaya', 2, 2.65, 'Turkish', '8.pdf', 70),
(9, '22201004', 'Emre', 'Çelik', 3, 3.45, 'Turkish', '9.pdf', 80),
(10, '22201005', 'Can', 'Öztürk', 4, 3.20, 'Turkish', '10.pdf', 75),
(11, '22201006', 'İrem', 'Güneş', 1, 3.55, 'Turkish', '11.pdf', 95),
(12, '22201007', 'Ozan', 'Kurt', 3, 2.95, 'English', '12.pdf', NULL),
(13, '22201008', 'Tolga', 'Bulut', 4, NULL, NULL, NULL, NULL);

INSERT INTO company_sectors VALUES (2, 5), (2, 3), (3, 2), (4, 1), (4, 5), (5, 6);
INSERT INTO company_departments VALUES (2, 1), (2, 2), (3, 3), (4, 4), (5, 3);
INSERT INTO student_sectors VALUES
(6, 5), (6, 6), (7, 5), (7, 3), (8, 3), (8, 5), (9, 2), (9, 6), (10, 1), (10, 4), (11, 2), (11, 1), (12, 6), (12, 5);

INSERT INTO settings VALUES ('2027-01-31', 0);
