const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    senderWallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
      default: null
    },
    receiverWallet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Wallet",
      default: null
    },
    type: {
      type: String,
      enum: ["deposit", "withdraw", "transfer"],
      required: true
    },
    amount: {
      type: Number,
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);