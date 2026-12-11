import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowDown, ArrowUp, Copy, ImagePlus, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button, Card } from '../../components/ui';
import { Field, Input, Select, Textarea } from '../../components/ui/Form';
import { EmptyState, QueryState } from '../../components/ui/Data';
import { useToast } from '../../components/ui/Toast';
import { useInvalidate } from '../../hooks';
import { api, getStudioSlug } from '../../services/api';

type Kind = 'product' | 'gallery';

interface PageImage {
    name: string;
    url: string;
}

interface TrackablePage {
    id: number;
    kind: Kind;
    title: string;
    description: string | null;
    images: PageImage[];
    coverUrl: string | null;
    coverIndex: number;
    websiteUrl: string | null;
    websiteIcon: string | null;
    attachmentName: string | null;
    attachmentUrl: string | null;
    youtubeUrl: string | null;
    youtubeId: string | null;
    mapQuery: string | null;
    shareMessage: string | null;
    token: string;
    stats?: { views: number; clients: number; lastOpenedAt: string | null };
}

interface DraftImage {
    id: string;
    file: File;
    preview: string;
}

const ICONS = [
    { id: 'globe', label: 'Website' },
    { id: 'link', label: 'Link' },
    { id: 'file', label: 'File' },
    { id: 'image', label: 'Image' },
    { id: 'video', label: 'Video' },
    { id: 'map', label: 'Map' },
    { id: 'phone', label: 'Phone' },
];

const shareLink = (token: string, client: string) => {
    const url = new URL(`/p/${token}`, window.location.origin);
    const studio = getStudioSlug();
    if (studio) url.searchParams.set('studio', studio);
    if (client.trim()) url.searchParams.set('client', client.trim());
    return url.toString();
};

const fillMessage = (message: string, title: string, link: string, client: string) =>
    message.replaceAll('{link}', link).replaceAll('@clientName', client.trim() || 'there').replaceAll('{title}', title);

