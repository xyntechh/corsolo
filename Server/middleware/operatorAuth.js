const jwt = require("jsonwebtoken");
const Operator = require("../models/OperatorModel/operator.model");

// Protected operator routes ke liye. Header: Authorization: Bearer <token>
module.exports = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) {
      return res.status(401).json({ message: "Not logged in." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // normal user ka token yahan kaam nahi karega
    if (decoded.type !== "operator") {
      return res.status(403).json({ message: "Not allowed." });
    }

    const operator = await Operator.findById(decoded.id);
    if (!operator || !operator.isActive) {
      return res.status(403).json({ message: "Account disabled or not found." });
    }

    req.operator = operator;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Session expired. Please log in again." });
  }
};