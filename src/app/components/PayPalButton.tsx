import { useRef, useEffect, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';

interface PayPalButtonProps {
  amount: string;
  currency?: string;
  onSuccess: (details: { transactionId: string; payerName: string; payerEmail: string }) => void;
  onError?: (error: unknown) => void;
  description?: string;
  disabled?: boolean;
}

const PAYPAL_CLIENT_ID = import.meta.env.VITE_PAYPAL_CLIENT_ID;

function loadPayPalScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.paypal) {
      resolve();
      return;
    }

    const existingScript = document.querySelector('script[data-paypal-sdk]');
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve());
      existingScript.addEventListener('error', () => reject(new Error('PayPal SDK failed to load')));
      return;
    }

    const script = document.createElement('script');
    script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&currency=USD`;
    script.setAttribute('data-paypal-sdk', 'true');
    script.setAttribute('data-sdk-integration-source', 'react');
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('PayPal SDK failed to load'));
    document.head.appendChild(script);
  });
}

export function PayPalButton({
  amount,
  currency = 'USD',
  onSuccess,
  onError,
  description = 'Purchase',
  disabled = false,
}: PayPalButtonProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonsRef = useRef<PayPalButtonsComponent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (disabled) return;

    let cancelled = false;

    async function initPayPal() {
      try {
        await loadPayPalScript();

        if (cancelled || !containerRef.current || !window.paypal) return;

        // Clear previous buttons
        containerRef.current.innerHTML = '';

        const buttons = window.paypal.Buttons({
          style: {
            layout: 'vertical',
            color: 'gold',
            shape: 'pill',
            label: 'paypal',
            tagline: false,
            height: 48,
          },
          createOrder: (_data: unknown, actions: { order: { create: (opts: unknown) => Promise<string> }}) => {
            return actions.order.create({
              purchase_units: [
                {
                  description,
                  amount: {
                    currency_code: currency,
                    value: amount,
                  },
                },
              ],
            });
          },
          onApprove: async (_data: unknown, actions: { order: { capture: () => Promise<{ id: string; payer: { name: { given_name: string; surname: string }; email_address: string } }> }}) => {
            const details = await actions.order.capture();
            onSuccess({
              transactionId: details.id,
              payerName: `${details.payer.name.given_name} ${details.payer.name.surname}`,
              payerEmail: details.payer.email_address,
            });
          },
          onError: (err: unknown) => {
            console.error('PayPal Error:', err);
            setError('Payment failed. Please try again.');
            onError?.(err);
          },
          onCancel: () => {
            // User cancelled — do nothing
          },
        });

        buttonsRef.current = buttons;
        await buttons.render(containerRef.current);

        if (!cancelled) {
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          console.error('PayPal init error:', err);
          setError('Failed to load PayPal. Please refresh the page.');
          setLoading(false);
        }
      }
    }

    initPayPal();

    return () => {
      cancelled = true;
      if (buttonsRef.current) {
        buttonsRef.current.close().catch(() => {});
      }
    };
  }, [amount, currency, description, disabled, onSuccess, onError]);

  if (disabled) {
    return (
      <div className="rounded-xl border border-border/50 bg-muted/30 p-6 text-center">
        <p className="text-sm text-foreground/50">
          Please fill in shipping information to enable payment
        </p>
      </div>
    );
  }

  return (
    <div className="relative">
      {loading && !error && (
        <div className="flex items-center justify-center gap-3 py-6">
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
          <span className="text-sm text-foreground/60">Loading PayPal...</span>
        </div>
      )}
      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <AlertCircle className="h-5 w-5 text-destructive" />
          <span className="text-sm text-destructive">{error}</span>
        </div>
      )}
      <div
        ref={containerRef}
        className={loading && !error ? 'invisible h-0 overflow-hidden' : ''}
      />
    </div>
  );
}
