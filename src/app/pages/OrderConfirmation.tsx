import { useEffect } from 'react';
import { useLocation, useNavigate, Link } from 'react-router';
import { CheckCircle, Package, ArrowRight, ShoppingBag } from 'lucide-react';
import confetti from 'canvas-confetti';

interface OrderDetails {
  transactionId: string;
  payerName: string;
  payerEmail: string;
  total: string;
  itemCount: number;
}

export function OrderConfirmation() {
  const location = useLocation();
  const navigate = useNavigate();
  const order = location.state as OrderDetails | undefined;

  useEffect(() => {
    if (!order) {
      navigate('/', { replace: true });
      return;
    }

    // Confetti celebration
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#a855f7', '#6366f1', '#3b82f6', '#22d3ee'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#a855f7', '#6366f1', '#3b82f6', '#22d3ee'],
      });
      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  }, [order, navigate]);

  if (!order) return null;

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-lg text-center space-y-8">
        {/* Animated success icon */}
        <div className="relative mx-auto w-28 h-28">
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-green-400/20 to-emerald-500/20 animate-ping" />
          <div className="relative flex items-center justify-center w-28 h-28 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 shadow-lg shadow-green-500/25">
            <CheckCircle className="w-14 h-14 text-white" strokeWidth={1.5} />
          </div>
        </div>

        {/* Heading */}
        <div className="space-y-3">
          <h1 className="text-4xl font-bold">
            <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Payment Successful!
            </span>
          </h1>
          <p className="text-foreground/60 text-lg">
            Thank you for your order, {order.payerName.split(' ')[0]}!
          </p>
        </div>

        {/* Order details card */}
        <div className="bg-card rounded-2xl border border-border p-6 space-y-4 text-left">
          <div className="flex items-center gap-3 pb-4 border-b border-border">
            <Package className="w-5 h-5 text-primary" />
            <h2 className="text-lg font-semibold">Order Details</h2>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-foreground/60">Transaction ID</span>
              <span className="font-mono text-sm font-medium">{order.transactionId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Paid by</span>
              <span className="font-medium">{order.payerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Email</span>
              <span className="font-medium">{order.payerEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground/60">Items</span>
              <span className="font-medium">{order.itemCount} item{order.itemCount !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex justify-between pt-3 border-t border-border text-lg">
              <span className="font-semibold">Total</span>
              <span className="font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                ${order.total}
              </span>
            </div>
          </div>
        </div>

        {/* Confirmation note */}
        <p className="text-sm text-foreground/50">
          A confirmation email has been sent to <span className="font-medium text-foreground/70">{order.payerEmail}</span>
        </p>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            to="/catalogue"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-primary to-secondary text-white font-semibold hover:opacity-90 transition-opacity"
          >
            <ShoppingBag className="w-5 h-5" />
            Continue Shopping
          </Link>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl border border-border bg-card hover:bg-accent text-foreground font-semibold transition-colors"
          >
            View Dashboard
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
