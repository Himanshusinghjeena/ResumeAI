import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle2, Loader2,
  Shield, Zap, Crown, Users, X
} from 'lucide-react';
import useStore from '../store/useStore';
import AppLayout from './layout/AppLayout';
import { useSeo } from '@/utils/seo';
import { getPlans, createOrder, verifyPayment, cancelSubscription } from '../services/paymentService';
import { toast } from '@/components/ui/Toast';
import { ConfirmDialog } from './ui/ConfirmDialog';

interface Plan {
  id: string;
  name: string;
  price: number;
  analysesPerMonth: number;
}

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: () => void) => void;
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => RazorpayInstance;
  }
}

function PlanCard({
  plan, currentPlan, onSelect, loading, onCancel,
}: {
  plan: Plan;
  currentPlan: string;
  onSelect: () => void;
  loading: boolean;
  onCancel?: () => void;
}) {
  const isCurrent = plan.id === currentPlan;
  const isFree = plan.id === 'free';
  const isPro = plan.id === 'pro';
  const priceInr = plan.price > 0 ? `₹${(plan.price / 100).toLocaleString('en-IN')}` : 'Free';

  const features = isFree
    ? ['3 analyses per month', 'ATS score & keyword report', 'Basic improvement tips', 'PDF export']
    : isPro
      ? ['Unlimited analyses', 'AI resume editor with live score', 'Skills gap analysis', 'Interview question predictor', 'Progress tracking charts', 'Priority support']
      : ['Everything in Pro', 'Up to 10 team members', 'Bulk resume analysis', 'Admin dashboard', 'Custom branding'];

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}              className={`relative p-5 sm:p-6 rounded-2xl border transition-all duration-300 ${
        isPro
          ? 'bg-primary-600/10 border-primary-500/40 shadow-2xl shadow-primary-500/15'
          : 'bg-white/[0.03] border-white/[0.07] hover:border-white/15'
      } ${isCurrent ? 'ring-2 ring-primary-400/50' : ''}`}
    >
      {isPro && (
        <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary-600 rounded-full text-xs font-semibold text-white shadow-lg shadow-primary-600/30">
          Most popular
        </div>
      )}

      {isCurrent && !isFree && (
        <div className="absolute top-3 right-3 px-2.5 py-1 bg-accent-500/15 border border-accent-500/25 rounded-full text-xs font-medium text-accent-400">
          Current plan
        </div>
      )}

      <div className="mb-6">
        <div className="flex items-center gap-2 mb-1">
          {isFree && <Zap className="w-4 h-4 text-white/40" />}
          {isPro && <Crown className="w-4 h-4 text-primary-400" />}
          {!isFree && !isPro && <Users className="w-4 h-4 text-purple-400" />}
          <h3 className="text-lg font-semibold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {plan.name}
          </h3>
        </div>
        <div className="flex items-baseline gap-1 mt-3">
          <span className="text-3xl font-bold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            {priceInr}
          </span>
          {plan.price > 0 && <span className="text-sm text-white/35">/ month</span>}
        </div>
        {plan.price > 0 && (
          <p className="text-xs text-white/30 mt-1">Billed monthly. Cancel anytime.</p>
        )}
      </div>

      <div className="space-y-2.5 mb-8">
        {features.map((f, i) => (
          <div key={i} className="flex items-start gap-2.5">
            <CheckCircle2 className={`w-4 h-4 mt-0.5 flex-shrink-0 ${isPro ? 'text-primary-400' : 'text-accent-500'}`} />
            <span className="text-sm text-white/60">{f}</span>
          </div>
        ))}
      </div>

      {isCurrent && isFree ? (
        <div className="w-full py-2.5 rounded-xl text-sm font-medium text-center bg-white/[0.05] border border-white/10 text-white/40">
          Current plan
        </div>
      ) : isCurrent ? (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCancel}
          className="w-full py-2.5 rounded-xl text-sm font-medium bg-white/5 hover:bg-danger-500/10 border border-white/10 hover:border-danger-500/30 text-white/50 hover:text-danger-400 transition-all"
        >
          Cancel subscription
        </motion.button>
      ) : (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onSelect}
          disabled={loading}
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
            isPro
              ? 'bg-primary-600 hover:bg-primary-500 text-white shadow-lg shadow-primary-600/25'
              : 'bg-white/[0.05] hover:bg-white/10 border border-white/10 text-white/70 hover:text-white'
          } disabled:opacity-50`}
        >
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : (
            <>{isFree ? 'Downgrade' : `Upgrade to ${plan.name}`}</>
          )}
        </motion.button>
      )}
    </motion.div>
  );
}

export default function SubscriptionPage() {
  const { user, updateUserPlan, setSidebarOpen } = useStore();
  useSeo({ title: 'Subscription', description: 'Choose a plan that fits your job search. Upgrade for unlimited analyses and premium features.' });
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentPlan, setCurrentPlan] = useState('free');
  const [loading, setLoading] = useState<string | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [confirmDowngrade, setConfirmDowngrade] = useState(false);

  const loadPlans = async () => {
    try {
      const data = await getPlans();
      setPlans(data.plans || []);
      setCurrentPlan(data.currentPlan || 'free');
    } catch {
      setPlans([
        { id: 'free', name: 'Free', price: 0, analysesPerMonth: 3 },
        { id: 'pro', name: 'Pro', price: 49900, analysesPerMonth: -1 },
        { id: 'team', name: 'Team', price: 149900, analysesPerMonth: -1 },
      ]);
    }
  };

  useEffect(() => { loadPlans(); }, []);

  // Load Razorpay checkout script
  useEffect(() => {
    if (!document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]')) {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);
    }
  }, []);

  const handleCancel = async () => {
    setConfirmCancel(false);
    try {
      await cancelSubscription();
      updateUserPlan('free');
      window.location.reload();
    } catch {
      toast.error('Failed to cancel subscription.');
    }
  };

  const handleUpgrade = async (planId: string) => {
    if (planId === 'free') {
      if (currentPlan !== 'free') {
        setConfirmDowngrade(true);
      }
      return;
    }

    setLoading(planId);
    try {
      const data = await createOrder(planId);
      if (!data.success) {
        toast.error(data.message || 'Failed to create order.');
        setLoading(null);
        return;
      }

      if (data.free) {
        setCurrentPlan('free');
        updateUserPlan('free');
        toast.success('Downgraded to Free plan.');
        setLoading(null);
        return;
      }

      const options = {
        key: data.key,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'ResumeAI',
        description: `${planId.charAt(0).toUpperCase() + planId.slice(1)} Plan`,
        order_id: data.order.id,
        handler: async function (response: RazorpayResponse) {
          try {
            const result = await verifyPayment(
              response.razorpay_order_id,
              response.razorpay_payment_id,
              response.razorpay_signature,
              planId
            );
            if (result.success) {
              setCurrentPlan(planId);
              updateUserPlan(planId as 'free' | 'pro' | 'team');
              toast.success(result.message || `Upgraded to ${planId} plan!`);
              loadPlans();
            }
          } catch {
            toast.error('Payment verification failed. Please contact support.');
          }
          setLoading(null);
        },
        modal: {
          ondismiss: function () {
            setLoading(null);
          },
        },
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#6366f1',
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', async function () {
        toast.error('Payment failed. Please try again.');
        setLoading(null);
      });
      rzp.open();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Something went wrong.';
      toast.error(message);
      setLoading(null);
    }
  };

  return (
    <AppLayout historyCount={0}>
      {/* Top bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-slate-950/90 backdrop-blur-xl px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-1.5 text-white/40 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 8h16M4 16h16" /></svg>
          </motion.button>
          <div>
            <h1 className="text-base font-semibold text-white" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>Subscription</h1>
            <p className="text-xs text-white/30">Manage your plan</p>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 bg-primary-600/10 border border-primary-500/20 rounded-lg">
          <Crown className={`w-3.5 h-3.5 ${currentPlan === 'pro' ? 'text-primary-400' : currentPlan === 'team' ? 'text-purple-400' : 'text-white/30'}`} />
          <span className="text-xs font-medium text-white/70 capitalize">{currentPlan}</span>
        </div>
      </header>

      <div className="p-4 sm:p-6 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8 text-center"
        >
          <h2 className="text-2xl font-bold text-white mb-2" style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Choose your plan
          </h2>
          <p className="text-sm text-white/40">Upgrade to unlock unlimited analyses and premium features.</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              currentPlan={currentPlan}
              onSelect={() => handleUpgrade(plan.id)}
              loading={loading === plan.id}
              onCancel={() => setConfirmCancel(true)}
            />
          ))}
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-white/25">
          <span className="flex items-center gap-1.5"><Shield className="w-3.5 h-3.5" /> Secure payments via Razorpay</span>
          <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Instant upgrade</span>
          <span className="flex items-center gap-1.5"><X className="w-3.5 h-3.5" /> Cancel anytime</span>
        </div>
      </div>

      <ConfirmDialog
        open={confirmCancel}
        title="Cancel subscription?"
        message="You will lose access to unlimited analyses, AI editor, and all premium features. You can resubscribe anytime."
        confirmLabel="Cancel subscription"
        variant="danger"
        onConfirm={handleCancel}
        onCancel={() => setConfirmCancel(false)}
      />
      <ConfirmDialog
        open={confirmDowngrade}
        title="Downgrade to Free?"
        message="You will lose unlimited analyses, AI editor, and all premium features. This takes effect immediately."
        confirmLabel="Downgrade"
        variant="warning"
        onConfirm={async () => {
          setConfirmDowngrade(false);
          setLoading('free');
          try {
            await createOrder('free');
            setCurrentPlan('free');
            updateUserPlan('free');
            toast.success('Downgraded to Free plan.');
          } catch { /* ignore */ }
          setLoading(null);
        }}
        onCancel={() => setConfirmDowngrade(false)}
      />
    </AppLayout>
  );
}
