import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: "localhost",
  port: 3307,
  user: "root",
  password: "root",
  database: "yams",
  allowPublicKeyRetrieval: true, // MySQL 8 needs this to login without SSL
  dateStrings: true, // deadline comes as "2027-01-31"
});
