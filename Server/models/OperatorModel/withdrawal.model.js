
const mongoose = require("mongoose");

const withdrawalSchema = new mongoose.Schema(
  {
    operatorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Operator",
      required: true,
      index: true,
    },

    amount: {
      type: Number,
      required: true,
      min: 1,
    },

    paymentMethod: {
      type: String,
      enum: ["UPI", "BANK"],
      required: true,
    },

    // UPI Details
    upiId: {
      type: String,
      trim: true,
    },

    // Bank Details
    accountHolderName: {
      type: String,
      trim: true,
    },

    accountNumber: {
      type: String,
      trim: true,
    },

    ifscCode: {
      type: String,
      trim: true,
      uppercase: true,
    },

    bankName: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "PENDING",
        "PROCESSING",
        "COMPLETED",
        "REJECTED",
      ],
      default: "PENDING",
      index: true,
    },

    transactionId: {
      type: String,
      default: null,
    },

    adminNote: {
      type: String,
      default: "",
    },

    rejectionReason: {
      type: String,
      default: "",
    },

    processedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Withdrawal", withdrawalSchema);
