const { application } = require("express");
const FileModel = require("../model/file.model");
const fs = require("fs");
const path = require("path");

const takeFile = (type) => {
  const ext = type.split("/").pop();

  if (ext === "x-msdownload") return "application/exe";

  return type;
};

const createFile = async (req, res) => {
  try {
    // console.log(req.body);
    const { filename } = req.body;
    const file = req.file;

    const payload = {
      // filename: file.filename,
      filename: filename,
      path: file.destination + file.filename,
      type: takeFile(file.mimetype),
      size: file.size,
      user: req.user.id,
    };
    console.log(payload);

    const newFile = await FileModel.create(payload);
    return res.status(200).json(newFile);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const getFile = async (req, res) => {
  const {limit} = req.query
  try {
    const file = await FileModel.find({ user: req.user.id }).sort({
      createdAt: -1,
    }).limit(limit)
    return res.status(200).json(file);
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const deleteFile = async (req, res) => {
  try {
    const { id } = req.params;
    const file = await FileModel.findByIdAndDelete(id);

    if (!file) {
      return res.status(404).json({ message: "file not found" });
    }
    fs.unlinkSync(file.path);

    return res.status(200).json({ message: "file deleted successfully", file });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const downloadFile = async (req, res) => {
  try {
    const { id } = req.params;
    const file = await FileModel.findById(id);
    const ext = file.type.split("/").pop();
    // console.log(ext);
    // return null
    if (!file) return res.status(404).json({ message: "file not found" });

    const root = process.cwd();
    const filepath = path.join(root, file.path);
    // console.log(filepath);  ---> E:\Course_Recording\BacCode_Practice\Express\PracFileMoon_Project\files\d3c03166-7466-4283-a4cd-7fdd5067bf8a.png

    res.setHeader(
      "content-Disposition",
      `attachment; filename=${file.filename}.${ext}`
    ); // for download forcefully

    res.sendFile(filepath, (err) => {
      if (err) {
        console.log(err);
      }
    });

    // res.status(200).json({ message: "File Downloaded successfully", file });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createFile,
  getFile,
  deleteFile,
  downloadFile,
};
