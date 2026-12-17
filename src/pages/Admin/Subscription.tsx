import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { useState } from 'react';
import { Alert, Button, Card, KeyValue, PageHeader, Tabs } from '../../components/ui';
import { ErrorState, Loading, StatusBadge } from '../../components/ui/Data';
import { useToast } from '../../components/ui/Toast';
import { api } from '../../services/api';
import { date, money } from '../../utils/format';
import { paySubscription } from '../../utils/subscriptionPay';

type Tone = 'ok' | 'warn' | 'limit';
type Tab = 'usage' | 'plans' | 'addons' | 'history';

interface Mine {
    installed: boolean;
    writable: boolean;
    subscription: {
        status: string;
        planCode: string;
        planName: string;
        pricePaise: number;
        cycleStart: string;
        cycleEnd: string;
        trialEndsOn: string | null;
        graceEndsOn: string | null;
        cancelAtPeriodEnd: boolean;
        prioritySupport: boolean;
    };
    usage: {
        events: { used: number; limit: number; remaining: number; percent: number; tone: Tone };
        storage: { usedGb: number; limitGb: number; remainingGb: number; percent: number; tone: Tone };
        bandwidth: { usedGb: number; limitGb: number; remainingGb: number; percent: number; tone: Tone };
        staff: { used: number; limit: number; remaining: number; percent: number; tone: Tone };
    };
    addons: { id: number; name: string; extra_bytes: number; price_paise: number; started_on: string | null }[];
    invoices: { id: number; kind: string; amount_paise: number; status: string; paid_at: string | null; created_at: string }[];
    recurringNote: string;
}

interface Catalog {
    plans: {
        code: string;
        name: string;
        pricePaise: number;
        storageGb: number;
        bandwidthGb: number;
        prioritySupport: boolean;
    }[];
    addons: { code: string; name: string; extraGb: number; pricePaise: number }[];
}

function Meter({ label, percent, tone, detail }: { label: string; percent: number; tone: Tone; detail: string }) {
    return (
        <div>
            <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium text-stone-800">{label}</span>
                <span className="text-stone-600">{detail}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-stone-200">
                <div
                    className={clsx('h-full rounded-full', tone === 'limit' ? 'bg-red-600' : tone === 'warn' ? 'bg-amber-500' : 'bg-emerald-600')}
                    style={{ width: `${Math.min(100, percent)}%` }}
                />
            </div>
            {tone === 'warn' && <p className="mt-1 text-xs text-amber-800">Approaching limit (80%+). Consider an upgrade.</p>}
            {tone === 'limit' && <p className="mt-1 text-xs text-red-700">Limit reached. Upgrade or buy extra storage to continue.</p>}
        </div>
    );
}

