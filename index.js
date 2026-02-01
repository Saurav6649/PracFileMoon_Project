const dotenv = require("dotenv");
dotenv.config();

const mongoose = require("mongoose");
mongoose.connect(process.env.URL);

const {
  createUser,
  loginuser,
  updateImage,
  fetchImage,
} = require("./controllers/user.controller.js");
const { v4: uniqueId } = require("uuid");
const express = require("express");
const multer = require("multer");
const storage = multer.diskStorage({
  destination: (req, file, next) => {
    next(null, "files/");
  },
  filename: (req, file, next) => {
    const name = file.originalname.split(".");
    const ext = name.pop();
    const fullName = `${uniqueId()}.${ext}`;
    next(null, fullName);
  },
});
const upload = multer({ storage: storage });
const {
  createFile,
  getFile,
  deleteFile,
  downloadFile,
} = require("./controllers/file.controller.js");
const { fetchDashboard } = require("./controllers/dashboard.controller.js");

const cors = require("cors");
const path = require("path");
const verifyToken = require("./controllers/token.controller.js");
const { shareFile, fetchFile } = require("./controllers/share.controller.js");
const AuthMiddleware = require("./Middleware/auth.middleware.js");
const root = process.cwd();

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("view"));
  app.use(
    cors({
      origin: "http://127.0.0.1:5500",
    })
  );
// ui

const getpath = (filename) => {
  return path.join(root, "view", filename);
};

// ui endpoin sort

app.get("/signup", (req, res) => {
  const p = getpath("signup.html");
  res.sendFile(p);
});
app.get("/login", (req, res) => {
  const p = getpath("login.html");
  res.sendFile(p);
});
app.get("/", (req, res) => {
  const p = getpath("login.html");
  res.sendFile(p);
});
app.get("/dashboard", (req, res) => {
  const p = getpath("app/dashboard.html");
  res.sendFile(p);
});
app.get("/file", (req, res) => {
  const p = getpath("app/file.html");
  res.sendFile(p);
});
app.get("/history", (req, res) => {
  const p = getpath("app/history.html");
  res.sendFile(p);
});

app.post("/api/create", createUser);
app.post("/api/login", loginuser);
app.post("/api/upload", AuthMiddleware, upload.single("file"), createFile);
app.post("/api/updateImg", AuthMiddleware, upload.single("file"), updateImage);
app.get("/api/fetchImg", AuthMiddleware, fetchImage);
app.get("/api/getFile", AuthMiddleware, getFile);
app.delete("/api/del/:id", AuthMiddleware, deleteFile);
app.get("/api/down/:id", downloadFile);
app.get("/api/dash", AuthMiddleware, fetchDashboard);
app.post("/api/verify/token", verifyToken);
app.post("/api/share", AuthMiddleware, shareFile);
app.get("/api/shared", AuthMiddleware, fetchFile);

app.listen(process.env.PORT || 7000);
