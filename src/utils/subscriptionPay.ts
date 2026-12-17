import { api, ApiError } from '../services/api';

interface CheckoutIntent {
    invoiceId: number;
    provider: 'razorpay' | 'devpay';
    keyId: string | null;
    providerOrderId: string;
    amount: number;
    currency: string;
    description: string;
}

interface GatewayResult {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

function loadRazorpay(): Promise<void> {
    if ((window as Window & { Razorpay?: unknown }).Razorpay) return Promise.resolve();
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://checkout.razorpay.com/v1/checkout.js';
        s.async = true;
        s.onload = () => resolve();
        s.onerror = () => reject(new ApiError('Could not load the payment gateway.', 0));
        document.body.appendChild(s);
    });
}

export async function paySubscription(target: { kind: 'plan' | 'addon'; code: string }) {
    const path = target.kind === 'addon' ? '/api/subscriptions/addons/checkout' : '/api/subscriptions/checkout';
    const body = target.kind === 'addon' ? { addonCode: target.code } : { planCode: target.code };
    const intent = await api.post<CheckoutIntent>(path, body);
    let result: GatewayResult;
    if (intent.provider === 'devpay') {
        result = await api.post<GatewayResult>('/api/subscriptions/devpay', { invoiceId: intent.invoiceId, outcome: 'success' });
    } else {
        await loadRazorpay();
        result = await new Promise((resolve, reject) => {
            const Ctor = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void; on: (ev: string, cb: (e: { error?: { description?: string } }) => void) => void } }).Razorpay;
            const rzp = new Ctor({
                key: intent.keyId ?? '',
                amount: intent.amount,
                currency: intent.currency,
                name: 'PhotoLab',
                description: intent.description,
                order_id: intent.providerOrderId,
                theme: { color: '#b45309' },
                handler: resolve,
                modal: { ondismiss: () => reject(new ApiError('Payment cancelled.', 0, [], 'CANCELLED')) },
            });
            rzp.on('payment.failed', (e) => reject(new ApiError(e.error?.description ?? 'Payment failed.', 0, [], 'FAILED')));
            rzp.open();
        });
    }
    return api.post('/api/subscriptions/verify', {
        invoiceId: intent.invoiceId,
        providerOrderId: result.razorpay_order_id,
        providerPaymentId: result.razorpay_payment_id,
        signature: result.razorpay_signature,
    });
}
