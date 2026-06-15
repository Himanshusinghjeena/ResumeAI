const Razorpay = require("razorpay");
const crypto = require("crypto");

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

const PLANS = {
  free: {
    id: "free",
    name: "Free",
    price: 0,
    analysesPerMonth: 3,
  },
  pro: {
    id: "pro",
    name: "Pro",
    price: 49900, // ₹499 in paise
    analysesPerMonth: -1, // unlimited
  },
  team: {
    id: "team",
    name: "Team",
    price: 149900, // ₹1,499 in paise
    analysesPerMonth: -1, // unlimited
  },
};

/**
 * Create a Razorpay order for a given plan
 */
async function createOrder(planId, userId) {
  const plan = PLANS[planId];
  if (!plan || plan.price === 0) {
    throw new Error("Invalid plan or free plan doesn't require payment");
  }

  const options = {
    amount: plan.price,
    currency: "INR",
    receipt: `ord_${Date.now().toString().slice(-8)}`,
    notes: {
      planId,
      userId,
    },
  };

  const order = await razorpay.orders.create(options);
  return order;
}

/**
 * Verify payment signature (prevents tampering)
 * Returns true if signature is valid
 */
function verifyPayment(orderId, paymentId, signature) {
  const expectedSignature = crypto
    .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return expectedSignature === signature;
}

/**
 * Get plan details by ID
 */
function getPlan(planId) {
  return PLANS[planId] || null;
}

/**
 * Get all available plans
 */
function getAllPlans() {
  return Object.values(PLANS);
}

module.exports = {
  razorpay,
  PLANS,
  createOrder,
  verifyPayment,
  getPlan,
  getAllPlans,
};