export default function SubscriptionPage() {
    const toast = useToast();
    const qc = useQueryClient();
    const [tab, setTab] = useState<Tab>('usage');
    const mine = useQuery({ queryKey: ['subscription-mine'], queryFn: () => api.get<Mine>('/api/subscriptions/mine') });
    const catalog = useQuery({ queryKey: ['subscription-catalog'], queryFn: () => api.get<Catalog>('/api/subscriptions/catalog') });

    const payPlan = useMutation({
        mutationFn: (planCode: string) => paySubscription({ kind: 'plan', code: planCode }),
        onSuccess: () => {
            toast.success('Payment verified. Your plan is updated.');
            void qc.invalidateQueries({ queryKey: ['subscription-mine'] });
        },
        onError: (e: Error) => toast.error(e.message),
    });
    const payAddon = useMutation({
        mutationFn: (addonCode: string) => paySubscription({ kind: 'addon', code: addonCode }),
        onSuccess: () => {
            toast.success('Extra storage is active.');
            void qc.invalidateQueries({ queryKey: ['subscription-mine'] });
        },
        onError: (e: Error) => toast.error(e.message),
    });
    const cancel = useMutation({
        mutationFn: () => api.post('/api/subscriptions/cancel'),
        onSuccess: () => {
            toast.success('Cancellation scheduled at period end. Photos are kept.');
            void qc.invalidateQueries({ queryKey: ['subscription-mine'] });
        },
        onError: (e: Error) => toast.error(e.message),
    });

    if (mine.isLoading) return <Loading />;
    if (mine.error) return <ErrorState error={mine.error} onRetry={() => mine.refetch()} />;
    const d = mine.data!;
    if (!d.installed) {
        return (
            <>
                <PageHeader title="Subscription" subtitle="Usage and billing for this studio." />
                <Alert tone="warning" title="Not installed yet">
                    Run backend migration 016_subscriptions.sql on this studio database, then reload.
                </Alert>
            </>
        );
    }

    const s = d.subscription;
    const u = d.usage;

    return (
        <div className="space-y-4">
            <PageHeader title="Subscription" subtitle="Plan, storage, and monthly photo delivery. Storage is a total quota, not a monthly refill." />
            {!d.writable && (
                <Alert tone="error" title="Subscription not active">
                    New events and uploads are paused. Existing galleries stay available. Renew from the Plans tab.
                </Alert>
            )}
            {s.cancelAtPeriodEnd && (
                <Alert tone="warning" title={`Cancels on ${date(s.cycleEnd)}`}>
                    You keep access until the next billing date.
                </Alert>
            )}
            <Tabs value={tab} onChange={setTab} tabs={[
                { value: 'usage', label: 'Usage' },
                { value: 'plans', label: 'Plans' },
                { value: 'addons', label: 'Add-ons' },
                { value: 'history', label: 'Payments' },
            ]} />

            {tab === 'usage' && (
                <div className="grid gap-4 lg:grid-cols-2">
                    <Card title="Current plan">
                        <KeyValue
                            items={[
                                ['Plan', s.planName],
                                ['Monthly price', money(s.pricePaise)],
                                ['Status', <StatusBadge key="st" status={s.status} />],
                                ['Cycle start', date(s.cycleStart)],
                                ['Next billing date', date(s.cycleEnd)],
                                ['Trial ends', s.trialEndsOn ? date(s.trialEndsOn) : '—'],
                                ['Priority support', s.prioritySupport ? 'Yes' : 'No'],
                            ]}
                        />
                        <p className="mt-3 text-xs text-stone-500">{d.recurringNote}</p>
                        <Button className="mt-4" variant="secondary" onClick={() => cancel.mutate()} loading={cancel.isPending} disabled={s.cancelAtPeriodEnd}>
                            Cancel at period end
                        </Button>
                    </Card>
                    <Card title="Limits this cycle">
                        <div className="space-y-5">
                            <Meter label="Storage" percent={u.storage.percent} tone={u.storage.tone} detail={`${u.storage.usedGb} GB of ${u.storage.limitGb} GB · ${u.storage.remainingGb} GB left`} />
                            <Meter label="Photo delivery" percent={u.bandwidth.percent} tone={u.bandwidth.tone} detail={`${u.bandwidth.usedGb} GB of ${u.bandwidth.limitGb} GB · ${u.bandwidth.remainingGb} GB left`} />
                        </div>
                        {(u.storage.tone !== 'ok' || u.bandwidth.tone !== 'ok') && (
                            <Button className="mt-4" onClick={() => setTab('plans')}>
                                View upgrade options
                            </Button>
                        )}
                    </Card>
                </div>
            )}

            {tab === 'plans' && (
                <div className="grid gap-4 md:grid-cols-3">
                    {(catalog.data?.plans ?? []).map((p) => {
                        const current = p.code === s.planCode;
                        return (
                            <Card key={p.code} title={p.name} actions={current ? <StatusBadge status="current" /> : null}>
                                <p className="text-2xl font-semibold text-ink-900">{money(p.pricePaise)}<span className="text-sm font-normal text-stone-500"> / month</span></p>
                                <ul className="mt-3 space-y-1 text-sm text-stone-700">
                                    <li>{p.storageGb} GB total storage</li>
                                    <li>{p.bandwidthGb} GB monthly photo delivery</li>
                                    <li>Client galleries, viewing and downloads</li>
                                    <li>{p.prioritySupport ? 'Priority support' : 'Standard support'}</li>
                                </ul>
                                <Button
                                    className="mt-4 w-full"
                                    variant={current ? 'secondary' : 'primary'}
                                    disabled={current || payPlan.isPending}
                                    loading={payPlan.isPending}
                                    onClick={() => payPlan.mutate(p.code)}
                                >
                                    {current ? 'Current plan' : p.pricePaise > s.pricePaise ? 'Upgrade' : 'Change plan'}
                                </Button>
                            </Card>
                        );
                    })}
                </div>
            )}

            {tab === 'addons' && (
                <div className="space-y-4">
                    {d.addons.length > 0 && (
                        <Card title="Active add-ons">
                            <ul className="text-sm text-stone-700">
                                {d.addons.map((a) => (
                                    <li key={a.id}>{a.name} · {money(a.price_paise)} / month · since {date(a.started_on)}</li>
                                ))}
                            </ul>
                        </Card>
                    )}
                    <div className="grid gap-4 md:grid-cols-3">
                        {(catalog.data?.addons ?? []).map((a) => (
                            <Card key={a.code} title={a.name}>
                                <p className="text-lg font-semibold">{money(a.pricePaise)} / month</p>
                                <p className="mt-1 text-sm text-stone-600">Adds {a.extraGb} GB to total storage. Recurring until cancelled. Activates only after payment is verified.</p>
                                <Button className="mt-4" loading={payAddon.isPending} onClick={() => payAddon.mutate(a.code)}>
                                    Buy add-on
                                </Button>
                            </Card>
                        ))}
                    </div>
                </div>
            )}

            {tab === 'history' && (
                <Card title="Invoices">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b text-stone-500">
                                    <th className="py-2">Date</th>
                                    <th>Kind</th>
                                    <th>Amount</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {d.invoices.map((i) => (
                                    <tr key={i.id} className="border-b border-stone-100">
                                        <td className="py-2">{date(i.paid_at ?? i.created_at)}</td>
                                        <td>{i.kind}</td>
                                        <td>{money(i.amount_paise)}</td>
                                        <td><StatusBadge status={i.status} /></td>
                                    </tr>
                                ))}
                                {!d.invoices.length && (
                                    <tr><td colSpan={4} className="py-6 text-center text-stone-500">No subscription payments yet.</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </Card>
            )}
        </div>
    );
}
