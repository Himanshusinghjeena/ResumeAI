import api from "./api";

export interface Plan {
  id: string;
  name: string;
  price: number;
  analysesPerMonth: number;
}

export const getPlans = async () => {
  const response = await api.get("/payments/plans");
  return response.data;
};

export const createOrder = async (planId: string) => {
  const response = await api.post("/payments/create-order", { planId });
  return response.data;
};

export const verifyPayment = async (
  razorpay_order_id: string,
  razorpay_payment_id: string,
  razorpay_signature: string,
  planId: string
) => {
  const response = await api.post("/payments/verify", {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    planId,
  });
  return response.data;
};

export const cancelSubscription = async () => {
  const response = await api.post("/payments/cancel");
  return response.data;
};
