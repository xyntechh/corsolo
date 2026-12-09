
const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    // Normal users participating in the chat
    participants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],

    // Operator assigned to this chat
    operator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Operator",
      default: null,
    },

    lastMessage: {
      type: String,
      default: "",
    },

    // Last sender when sender is a normal User
    lastMessageSender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // Last sender when sender is an Operator
    lastMessageOperator: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Operator",
      default: null,
    },

    lastMessageSenderType: {
      type: String,
      enum: ["User", "Operator"],
      default: "User",
    },

    lastMessageAt: {
      type: Date,
      default: Date.now,
    },

    chatType: {
      type: String,
      enum: ["friend", "random", "operator"],
      default: "friend",
    },

    isEnded: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("ChatNew", chatSchema);
