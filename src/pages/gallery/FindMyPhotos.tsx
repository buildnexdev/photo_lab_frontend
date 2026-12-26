import { ArrowLeft, Camera, Download, ScanFace, Upload } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useParams } from 'react-router';
import { BrandMark } from '../../components/brand';
import { Loading } from '../../components/ui/Data';
import { Button, ButtonLink } from '../../components/ui';
import { api, errorMessage, type Paged } from '../../services/api';
import { extractToken } from './QrGallery';
import type { GalleryPhoto } from './types';
import './FindMyPhotos.scss';

interface Access {
    session: string;
    galleryId: number;
    expiresAt: number;
    title?: string | null;
}

type Step = 'capture' | 'camera' | 'results';

const storageKey = (token: string) => `pl_find_${token.slice(0, 24)}`;

export default function FindMyPhotos() {
    const { token: raw = '' } = useParams();
    const token = extractToken(raw);
    const [access, setAccess] = useState<Access | null>(null);
    const [error, setError] = useState(token ? '' : 'This find-photos link is not valid.');
    const [busy, setBusy] = useState(false);
    const [camOn, setCamOn] = useState(false);
    const [message, setMessage] = useState('');
    const [photos, setPhotos] = useState<GalleryPhoto[] | null>(null);
    const [downloading, setDownloading] = useState<number | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const fileRef = useRef<HTMLInputElement>(null);
    const stepRef = useRef<Step>('capture');

    const headers = access ? { 'X-Gallery-Session': access.session } : undefined;
    const step: Step = photos ? 'results' : camOn ? 'camera' : 'capture';

    const stopCam = () => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setCamOn(false);
    };

    const pushStep = (next: Step) => {
        if (stepRef.current === 'capture' && next !== 'capture') {
            history.pushState({ findStep: next }, '');
        } else if (next !== 'capture') {
            history.replaceState({ findStep: next }, '');
        }
        stepRef.current = next;
    };

    const goCapture = useCallback(() => {
        streamRef.current?.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
        setCamOn(false);
        setPhotos(null);
        setMessage('');
        setBusy(false);
        stepRef.current = 'capture';
        if (history.state && typeof history.state === 'object' && 'findStep' in history.state) {
            history.replaceState({}, '');
        }
    }, []);

    const exchange = useCallback(async () => {
        if (!token) return;
        setError('');
        try {
            const r = await api.post<{ session: string; expiresInHours: number; galleryId: number; title?: string | null }>(
                '/api/gallery/access',
                { token, openMode: 'qr' },
            );
            const a: Access = {
                session: r.session,
                galleryId: r.galleryId,
                expiresAt: Date.now() + r.expiresInHours * 3600_000,
                title: r.title ?? null,
            };
            sessionStorage.setItem(storageKey(token), JSON.stringify(a));
            setAccess(a);
        } catch (e) {
            setError(errorMessage(e));
        }
    }, [token]);

    useEffect(() => {
        if (!token || access || error) return;
        try {
            const saved = JSON.parse(sessionStorage.getItem(storageKey(token)) ?? 'null') as Access | null;
            if (saved && saved.expiresAt > Date.now() + 60_000) {
                setAccess(saved);
                return;
            }
        } catch {
            /* ignore */
        }
        void exchange();
    }, [token, access, error, exchange]);

    useEffect(() => () => stopCam(), []);

    useEffect(() => {
        const onPop = () => {
            if (stepRef.current !== 'capture') {
                streamRef.current?.getTracks().forEach((t) => t.stop());
                streamRef.current = null;
                setCamOn(false);
                setPhotos(null);
                setMessage('');
                setBusy(false);
                stepRef.current = 'capture';
            }
        };
        window.addEventListener('popstate', onPop);
        return () => window.removeEventListener('popstate', onPop);
    }, []);

    const startCam = async () => {
        setMessage('');
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 720 }, audio: false });
            streamRef.current = stream;
            setCamOn(true);
            pushStep('camera');
            requestAnimationFrame(() => {
                if (videoRef.current) videoRef.current.srcObject = stream;
            });
        } catch {
            setMessage('Camera was blocked. Use upload instead.');
        }
    };

    const searchFile = async (file: File) => {
        if (!access) return;
        setBusy(true);
        setMessage('');
        try {
            const form = new FormData();
            form.append('selfie', file);
            form.append('consent', 'true');
            const r = await api.send<Paged<GalleryPhoto>>('POST', `/api/gallery/${access.galleryId}/face-search`, form, headers);
            const items = r.data.items;
            setPhotos(items);
            pushStep('results');
            setMessage(
                items.length
                    ? `Photos matched. We found ${items.length} photo${items.length === 1 ? '' : 's'} that look like you.`
                    : r.message || 'No photos matched. Try a clearer front-facing selfie.',
            );
            stopCam();
        } catch (e) {
            setMessage(errorMessage(e));
        } finally {
            setBusy(false);
        }
    };

    const capture = async () => {
        const video = videoRef.current;
        if (!video) return;
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        canvas.getContext('2d')?.drawImage(video, 0, 0);
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
        if (!blob) return;
        await searchFile(new File([blob], 'selfie.jpg', { type: 'image/jpeg' }));
    };

    const onUpload = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.currentTarget.files?.[0];
        if (file) void searchFile(file);
        e.currentTarget.value = '';
    };

    const downloadOne = async (photo: GalleryPhoto) => {
        if (!access) return;
        setDownloading(photo.id);
        try {
            const detail = await api.get<{ preview_url: string; can_download: boolean }>(`/api/gallery/${access.galleryId}/photos/${photo.id}`, undefined, headers);
            const res = await fetch(detail.preview_url);
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `photo-${photo.id}.jpg`;
            a.click();
            URL.revokeObjectURL(url);
        } catch (e) {
            setMessage(errorMessage(e));
        } finally {
            setDownloading(null);
        }
    };

    return (
        <div className="find-photos min-h-dvh bg-ink-900 text-white">
            <header className="sticky top-0 z-20 border-b border-white/10 bg-ink-900/90 backdrop-blur">
                <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 px-4">
                    <div className="flex min-w-0 items-center gap-2">
                        {step !== 'capture' && access && (
                            <button type="button" className="find-photos__back" onClick={goCapture}>
                                <ArrowLeft className="size-4" />
                                Back
                            </button>
                        )}
                        <span className="flex items-center">
                            <BrandMark variant="light" className="h-8" />
                        </span>
                    </div>
                    <ButtonLink to="/contact" variant="secondary" size="sm" className="border-white/20 bg-white/10 text-white">
                        Help
                    </ButtonLink>
                </div>
            </header>
            <main className="mx-auto max-w-5xl px-4 py-8">
                {error ? (
                    <div className="mx-auto max-w-md py-16 text-center">
                        <ScanFace className="mx-auto size-12 text-white/30" />
                        <h1 className="mt-4 text-xl font-semibold">Link unavailable</h1>
                        <p className="mt-2 text-sm text-white/60">{error}</p>
                    </div>
                ) : !access ? (
                    <Loading className="min-h-[40vh] text-white/60" label="Opening find-my-photos…" />
                ) : photos ? (
                    <div>
                        <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                            <div>
                                <p className="text-xs uppercase tracking-wider text-amber-300">{access.title || 'Event gallery'}</p>
                                <h1 className="font-display text-2xl font-semibold">{photos.length ? 'Photos matched' : 'No photos matched'}</h1>
                                <p className="mt-1 text-sm text-white/70">
                                    {photos.length
                                        ? `We found ${photos.length} photo${photos.length === 1 ? '' : 's'} that look like you.`
                                        : 'Nothing matched this face. Try another selfie or upload.'}
                                </p>
                            </div>
                            <Button variant="secondary" icon={<ArrowLeft className="size-4" />} onClick={goCapture}>
                                Back
                            </Button>
                        </div>
                        {message && <p className={`mb-4 rounded-xl px-4 py-3 text-sm ${photos.length ? 'find-photos__ok' : 'find-photos__miss'}`}>{message}</p>}
                        {photos.length === 0 ? (
                            <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
                                <p className="text-white/80">Use a clear, front-facing photo in good light.</p>
                                <Button className="mt-4" onClick={goCapture}>
                                    Try selfie or upload again
                                </Button>
                            </div>
                        ) : (
                            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                {photos.map((p) => (
                                    <li key={p.id} className="overflow-hidden rounded-xl border border-white/10 bg-black/40">
                                        <img src={p.thumb_url} alt="" className="aspect-square w-full object-cover" />
                                        <button
                                            type="button"
                                            className="flex w-full items-center justify-center gap-2 py-2 text-xs font-semibold text-amber-200 hover:bg-white/10"
                                            disabled={downloading === p.id}
                                            onClick={() => void downloadOne(p)}
                                        >
                                            <Download className="size-3.5" />
                                            {downloading === p.id ? 'Saving…' : 'Download'}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                ) : (
                    <div className="mx-auto max-w-lg rounded-3xl border border-white/10 bg-black/40 p-6 shadow-2xl sm:p-8">
                        {camOn && (
                            <button type="button" className="find-photos__back mb-4" onClick={goCapture}>
                                <ArrowLeft className="size-4" />
                                Back
                            </button>
                        )}
                        <ScanFace className="size-10 text-amber-300" />
                        <p className="mt-3 text-xs uppercase tracking-wider text-amber-300">{access.title || 'Event'}</p>
                        <h1 className="mt-1 font-display text-2xl font-semibold">Find your photos</h1>
                        <p className="mt-2 text-sm text-white/70">
                            Take a selfie or upload a face photo. We only show pictures from this event that look like you.
                        </p>
                        <p className="find-photos__safe mt-4">Your photos are safe with us. Your selfie is used once to find matches and is not stored.</p>
                        {camOn && (
                            <div className="mt-5 overflow-hidden rounded-2xl border border-white/15 bg-black">
                                <video ref={videoRef} autoPlay playsInline muted className="aspect-[3/4] w-full object-cover" />
                                <Button className="mt-0 w-full rounded-none" loading={busy} onClick={() => void capture()}>
                                    Capture selfie
                                </Button>
                            </div>
                        )}
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            <Button icon={<Camera className="size-4" />} loading={busy && camOn} onClick={() => void startCam()}>
                                Take selfie
                            </Button>
                            <Button variant="secondary" icon={<Upload className="size-4" />} loading={busy && !camOn} onClick={() => fileRef.current?.click()}>
                                Upload photo
                            </Button>
                        </div>
                        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={onUpload} />
                        {message && <p className="mt-4 text-sm text-amber-200">{message}</p>}
                    </div>
                )}
            </main>
        </div>
    );
}
