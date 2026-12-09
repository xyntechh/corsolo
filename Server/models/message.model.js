
const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    chat: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ChatNew",
      required: true,
    },

    // Message sender: User or Operator
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "senderModel",
      required: true,
    },

    senderModel: {
      type: String,
      enum: ["User", "Operator"],
      default: "User",
      required: true,
    },

    // Message receiver: User or Operator
    receiver: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: "receiverModel",
      required: true,
    },

    receiverModel: {
      type: String,
      enum: ["User", "Operator"],
      default: "User",
      required: true,
    },

    message: {
      type: String,
      required: true,
      trim: true,
    },

    seen: {
      type: Boolean,
      default: false,
    },

    delivered: {
      type: Boolean,
      default: false,
    },

    mediaUrl: {
      type: String,
      default: null,
    },

    messageType: {
      type: String,
      enum: ["text", "image", "audio", "snap"],
      default: "text",
    },

    snapId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Snap",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Message", messageSchema);
