import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Copy, FileText, Globe, Image as ImageIcon, ImagePlus, Link2, MapPin, Phone, Plus, Trash2, Video } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CustomerPicker } from '../../components/customer/CustomerPicker';
import { Button, Card } from '../../components/ui';
import { Field, Input, Select, Textarea } from '../../components/ui/Form';
import { EmptyState, QueryState } from '../../components/ui/Data';
import { useToast } from '../../components/ui/Toast';
import { useInvalidate } from '../../hooks';
import { useAuth } from '../../hooks/useAuth';
import { useSite } from '../../utils/site';
import { api, companyPageSlug, getStudioSlug, pageShareOrigin, type Paged } from '../../services/api';

interface PageImage {
    key?: string;
    name: string;
    url: string;
}

interface TrackablePage {
    id: number;
    title: string;
    description: string | null;
    images: PageImage[];
    coverUrl: string | null;
    coverIndex: number;
    websiteUrl: string | null;
    websiteIcon: string | null;
    attachmentName: string | null;
    attachmentIcon: string | null;
    attachmentUrl: string | null;
    youtubeUrl: string | null;
    youtubeId: string | null;
    mapQuery: string | null;
    shareMessage: string | null;
    token: string;
    customerId?: number | null;
    eventId?: number | null;
    customerName?: string | null;
    eventTitle?: string | null;
    stats?: { views: number; clients: number; lastOpenedAt: string | null };
}

interface DraftImage {
    id: string;
    file: File;
    preview: string;
}

const ICONS: { id: string; label: string; Icon: LucideIcon }[] = [
    { id: 'globe', label: 'Website', Icon: Globe },
    { id: 'link', label: 'Link', Icon: Link2 },
    { id: 'file', label: 'File', Icon: FileText },
    { id: 'image', label: 'Image', Icon: ImageIcon },
    { id: 'video', label: 'Video', Icon: Video },
    { id: 'map', label: 'Map', Icon: MapPin },
    { id: 'phone', label: 'Phone', Icon: Phone },
];

const iconOf = (id: string | null | undefined) => ICONS.find((icon) => icon.id === id)?.Icon ?? Globe;

const shareLink = (token: string, companyName: string) => {
    const brand = companyPageSlug(companyName) || getStudioSlug();
    const origin = pageShareOrigin();
    if (brand) return `${origin}/p/${encodeURIComponent(brand)}/${token}`;
    return `${origin}/p/${token}`;
};

const openCount = (page: TrackablePage) => {
    const views = page.stats?.views ?? 0;
    return `${views} ${views === 1 ? 'open' : 'opens'}`;
};

const lastOpenedLine = (page: TrackablePage) => {
    const last = page.stats?.lastOpenedAt;
    if (!last) return 'Not opened yet';
    const at = new Date(last);
    const date = at.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const time = at.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: true });
    return `Last opened ${date} at ${time}`;
};

function GreenDot() {
    return <span className="inline-block size-2 shrink-0 rounded-full bg-emerald-500" aria-hidden />;
}

const fillMessage = (message: string, title: string, link: string, client: string) =>
    message.replaceAll('{link}', link).replaceAll('@clientName', client.trim() || 'there').replaceAll('{title}', title);