export default function TrackablePages() {
    const toast = useToast();
    const invalidate = useInvalidate();
    const list = useQuery({ queryKey: ['trackable-pages'], queryFn: () => api.get<TrackablePage[]>('/api/pages') });
    const [mode, setMode] = useState<'list' | 'pick' | 'edit' | 'preview'>('list');
    const [kind, setKind] = useState<Kind>('product');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [images, setImages] = useState<DraftImage[]>([]);
    const [cover, setCover] = useState(0);
    const [websiteUrl, setWebsiteUrl] = useState('');
    const [websiteIcon, setWebsiteIcon] = useState('globe');
    const [attachment, setAttachment] = useState<File | null>(null);
    const [attachmentIcon, setAttachmentIcon] = useState('file');
    const [youtubeUrl, setYoutubeUrl] = useState('');
    const [mapQuery, setMapQuery] = useState('');
    const [created, setCreated] = useState<TrackablePage | null>(null);
    const [clientName, setClientName] = useState('');
    const [message, setMessage] = useState('');

    const reset = () => {
        setTitle('');
        setDescription('');
        images.forEach((image) => URL.revokeObjectURL(image.preview));
        setImages([]);
        setCover(0);
        setWebsiteUrl('');
        setWebsiteIcon('globe');
        setAttachment(null);
        setAttachmentIcon('file');
        setYoutubeUrl('');
        setMapQuery('');
        setClientName('');
    };

    const start = (next: Kind) => {
        reset();
        setKind(next);
        setCreated(null);
        setMode('edit');
    };

    const move = (index: number, dir: -1 | 1) => {
        const next = index + dir;
        if (next < 0 || next >= images.length) return;
        const copy = images.slice();
        const [item] = copy.splice(index, 1);
        copy.splice(next, 0, item);
        setImages(copy);
        setCover((current) => (current === index ? next : current === next ? index : current));
    };

    const create = useMutation({
        mutationFn: async () => {
            const body = new FormData();
            body.append('payload', JSON.stringify({
                kind,
                title,
                description,
                coverIndex: cover,
                websiteUrl,
                websiteIcon,
                attachmentIcon,
                youtubeUrl,
                mapQuery,
            }));
            images.forEach((image) => body.append('images', image.file));
            if (attachment) body.append('attachment', attachment);
            return (await api.post<TrackablePage>('/api/pages', body));
        },
        onSuccess: (page) => {
            setCreated(page);
            setMessage(page.shareMessage ?? '');
            setMode('preview');
            invalidate(['trackable-pages']);
            toast.success('Page created');
        },
        onError: (error) => toast.error(error),
    });

    const saveMessage = useMutation({
        mutationFn: () => api.put<TrackablePage>(`/api/pages/${created!.id}/message`, { shareMessage: message }),
        onSuccess: (page) => {
            setCreated(page);
            toast.success('Default message saved');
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

    const link = created ? shareLink(created.token, clientName) : '';
    const outgoing = useMemo(() => (created ? fillMessage(message, created.title, link, clientName) : ''), [created, message, link, clientName]);

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-2xl font-semibold text-stone-900">Trackable pages</h1>
                    <p className="mt-1 text-sm text-stone-500">Create a product, event, or photo page, then share a link that tells you when a client opens it.</p>
                </div>
                {mode === 'list' ? <Button icon={<Plus className="size-4" />} onClick={() => setMode('pick')}>New page</Button> : <Button variant="secondary" onClick={() => setMode('list')}>All pages</Button>}
            </div>

            {mode === 'pick' && (
                <div className="grid gap-3 sm:grid-cols-2">
                    <button type="button" className="rounded-2xl border border-stone-200 bg-white p-5 text-left" onClick={() => start('gallery')}>
                        <p className="font-semibold">Image gallery</p>
                        <p className="mt-1 text-sm text-stone-500">Showcase photos only. Reorder them and choose the cover.</p>
                    </button>
                    <button type="button" className="rounded-2xl border border-stone-200 bg-white p-5 text-left" onClick={() => start('product')}>
                        <p className="font-semibold">Product or event page</p>
                        <p className="mt-1 text-sm text-stone-500">Title, text, photos, a website link, a file, a YouTube video, and a map.</p>
                    </button>
                </div>
            )}

            {mode === 'edit' && (
                <Card title={kind === 'gallery' ? 'Image gallery' : 'Product or event page'}>
                    <div className="grid gap-4">
                        <Field label="Page title">
                            <Input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Wedding collection" />
                        </Field>
                        {kind === 'product' && (
                            <Field label="Description">
                                <Textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} placeholder="Use @clientName to insert the client’s name" />
                            </Field>
                        )}
                        <Field label="Images">
                            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-stone-300 px-3 py-2 text-sm">
                                <ImagePlus className="size-4" />
                                Upload images
                                <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="hidden"
                                    onChange={(event) => {
                                        const files = [...(event.target.files ?? [])];
                                        setImages((current) => [...current, ...files.map((file) => ({ id: `${file.name}-${file.size}-${Math.random()}`, file, preview: URL.createObjectURL(file) }))]);
                                        event.target.value = '';
                                    }}
                                />
                            </label>
                            <ul className="mt-3 space-y-2">
                                {images.map((image, index) => (
                                    <li key={image.id} className="flex items-center gap-3 rounded-xl border border-stone-100 p-2">
                                        <img src={image.preview} alt="" className="size-14 rounded-lg object-cover" />
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium">{image.file.name}</p>
                                            {cover === index && <p className="text-xs text-amber-700">Cover image</p>}
                                        </div>
                                        <Button size="sm" variant="secondary" onClick={() => setCover(index)}>Set as cover</Button>
                                        <button type="button" aria-label="Move up" onClick={() => move(index, -1)}><ArrowUp className="size-4" /></button>
                                        <button type="button" aria-label="Move down" onClick={() => move(index, 1)}><ArrowDown className="size-4" /></button>
                                    </li>
                                ))}
                            </ul>
                        </Field>
                        {kind === 'product' && (
                            <>
                                <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                                    <Field label="Website link">
                                        <Input value={websiteUrl} onChange={(event) => setWebsiteUrl(event.target.value)} placeholder="https://" />
                                    </Field>
                                    <Select label="Icon" value={websiteIcon} onChange={(event) => setWebsiteIcon(event.target.value)} options={ICONS.map((icon) => ({ value: icon.id, label: icon.label }))} />
                                </div>
                                <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                                    <Field label="File attachment">
                                        <Input type="file" onChange={(event) => setAttachment(event.target.files?.[0] ?? null)} />
                                    </Field>
                                    <Select label="Icon" value={attachmentIcon} onChange={(event) => setAttachmentIcon(event.target.value)} options={ICONS.map((icon) => ({ value: icon.id, label: icon.label }))} />
                                </div>
                                <Field label="YouTube video">
                                    <Input value={youtubeUrl} onChange={(event) => setYoutubeUrl(event.target.value)} placeholder="https://www.youtube.com/watch?v=" />
                                </Field>
                                <Field label="Location map">
                                    <Input value={mapQuery} onChange={(event) => setMapQuery(event.target.value)} placeholder="Postal code or address" />
                                </Field>
                            </>
                        )}
                        <div>
                            <Button loading={create.isPending} disabled={title.trim().length < 2} onClick={() => create.mutate()}>Create & preview</Button>
                        </div>
                    </div>
                </Card>
            )}

            {mode === 'preview' && created && (
                <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
                    <PagePreview page={created} clientName={clientName} />
                    <Card title="Share with a client">
                        <div className="grid gap-3">
                            <Field label="Client name">
                                <Input value={clientName} onChange={(event) => setClientName(event.target.value)} placeholder="Priya" />
                            </Field>
                            <Field label="Default message">
                                <Textarea rows={5} value={message} onChange={(event) => setMessage(event.target.value)} />
                            </Field>
                            <p className="whitespace-pre-wrap rounded-xl bg-stone-50 p-3 text-sm text-stone-700">{outgoing}</p>
                            <div className="flex flex-wrap gap-2">
                                <Button size="sm" variant="secondary" icon={<Copy className="size-4" />} onClick={() => navigator.clipboard.writeText(outgoing).then(() => toast.success('Message copied'))}>Copy message</Button>
                                <Button size="sm" variant="secondary" onClick={() => saveMessage.mutate()} loading={saveMessage.isPending}>Save message</Button>
                                <a className="inline-flex items-center rounded-xl bg-emerald-600 px-3 py-2 text-sm font-medium text-white" href={`https://wa.me/?text=${encodeURIComponent(outgoing)}`} target="_blank" rel="noreferrer">WhatsApp</a>
                            </div>
                            <p className="break-all text-xs text-stone-500">{link}</p>
                        </div>
                    </Card>
                </div>
            )}

            {mode === 'list' && (
                <QueryState query={list} isEmpty={(rows) => rows.length === 0} empty={<EmptyState title="No pages yet" action={<Button onClick={() => setMode('pick')}>Create a page</Button>} />}>
                    {(rows) => (
                        <div className="grid gap-3">
                            {rows.map((page) => (
                                <Card key={page.id}>
                                    <div className="flex items-start gap-3">
                                        {page.coverUrl && <img src={page.coverUrl} alt="" className="size-16 rounded-xl object-cover" />}
                                        <div className="min-w-0 flex-1">
                                            <p className="font-semibold">{page.title}</p>
                                            <p className="text-sm text-stone-500">{page.kind === 'gallery' ? 'Image gallery' : 'Product or event'} · {page.stats?.views ?? 0} opens</p>
                                        </div>
                                        <Button size="sm" variant="secondary" onClick={() => { setCreated(page); setMessage(page.shareMessage ?? ''); setMode('preview'); }}>Preview</Button>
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
                {page.images.length > 1 && (
                    <div className="grid grid-cols-3 gap-2">
                        {page.images.map((image) => <img key={image.url} src={image.url} alt={image.name} className="h-24 w-full rounded-lg object-cover" />)}
                    </div>
                )}
                {page.youtubeId && (
                    <iframe title="Video" className="aspect-video w-full rounded-xl" src={`https://www.youtube.com/embed/${page.youtubeId}`} allowFullScreen />
                )}
                {map && <iframe title="Map" className="h-56 w-full rounded-xl" src={map} />}
                <div className="flex flex-wrap gap-2">
                    {page.websiteUrl && <a className="rounded-full bg-stone-900 px-3 py-1.5 text-sm text-white" href={page.websiteUrl} target="_blank" rel="noreferrer">Open website</a>}
                    {page.attachmentUrl && <a className="rounded-full border border-stone-300 px-3 py-1.5 text-sm" href={page.attachmentUrl}>{page.attachmentName || 'Download file'}</a>}
                </div>
            </div>
        </article>
    );
}
