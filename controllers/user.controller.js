const { JsonWebTokenError } = require("jsonwebtoken");
const UserModel = require("../model/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const createUser = async (req, res) => {
  console.log(req.body);
  try {
    await UserModel.create(req.body);

    return res.status(200).json({ message: "User Created Successfully" });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const loginuser = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await UserModel.findOne({ email });

    if (!user)
      return res.status(404).json({ message: "Invalid username password" });

    const match = bcrypt.compare(user.password, password);

    if (!match) return res.status(404).json({ message: "Invalid password" });

    const payload = {
      fullname: user.fullname,
      email: user.email,
      mobile: user.mobile,
      id: user._id,
    };

    const token = jwt.sign(payload, process.env.SECRET, { expiresIn: "7d" });

    return res.status(200).json({ message: "Login successfully", token });
  } catch (err) {
    return res.status(500).json({ message: err.message });
  }
};

const updateImage = async (req, res) => {
  try {
    const { destination, filename } = req.file;

    const user = await UserModel.findByIdAndUpdate(req.user.id, {
      image: filename,
    });

    if (!user) return res.status(401).json({ message: "Invalid Request" });
    res.status(200).json({ image: user.image });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
const fetchImage = (req, res) => {
  try {
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createUser,
  loginuser,
  updateImage,
  fetchImage,
};
