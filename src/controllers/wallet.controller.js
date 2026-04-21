const Wallet = require("../models/Wallet");
const Transaction = require("../models/Transaction");
const User = require("../models/User");
const bcrypt = require("bcryptjs");

/**
 * Helper: get or create wallet
 */
const getOrCreateWallet = async (userId) => {
  let wallet = await Wallet.findOne({ user: userId });

  if (!wallet) {
    wallet = await Wallet.create({
      user: userId,
      balance: 0
    });
  }

  return wallet;
};

/**
 * Get wallet
 */
exports.getWallet = async (req, res) => {
  const wallet = await getOrCreateWallet(req.user.id);
  res.json(wallet);
};

/**
 * Deposit money
 */
exports.deposit = async (req, res) => {
  const { amount } = req.body;

  if (!amount || amount <= 0)
    return res.status(400).json({ message: "Invalid amount" });

  const wallet = await getOrCreateWallet(req.user.id);

  wallet.balance += Number(amount);
  await wallet.save();

  await Transaction.create({
    receiverWallet: wallet._id,
    type: "deposit",
    amount
  });

  res.json({
    message: "Deposit successful",
    balance: wallet.balance
  });
};

/**
 * Withdraw money (with PIN)
 */
exports.withdraw = async (req, res) => {
  const { amount, pin } = req.body;

  if (!amount || amount <= 0)
    return res.status(400).json({ message: "Invalid amount" });

  const user = await User.findById(req.user.id);

  if (user.isLocked)
    return res.status(403).json({
      message: "Account locked due to multiple wrong PIN attempts"
    });

  const isPinValid = await bcrypt.compare(pin, user.pin);
  if (!isPinValid) {
    user.pinTries += 1;
    if (user.pinTries >= 3) user.isLocked = true;
    await user.save();
    return res.status(400).json({ message: "Invalid PIN" });
  }

  // reset PIN tries
  user.pinTries = 0;
  await user.save();

  const wallet = await getOrCreateWallet(req.user.id);

  if (wallet.balance < amount)
    return res.status(400).json({ message: "Insufficient balance" });

  wallet.balance -= Number(amount);
  await wallet.save();

  await Transaction.create({
    senderWallet: wallet._id,
    type: "withdraw",
    amount
  });

  res.json({
    message: "Withdrawal successful",
    balance: wallet.balance
  });
};

/**
 * Transfer money (with PIN)
 */
exports.transfer = async (req, res) => {
  const { phone, amount, pin } = req.body;

  if (!amount || amount <= 0)
    return res.status(400).json({ message: "Invalid amount" });

  const senderUser = await User.findById(req.user.id);

  if (senderUser.isLocked)
    return res.status(403).json({
      message: "Account locked due to multiple wrong PIN attempts"
    });

  const isPinValid = await bcrypt.compare(pin, senderUser.pin);
  if (!isPinValid) {
    senderUser.pinTries += 1;
    if (senderUser.pinTries >= 3) senderUser.isLocked = true;
    await senderUser.save();
    return res.status(400).json({ message: "Invalid PIN" });
  }

  senderUser.pinTries = 0;
  await senderUser.save();

  const senderWallet = await getOrCreateWallet(req.user.id);

  if (senderWallet.balance < amount)
    return res.status(400).json({ message: "Insufficient balance" });

  const receiverUser = await User.findOne({ phone });
  if (!receiverUser)
    return res.status(404).json({ message: "Receiver not found" });

  const receiverWallet = await getOrCreateWallet(receiverUser._id);

  senderWallet.balance -= Number(amount);
  receiverWallet.balance += Number(amount);

  await senderWallet.save();
  await receiverWallet.save();

  await Transaction.create({
    senderWallet: senderWallet._id,
    receiverWallet: receiverWallet._id,
    type: "transfer",
    amount
  });

  res.json({ message: "Transfer successful" });
};

/**
 * Transaction history
 */
exports.history = async (req, res) => {
  const wallet = await getOrCreateWallet(req.user.id);

  const transactions = await Transaction.find({
    $or: [
      { senderWallet: wallet._id },
      { receiverWallet: wallet._id }
    ]
  }).sort({ createdAt: -1 });

  res.json(transactions);
};