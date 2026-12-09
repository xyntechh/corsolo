const jwt = require("jsonwebtoken");
const Operator = require("../../models/OperatorModel/operator.model");
const bcrypt = require("bcryptjs");


// POST /api/operator/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // password select:false hai, isliye yahan manually mangwana padta hai
    const operator = await Operator.findOne({
      email: String(email).toLowerCase().trim(),
    }).select("+password");

    // galat email, galat password ya disabled account: teeno ka same message
    const ok =
    
      operator && operator.isActive && (await operator.comparePassword(password));

    if (!ok) {
      return res.status(401).json({ message: "Wrong email or password." });
    }

    operator.lastLoginAt = new Date();
    await operator.save({ validateBeforeSave: false });

    const token = jwt.sign(
      { id: operator._id, type: "operator" },
      process.env.JWT_SECRET,
      { expiresIn: "12h" }
    );

    return res.json({
      token,
      operator: {
        id: operator._id,
        name: operator.name,
        email: operator.email,
        maxChats: operator.maxChats,
      },
    });
  } catch (err) {
    console.log("operator login error:", err);
    return res.status(500).json({ message: "Server error. Try again." });
  }
};

// GET /api/operator/me  (token valid hai ya nahi check karne ke liye)
exports.getMe = async (req, res) => {
  // req.operator operatorAuth middleware ne set kiya hai
  return res.json({
    operator: {
      id: req.operator._id,
      name: req.operator.name,
      email: req.operator.email,
      maxChats: req.operator.maxChats,
    },
  });
};

// POST /api/operator/create
exports.createOperator = async (req, res) => {
  try {
    const { name, email, password, maxChats } = req.body;

    // Required fields validation
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required.",
      });
    }

    // Password validation
    if (String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters.",
      });
    }

    // Check existing operator
    const normalizedEmail = String(email).toLowerCase().trim();

    const existingOperator = await Operator.findOne({
      email: normalizedEmail,
    });

    if (existingOperator) {
      return res.status(409).json({
        success: false,
        message: "An operator with this email already exists.",
      });
    }

    // Validate maxChats
    const chatLimit =
      maxChats !== undefined ? Number(maxChats) : 3;

    if (!Number.isInteger(chatLimit) || chatLimit < 1 || chatLimit > 10) {
      return res.status(400).json({
        success: false,
        message: "Maximum chats must be between 1 and 10.",
      });
    }

    // Create operator
    const operator = await Operator.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      maxChats: chatLimit,
      isActive: true,
    });

    return res.status(201).json({
      success: true,
      message: "Operator created successfully.",
      operator: {
        id: operator._id,
        name: operator.name,
        email: operator.email,
        maxChats: operator.maxChats,
        isActive: operator.isActive,
        createdAt: operator.createdAt,
      },
    });

  } catch (error) {
    console.error("Create operator error:", error);

    // Handle duplicate email race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "An operator with this email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};


exports.updateOperatorProfile = async (req, res) => {
  try {
    const operatorId = req.operator._id;

    const {
      name,
      email,
      phone,
      dob,
      address,
      password,
      bankDetails,
      upiDetails,
    } = req.body;

    const updateData = {};

    // Name
    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid name.",
        });
      }

      updateData.name = name.trim();
    }

    // Email
    if (email !== undefined) {
      if (
        typeof email !== "string" ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid email.",
        });
      }

      updateData.email = email.trim().toLowerCase();
    }

    // Phone
    if (phone !== undefined) {
      if (
        typeof phone !== "string" ||
        !/^\+?[0-9]{10,15}$/.test(phone.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid phone number.",
        });
      }

      updateData.phone = phone.trim();
    }

    // DOB
    if (dob !== undefined) {
      const date = new Date(dob);

      if (
        typeof dob !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(dob) ||
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dob
      ) {
        return res.status(400).json({
          success: false,
          message: "DOB must be in YYYY-MM-DD format.",
        });
      }

      if (date > new Date()) {
        return res.status(400).json({
          success: false,
          message: "DOB cannot be in the future.",
        });
      }

      updateData.dob = date;
    }

    // Address
    if (address !== undefined) {
      if (typeof address !== "string" || !address.trim()) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid address.",
        });
      }

      updateData.address = address.trim();
    }

    // Password
    if (password !== undefined) {
      if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters.",
        });
      }

      updateData.password = await bcrypt.hash(password, 10);
    }

    // Bank Details
    if (bankDetails !== undefined) {
      if (
        !bankDetails ||
        typeof bankDetails !== "object" ||
        Array.isArray(bankDetails)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid bank details.",
        });
      }

      const {
        accountNumber,
        ifsc,
        accountHolderName,
        bankName,
        branchName,
      } = bankDetails;

      if (
        typeof accountNumber !== "string" ||
        !/^[0-9]{9,18}$/.test(accountNumber.trim()) ||
        typeof ifsc !== "string" ||
        !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.trim().toUpperCase()) ||
        typeof accountHolderName !== "string" ||
        !accountHolderName.trim() ||
        typeof bankName !== "string" ||
        !bankName.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Please provide valid bank details.",
        });
      }

      updateData["bankDetails.accountNumber"] = accountNumber.trim();
      updateData["bankDetails.ifsc"] = ifsc.trim().toUpperCase();
      updateData["bankDetails.accountHolderName"] =
        accountHolderName.trim();
      updateData["bankDetails.bankName"] = bankName.trim();
      updateData["bankDetails.branchName"] =
        typeof branchName === "string" ? branchName.trim() : "";

      updateData["bankDetails.approved"] = false;
    }

    // UPI Details
    if (upiDetails !== undefined) {
      if (
        !upiDetails ||
        typeof upiDetails !== "object" ||
        Array.isArray(upiDetails)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid UPI details.",
        });
      }

      const { upi, app } = upiDetails;

      if (
        typeof upi !== "string" ||
        !/^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+$/.test(upi.trim())
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter a valid UPI ID.",
        });
      }

      updateData["upiDetails.upi"] = upi.trim();
      updateData["upiDetails.app"] =
        typeof app === "string" ? app.trim() : "";

      updateData["upiDetails.approved"] = false;
    }

    // Check empty request
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update.",
      });
    }

    // Update operator
    const operator = await Operator.findByIdAndUpdate(
      operatorId,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password -bankDetails.accountNumber");

    if (!operator) {
      return res.status(404).json({
        success: false,
        message: "Operator not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully.",
      operator,
    });

  } catch (error) {
    console.error("Update profile error:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update profile.",
    });
  }
};


