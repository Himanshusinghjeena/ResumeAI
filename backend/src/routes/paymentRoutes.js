const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  getPlans,
  createPaymentOrder,
  verifyPaymentSignature,
  cancelSubscription,
} = require("../controllers/paymentController");

// All payment routes require authentication
router.use(authMiddleware);

router.get("/plans", getPlans);
router.post("/create-order", createPaymentOrder);
router.post("/verify", verifyPaymentSignature);
router.post("/cancel", cancelSubscription);

module.exports = router;
