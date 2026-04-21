const express = require("express");
const router = express.Router();

const auth = require("../middleware/auth.middleware");
const {
  register,
  login,
  setPin
} = require("../controllers/auth.controller");

router.post("/register", register);
router.post("/login", login);
router.post("/set-pin", auth, setPin);

module.exports = router;