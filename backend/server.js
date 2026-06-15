const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./src/config/db");
const resumeRoutes = require("./src/routes/resumeRoute");
const authRoutes = require("./src/routes/authRoutes");
const aiRoutes = require("./src/routes/aiRoutes");
const aiParserRoutes = require("./src/routes/aiParserRoutes");
const paymentRoutes = require("./src/routes/paymentRoutes");

connectDB();

const app = express();

const passport = require("./src/services/passport");

app.use(cors());
app.use(express.json());
app.use(passport.initialize());

app.use("/api/resumes", resumeRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/ai", aiParserRoutes);
app.use("/api/payments", paymentRoutes);

app.get("/", (req, res) => {
  res.send("Backend API Running...");
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
