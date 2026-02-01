const jwt = require("jsonwebtoken");

const verifyToken = (req, res) => {
  try {
    const payload = jwt.verify(req.body.token, process.env.SECRET);

    if (!payload) {
      res.status(404).json({ message: "Invalid Token" });
    }
    res.status(200).json(payload);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
};

module.exports = verifyToken;
