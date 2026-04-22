/* eslint-disable @typescript-eslint/no-explicit-any */

interface PayPalButtonsComponent {
  render: (container: HTMLElement | string) => Promise<void>;
  close: () => Promise<void>;
}

interface PayPalNamespace {
  Buttons: (options: {
    style?: {
      layout?: 'vertical' | 'horizontal';
      color?: 'gold' | 'blue' | 'silver' | 'white' | 'black';
      shape?: 'rect' | 'pill';
      label?: 'paypal' | 'checkout' | 'buynow' | 'pay' | 'installment';
      height?: number;
      tagline?: boolean;
    };
    createOrder: (data: any, actions: any) => Promise<string>;
    onApprove: (data: any, actions: any) => Promise<void>;
    onError?: (err: any) => void;
    onCancel?: (data: any) => void;
  }) => PayPalButtonsComponent;
}

interface Window {
  paypal?: PayPalNamespace;
}
