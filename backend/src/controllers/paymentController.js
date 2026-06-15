const User = require("../models/user");
const {
  createOrder,
  verifyPayment,
  getPlan,
  getAllPlans,
} = require("../services/razorpayService");

/**
 * Get all plans and user's current plan
 * GET /api/payments/plans
 */
const getPlans = async (req, res) => {
  try {
    const plans = getAllPlans();
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      plans,
      currentPlan: user?.plan || "free",
    });
  } catch (error) {
    const message = error?.message || "Failed to fetch plans.";
    console.error("[Payment] getPlans error:", message);
    res.status(500).json({ success: false, message });
  }
};

/**
 * Create a Razorpay order for upgrading
 * POST /api/payments/create-order
 */
const createPaymentOrder = async (req, res) => {
  try {
    const { planId } = req.body;
    const userId = req.user.id;

    const plan = getPlan(planId);
    if (!plan) {
      return res.status(400).json({
        success: false,
        message: "Invalid plan selected.",
      });
    }

    if (plan.price === 0) {
      // Free plan — just update user directly
      await User.findByIdAndUpdate(userId, { plan: "free", analysisCount: 0 });
      return res.json({
        success: true,
        free: true,
        message: "Downgraded to Free plan.",
      });
    }

    const order = await createOrder(planId, userId);

    res.json({
      success: true,
      order: {
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt,
      },
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    // Razorpay SDK puts error details in error.error.description
    const message = error?.error?.description || error?.message || "Failed to create payment order.";
    console.error("[Payment] createOrder error:", message);
    res.status(500).json({ success: false, message });
  }
};

/**
 * Verify payment after successful Razorpay checkout
 * POST /api/payments/verify
 */
const verifyPaymentSignature = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, planId } = req.body;
    const userId = req.user.id;

    const isValid = verifyPayment(
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    );

    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed.",
      });
    }

    // Update user's plan
    await User.findByIdAndUpdate(userId, {
      plan: planId,
      analysisCount: 0,
    });

    const plan = getPlan(planId);

    res.json({
      success: true,
      message: `Upgraded to ${plan.name} plan successfully!`,
      plan: planId,
    });
  } catch (error) {
    const message = error?.error?.description || error?.message || "Payment verification failed.";
    console.error("[Payment] verifyPayment error:", message);
    res.status(500).json({ success: false, message });
  }
};

/**
 * Cancel / downgrade to free
 * POST /api/payments/cancel
 */
const cancelSubscription = async (req, res) => {
  try {
    const userId = req.user.id;
    await User.findByIdAndUpdate(userId, { plan: "free", analysisCount: 0 });

    res.json({
      success: true,
      message: "Subscription cancelled. Downgraded to Free plan.",
    });
  } catch (error) {
    const message = error?.message || "Failed to cancel subscription.";
    console.error("[Payment] cancel error:", message);
    res.status(500).json({ success: false, message });
  }
};

module.exports = {
  getPlans,
  createPaymentOrder,
  verifyPaymentSignature,
  cancelSubscription,
};