export default function TrackablePages() {
    const toast = useToast();
    const { user } = useAuth();
    const site = useSite();
    const invalidate = useInvalidate();
    const companyName = user?.companyName?.trim() || site.data?.studio?.name?.trim() || '';
    const list = useQuery({ queryKey: ['trackable-pages'], queryFn: () => api.get<TrackablePage[]>('/api/pages') });
    const [mode, setMode] = useState<'list' | 'edit' | 'preview'>('list');
    const [editingId, setEditingId] = useState<number | null>(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [slots, setSlots] = useState<Array<{ kind: 'saved'; image: PageImage } | { kind: 'new'; image: DraftImage }>>([]);
    const [cover, setCover] = useState(0);
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [websiteIcon, setWebsiteIcon] = useState('globe');
    const [attachment, setAttachment] = useState<File | null>(null);
    const [attachmentName, setAttachmentName] = useState<string | null>(null);
    const [attachmentIcon, setAttachmentIcon] = useState('file');
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [mapQuery, setMapQuery] = useState('');
    const [created, setCreated] = useState<TrackablePage | null>(null);
    const [clientName, setClientName] = useState('');
    const [message, setMessage] = useState('');
    const [customerId, setCustomerId] = useState<number | null>(null);
    const [eventId, setEventId] = useState('');
    const events = useQuery({
        queryKey: ['events', 'picker', customerId],
        queryFn: () => api.get<Paged<{ id: number; title: string }>>('/api/events', { page: 1, pageSize: 100, customerId: customerId! }),
        enabled: Boolean(customerId),
    });

    const combined = slots;

    const reset = () => {
        setEditingId(null);
        setTitle('');
        setDescription('');
        slots.forEach((slot) => { if (slot.kind === 'new') URL.revokeObjectURL(slot.image.preview); });
        setSlots([]);
        setCover(0);
        setWebsiteUrl('');
        setWebsiteIcon('globe');
        setAttachment(null);
        setAttachmentName(null);
        setAttachmentIcon('file');
        setYoutubeUrl('');
        setMapQuery('');
        setClientName('');
        setCustomerId(null);
        setEventId('');
    };

    const startNew = () => {
        reset();
        setCreated(null);
        setMode('edit');
    };

    const startEdit = (page: TrackablePage) => {
        slots.forEach((slot) => { if (slot.kind === 'new') URL.revokeObjectURL(slot.image.preview); });
        setEditingId(page.id);
        setCreated(page);
        setTitle(page.title);
        setDescription(page.description ?? '');
        setSlots(page.images.map((image) => ({ kind: 'saved' as const, image })));
        setCover(page.coverIndex ?? 0);
        setWebsiteUrl(page.websiteUrl ?? '');
        setWebsiteIcon(page.websiteIcon ?? 'globe');
        setAttachment(null);
        setAttachmentName(page.attachmentName);
        setAttachmentIcon('file');
        setYoutubeUrl(page.youtubeUrl ?? '');
        setMapQuery(page.mapQuery ?? '');
        setMessage(page.shareMessage ?? '');
        setCustomerId(page.customerId ?? null);
        setEventId(page.eventId ? String(page.eventId) : '');
        if (page.customerName) setClientName(page.customerName);
        setMode('edit');
    };

    const move = (index: number, dir: -1 | 1) => {
        const next = index + dir;
        if (next < 0 || next >= slots.length) return;
        setSlots((current) => {
            const copy = current.slice();
            const [item] = copy.splice(index, 1);
            copy.splice(next, 0, item);
            return copy;
        });
        setCover((current) => (current === index ? next : current === next ? index : current));
    };

    const removeCombined = (index: number) => {
        setSlots((current) => {
            const entry = current[index];
            if (entry?.kind === 'new') URL.revokeObjectURL(entry.image.preview);
            return current.filter((_, i) => i !== index);
        });
        setCover((current) => (index === current ? 0 : index < current ? current - 1 : current));
    };

    const payload = () => {
        let newIndex = 0;
        const order = combined.map((entry) => (entry.kind === 'saved' ? entry.image.key ?? '' : `__new_${newIndex++}`)).filter(Boolean);
        return {
            kind: 'product' as const,
            title,
            description,
            coverIndex: cover,
            websiteUrl,
            websiteIcon,
            attachmentIcon,
            youtubeUrl,
            mapQuery,
            keepKeys: combined.filter((entry) => entry.kind === 'saved').map((entry) => entry.image.key).filter((key): key is string => Boolean(key)),
            order,
            customerId,
            eventId: eventId ? Number(eventId) : null,
        };
    };

    const formData = () => {
        const body = new FormData();
        body.append('payload', JSON.stringify(payload()));
        combined.filter((entry) => entry.kind === 'new').forEach((entry) => body.append('images', entry.image.file));
        if (attachment) body.append('attachment', attachment);
        return body;
    };

    const save = useMutation({
        mutationFn: async () => {
            if (editingId) return api.put<TrackablePage>(`/api/pages/${editingId}`, formData());
            return api.post<TrackablePage>('/api/pages', formData());
        },
        onSuccess: (page) => {
            setCreated(page);
            setEditingId(page.id);
            slots.forEach((slot) => { if (slot.kind === 'new') URL.revokeObjectURL(slot.image.preview); });
            setSlots(page.images.map((image) => ({ kind: 'saved' as const, image })));
            setAttachment(null);
            setAttachmentName(page.attachmentName);
            setCover(page.coverIndex);
            setMessage(page.shareMessage ?? '');
            setMode('preview');
            invalidate(['trackable-pages', 'customers']);
            toast.success(editingId ? 'Page updated' : 'Page created');
        },
        onError: (error) => toast.error(error),
    });

    const remove = useMutation({
        mutationFn: (id: number) => api.del(`/api/pages/${id}`),
        onSuccess: () => {
            invalidate(['trackable-pages']);
            toast.success('Page deleted');
        },
        onError: (error) => toast.error(error),
    });

    const link = created ? shareLink(created.token, companyName) : '';
    const outgoing = useMemo(() => (created ? fillMessage(message, created.title, link, clientName) : ''), [created, message, link, clientName]);
    const copy = (text: string, ok: string) => navigator.clipboard.writeText(text).then(() => toast.success(ok));

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-semibold text-stone-900">Client pages</h1>
                    <p className="mt-1 text-sm text-stone-500">Build one page for a client, share the link, and see when they open it.</p>
                </div>
                {mode === 'list' ? <Button icon={<Plus className="size-4" />} onClick={startNew}>New page</Button> : <Button variant="secondary" onClick={() => setMode('list')}>All pages</Button>}
            </div>

            {mode === 'edit' && (
                <Card title={editingId ? 'Edit page' : 'New page'}>
                    <div className="grid gap-4">
                        <div className="grid gap-3 sm:grid-cols-2">
                            <CustomerPicker
                                value={customerId}
                                initial={customerId && clientName ? { id: customerId, name: clientName, email: null, phone: null } : null}
                                onChange={(customer) => {
                                    setCustomerId(customer?.id ?? null);
                                    setEventId('');
                                    setClientName(customer?.name ?? '');
                                }}
                            />
                            <Select
                                label="Event"
                                value={eventId}
                                placeholder={customerId ? 'Optional event' : 'Select a customer first'}
                                disabled={!customerId}
                                options={(events.data?.items ?? []).map((row) => ({ value: row.id, label: row.title }))}
                                onChange={(event) => setEventId(event.target.value)}
                            />
                        </div>
                        <Field label="Page title">
                            <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Wedding collection" />
                        </Field>
                        <Field label="Description">
                            <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} placeholder="Optional. Use @clientName to insert the client’s name" />
                        </Field>
                        <Field label="Images" hint="Upload more at any time. The cover is the first photo the client sees.">
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-300 px-3 py-2 text-sm">
                                <ImagePlus className="size-4" />
                                Add images
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={(event) => {
                                        const files = [...(event.target.files ?? [])];
                                        setSlots((current) => [...current, ...files.map((file) => ({ kind: 'new' as const, image: { id: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file) } }))]);
                                        event.target.value = '';
                                    }}
                                />
                            </label>
                            <ul className="mt-3 space-y-2">
                                {combined.map((entry, index) => (
                                    <li key={entry.kind === 'saved' ? entry.image.key ?? entry.image.url : entry.image.id} className="flex items-center gap-3 rounded-xl border border-stone-100 p-2">
                                        <img src={entry.kind === 'saved' ? entry.image.url : entry.image.preview} alt="" className="size-14 rounded-lg object-cover" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">{entry.kind === 'saved' ? entry.image.name : entry.image.file.name}</p>
                                            {cover === index && <p className="text-xs text-amber-700">Cover image</p>}
                                        </div>
                                        <Button size="sm" variant="secondary" onClick={() => setCover(index)}>Set as cover</Button>
                                        <button type="button" aria-label="Move up" onClick={() => move(index, -1)}><ArrowUp className="size-4" /></button>
                                        <button type="button" aria-label="Move down" onClick={() => move(index, 1)}><ArrowDown className="size-4" /></button>
                                        <button type="button" aria-label="Remove image" onClick={() => removeCombined(index)}><Trash2 className="size-4 text-stone-400" /></button>
                                    </li>
                                ))}
                            </ul>
                        </Field>
                        <Field label="Website link">
                            <div className="flex w-full flex-nowrap items-center gap-2">
                                <Input value={websiteUrl} onChange={(event) => setWebsiteUrl(event.target.value)} placeholder="https://" wrapperClassName="min-w-0 flex-1" />
                                <Select value={websiteIcon} onChange={(event) => setWebsiteIcon(event.target.value)} options={ICONS.map((icon) => ({ value: icon.id, label: icon.label }))} wrapperClassName="w-40 shrink-0" />
                            </div>
                        </Field>
                        <Field label="File attachment" hint={attachmentName ? `Current file: ${attachmentName}` : undefined}>
                            <div className="flex w-full flex-nowrap items-center gap-2">
                                <Input type="file" className="py-0 leading-10 file:mr-3 file:h-10 file:rounded-lg file:border-0 file:bg-stone-100 file:px-3 file:text-sm" onChange={(event) => setAttachment(event.target.files?.[0] ?? null)} wrapperClassName="min-w-0 flex-1" />
                                <Select value={attachmentIcon} onChange={(event) => setAttachmentIcon(event.target.value)} options={ICONS.map((icon) => ({ value: icon.id, label: icon.label }))} wrapperClassName="w-40 shrink-0" />
                            </div>
                        </Field>
                        <Field label="YouTube video">
                            <Input value={youtubeUrl} onChange={(event) => setYoutubeUrl(event.target.value)} placeholder="https://www.youtube.com/watch?v=" />
                        </Field>
                        <Field label="Location map">
                            <Input value={mapQuery} onChange={(event) => setMapQuery(event.target.value)} placeholder="Postal code or address" />
                        </Field>
                        <div>
                            <Button loading={save.isPending} disabled={title.trim().length < 2} onClick={() => save.mutate()}>
                                {editingId ? 'Save & preview' : 'Create & preview'}
                            </Button>
                        </div>
                    </div>
                </Card>
            )}

            {mode === 'preview' && created && (
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,400px)]">
                    <div className="space-y-3">
                        <div className="flex justify-end">
                            <Button variant="secondary" onClick={() => startEdit(created)}>Add images or edit</Button>
                        </div>
                        <PagePreview page={created} clientName={clientName} />
                    </div>
                    <Card title="Share with a client">
                        <div className="grid gap-3">
                            <div className="text-sm text-stone-600">
                                <p>{openCount(created)}</p>
                                <p className="flex items-center gap-2"><GreenDot />{lastOpenedLine(created)}</p>
                            </div>
                            <Field label="Client name">
                                <Input value={clientName} onChange={(event) => setClientName(event.target.value)} placeholder="Priya" />
                            </Field>
                            <p className="whitespace-pre-wrap break-all rounded-xl bg-stone-50 p-3 text-sm text-stone-700">{outgoing}</p>
                            <div className="flex flex-wrap gap-2">
                                <Button icon={<Copy className="size-4" />} variant="secondary" onClick={() => copy(outgoing, 'Copied')}>Copy</Button>
                                <a className="inline-flex items-center rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white" href={`https://wa.me/?text=${encodeURIComponent(outgoing)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                            </div>
                        </div>
                    </Card>
                </div>
            )}

            {mode === 'list' && (
                <QueryState query={list} isEmpty={(rows) => rows.length === 0} empty={<EmptyState title="No pages yet" action={<Button onClick={startNew}>Create a page</Button>} />}>
                    {(rows) => (
                        <div className="grid gap-3">
                            {rows.map((page) => (
                                <Card key={page.id}>
                                    <div className="flex items-start gap-3">
                                        {page.coverUrl && <img src={page.coverUrl} alt="" className="size-16 rounded-xl object-cover" />}
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold">{page.title}</p>
                                            <p className="text-sm text-stone-500">{[page.customerName, page.eventTitle].filter(Boolean).join(' · ') || 'Not linked to a customer'}</p>
                                            <p className="text-sm text-stone-500">{page.images.length} photos · {openCount(page)}</p>
                                            <p className="flex items-center gap-2 text-sm text-stone-500"><GreenDot />{lastOpenedLine(page)}</p>
                                        </div>
                                        <Button size="sm" variant="secondary" onClick={() => { setCreated(page); setMessage(page.shareMessage ?? ''); setClientName(page.customerName ?? ''); setMode('preview'); }}>Share</Button>
                                        <Button size="sm" variant="secondary" onClick={() => startEdit(page)}>Edit</Button>
                                        <button type="button" aria-label="Delete page" onClick={() => remove.mutate(page.id)}><Trash2 className="size-4 text-stone-400" /></button>
                                    </div>
                                </Card>
                            ))}
                        </div>
                    )}
                </QueryState>
            )}
        </div>
    );
}

function PageAction({ href, icon, label, dark }: { href: string; icon: string | null | undefined; label: string; dark?: boolean }) {
    const Icon = iconOf(icon);
    return (
        <a className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-sm ${dark ? 'bg-stone-900 text-white' : 'border border-stone-300 text-stone-800'}`} href={href} target="_blank" rel="noreferrer">
            <Icon className="size-4" />
            {label}
        </a>
    );
}

