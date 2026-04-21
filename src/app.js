const express = require("express");
require("dotenv").config();

const authRoutes = require("./routes/auth.routes");
const walletRoutes = require("./routes/wallet.routes");

const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/wallet", walletRoutes);

app.get("/", (req, res) => {
  res.send("Mobile Money API is running");
});

module.exports = app;