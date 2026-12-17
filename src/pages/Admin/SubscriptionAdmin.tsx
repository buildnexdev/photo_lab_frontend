import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Button, Card, PageHeader } from '../../components/ui';
import { ErrorState, Loading, StatusBadge } from '../../components/ui/Data';
import { Input } from '../../components/ui/Form';
import { useToast } from '../../components/ui/Toast';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/api';
import { date, money } from '../../utils/format';

interface AdminList {
    items: {
        companyId: number;
        name: string;
        plan: string;
        planCode: string;
        status: string;
        cycleEnd: string;
        storage: { usedGb: number; limitGb: number; percent: number; tone: string };
        bandwidth: { usedGb: number; limitGb: number; percent: number; tone: string };
        events: { used: number; limit: number; tone: string };
        staff: { used: number; limit: number; tone: string };
        alerts: string[];
    }[];
    plans: {
        id: number;
        code: string;
        name: string;
        price_paise: number;
        events_per_cycle: number;
        storage_bytes: number;
        bandwidth_bytes: number;
        staff_seats: number;
        grace_days: number;
        is_active: number;
        priority_support: number;
    }[];
    addons: { id: number; code: string; name: string; extra_bytes: number; price_paise: number; is_active: number }[];
}

const GiB = 1024 ** 3;

export default function SubscriptionAdminPage() {
    const { hasRole } = useAuth();
    const toast = useToast();
    const qc = useQueryClient();
    const q = useQuery({ queryKey: ['subscription-admin'], queryFn: () => api.get<AdminList>('/api/subscriptions/admin') });
    const [extraGb, setExtraGb] = useState<Record<number, string>>({});

    const patchCompany = useMutation({
        mutationFn: ({ companyId, body }: { companyId: number; body: Record<string, unknown> }) => api.patch(`/api/subscriptions/admin/companies/${companyId}`, body),
        onSuccess: () => {
            toast.success('Studio subscription updated.');
            void qc.invalidateQueries({ queryKey: ['subscription-admin'] });
        },
        onError: (e: Error) => toast.error(e.message),
    });
    const patchPlan = useMutation({
        mutationFn: ({ id, body }: { id: number; body: Record<string, unknown> }) => api.patch(`/api/subscriptions/admin/plans/${id}`, body),
        onSuccess: () => {
            toast.success('Plan saved.');
            void qc.invalidateQueries({ queryKey: ['subscription-admin'] });
        },
        onError: (e: Error) => toast.error(e.message),
    });

    if (!hasRole('SUPER_ADMIN', 'STUDIO_OWNER')) {
        return <Alert tone="error" title="Restricted">Only the studio owner or super admin can configure plans.</Alert>;
    }
    if (q.isLoading) return <Loading />;
    if (q.error) return <ErrorState error={q.error} onRetry={() => q.refetch()} />;
    const data = q.data!;

    return (
        <div className="space-y-6">
            <PageHeader title="Plan configuration" subtitle="Change prices and limits for this studio database. Every change is written to the audit log." />
            <Card title="Studios approaching limits">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead>
                            <tr className="border-b text-stone-500">
                                <th className="py-2">Studio</th>
                                <th>Plan</th>
                                <th>Status</th>
                                <th>Storage</th>
                                <th>Delivery</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {data.items.map((row) => (
                                <tr key={row.companyId} className="border-b border-stone-100 align-top">
                                    <td className="py-2 font-medium">{row.name}</td>
                                    <td>
                                        <select
                                            className="rounded border border-stone-300 px-2 py-1"
                                            defaultValue={row.planCode}
                                            onChange={(e) => patchCompany.mutate({ companyId: row.companyId, body: { planCode: e.target.value } })}
                                        >
                                            {data.plans.map((p) => (
                                                <option key={p.code} value={p.code}>{p.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td>
                                        <StatusBadge status={row.status} />
                                        <select
                                            className="mt-1 block rounded border border-stone-300 px-2 py-1 text-xs"
                                            defaultValue={row.status}
                                            onChange={(e) => patchCompany.mutate({ companyId: row.companyId, body: { status: e.target.value } })}
                                        >
                                            {['trial', 'active', 'payment_pending', 'past_due', 'grace', 'expired', 'cancelled'].map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className={row.storage.tone !== 'ok' ? 'text-amber-800' : ''}>{row.storage.usedGb} / {row.storage.limitGb} GB</td>
                                    <td className={row.bandwidth.tone !== 'ok' ? 'text-amber-800' : ''}>{row.bandwidth.usedGb} / {row.bandwidth.limitGb} GB</td>
                                    <td className="space-y-1">
                                        <div className="flex gap-1">
                                            <Input
                                                className="w-20"
                                                placeholder="GB"
                                                value={extraGb[row.companyId] ?? ''}
                                                onChange={(e) => setExtraGb((m) => ({ ...m, [row.companyId]: e.target.value }))}
                                            />
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                onClick={() => patchCompany.mutate({ companyId: row.companyId, body: { extraStorageGb: Number(extraGb[row.companyId] || 0) } })}
                                            >
                                                Add storage
                                            </Button>
                                        </div>
                                        <p className="text-xs text-stone-500">Renews {date(row.cycleEnd)}</p>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            {hasRole('SUPER_ADMIN') && (
                <Card title="Plan prices and limits">
                    <div className="space-y-6">
                        {data.plans.map((p) => (
                            <form
                                key={p.id}
                                className="grid gap-3 border-b border-stone-100 pb-4 md:grid-cols-4"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    const fd = new FormData(e.currentTarget);
                                    patchPlan.mutate({
                                        id: p.id,
                                        body: {
                                            name: String(fd.get('name')),
                                            price_paise: Math.round(Number(fd.get('price')) * 100),
                                            storage_bytes: Math.round(Number(fd.get('storageGb')) * GiB),
                                            bandwidth_bytes: Math.round(Number(fd.get('bandwidthGb')) * GiB),
                                            grace_days: Number(fd.get('grace')),
                                            priority_support: fd.get('priority') ? 1 : 0,
                                        },
                                    });
                                }}
                            >
                                <Input name="name" label="Name" defaultValue={p.name} />
                                <Input name="price" label="Monthly ₹" type="number" defaultValue={p.price_paise / 100} />
                                <Input name="storageGb" label="Storage GB" type="number" defaultValue={Math.round(p.storage_bytes / GiB)} />
                                <Input name="bandwidthGb" label="Delivery GB / month" type="number" defaultValue={Math.round(p.bandwidth_bytes / GiB)} />
                                <Input name="grace" label="Grace days" type="number" defaultValue={p.grace_days} />
                                <label className="flex items-end gap-2 text-sm">
                                    <input type="checkbox" name="priority" defaultChecked={!!p.priority_support} />
                                    Priority support
                                </label>
                                <div className="md:col-span-4">
                                    <Button type="submit" size="sm" loading={patchPlan.isPending}>Save {p.code}</Button>
                                    <span className="ml-2 text-xs text-stone-500">{money(p.price_paise)} · {p.is_active ? 'active' : 'hidden'}</span>
                                </div>
                            </form>
                        ))}
                    </div>
                </Card>
            )}
        </div>
    );
}
