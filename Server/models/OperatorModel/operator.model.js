
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const operatorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
      select: false,
    },

    phone: {
      type: String,
      trim: true,
    },

    dob: {
      type: Date,
    },

    address: {
      type: String,
      trim: true,
    },

    maxChats: {
      type: Number,
      default: 3,
      min: 1,
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastLoginAt: {
      type: Date,
    },

    // Wallet
    wallet: {
      availableBalance: {
        type: Number,
        default: 0,
        min: 0,
      },

      totalWithdrawn: {
        type: Number,
        default: 0,
        min: 0,
      },

      pendingWithdrawal: {
        type: Number,
        default: 0,
        min: 0,
      },
    },

    // Bank Details
    bankDetails: {
      accountNumber: {
        type: String,
        trim: true,
      },

      ifsc: {
        type: String,
        trim: true,
        uppercase: true,
      },

      accountHolderName: {
        type: String,
        trim: true,
      },

      bankName: {
        type: String,
        trim: true,
      },

      branchName: {
        type: String,
        trim: true,
      },

      approved: {
        type: Boolean,
        default: false,
      },
    },

    // UPI Details
    upiDetails: {
      upi: {
        type: String,
        trim: true,
      },

      app: {
        type: String,
        trim: true,
      },

      approved: {
        type: Boolean,
        default: false,
      },
    },
  },
  { timestamps: true }
);

// Password hashing
operatorSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Password comparison
operatorSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model("Operator", operatorSchema);
