const jwt = require("jsonwebtoken");

const AuthMiddleware = async (req, res, next) => {
  try {
    const { authorization } = req.headers;

    // checking authorization key is exist or not
    if (!authorization)
      return res.status(400).json({ message: "Invalid Request" });

    const [type, token] = authorization.split(" ");

    // checking token type  is bearer  or not
    if (type !== "Bearer")
      return res.status(400).json({ message: "Invalid Request" });

    // verfying token with secret and injecting user payload to req object
    const user = await jwt.verify(token, process.env.SECRET);
    req.user = user;

    //Forwarding request to controller
    next();
  } catch (err) {
    return res.status(500).json({ message: err.messaag });
  }
};

module.exports = AuthMiddleware;
