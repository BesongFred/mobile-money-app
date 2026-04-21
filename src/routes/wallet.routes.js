const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth.middleware");
const {
  getWallet,
  deposit,
  withdraw,
  transfer,
  history
} = require("../controllers/wallet.controller");

router.get("/", auth, getWallet);

router.post("/deposit", auth, deposit);
router.post("/withdraw", auth, withdraw);

router.post("/transfer", auth, transfer);
router.get("/history", auth, history);

module.exports = router;