export function PagePreview({ page, clientName = '' }: { page: TrackablePage; clientName?: string }) {
    const name = clientName.trim() || 'there';
    const title = page.title.replaceAll('@clientName', name);
    const description = page.description?.replaceAll('@clientName', name);
    const map = page.mapQuery ? `https://maps.google.com/maps?q=${encodeURIComponent(page.mapQuery)}&output=embed` : '';
    return (
        <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
            {page.coverUrl && <img src={page.coverUrl} alt="" className="h-64 w-full object-cover" />}
            <div className="space-y-4 p-5">
                <h2 className="text-2xl font-semibold">{title}</h2>
                {description && <p className="whitespace-pre-wrap text-sm text-stone-600">{description}</p>}
                {page.images.length > 0 && (
                    <div className="flex flex-col gap-4">
                        {page.images.map((image) => (
                            <img
                                key={image.key ?? image.url}
                                src={image.url}
                                alt={image.name}
                                className="w-full rounded-xl bg-stone-50 object-contain"
                            />
                        ))}
                    </div>
                )}
                {page.youtubeId && (
                    <iframe title="Video" className="aspect-video w-full rounded-xl" src={`https://www.youtube.com/embed/${page.youtubeId}`} allowFullScreen />
                )}
                {map && <iframe title="Map" className="h-56 w-full rounded-xl" src={map} />}
                {(page.websiteUrl || page.attachmentUrl) && (
                    <div className="flex flex-nowrap items-center gap-3 overflow-x-auto">
                        {page.websiteUrl && <PageAction href={page.websiteUrl} icon={page.websiteIcon} label="Open website" dark />}
                        {page.attachmentUrl && <PageAction href={page.attachmentUrl} icon={page.attachmentIcon} label={page.attachmentName || 'Download file'} />}
                    </div>
                )}
            </div>
        </article>
    );
}
