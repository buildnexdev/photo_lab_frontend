import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router';
import { PagePreview } from '../Admin/TrackablePages';
import { QueryState } from '../../components/ui/Data';
import { api } from '../../services/api';
import type { ComponentProps } from 'react';

type PageData = ComponentProps<typeof PagePreview>['page'];

function nameFromSlug(slug: string) {
    return slug.replace(/-/g, ' ').replace(/\band\b/gi, '&').replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function PublicTrackablePage() {
    const { token = '', studio, slug = '' } = useParams();
    const [params] = useSearchParams();
    const client = params.get('client') ?? (slug ? nameFromSlug(slug) : '');
    const page = useQuery({
        queryKey: ['public-page', token, studio, client],
        queryFn: () => api.get<PageData>(`/api/public/pages/${token}`, { ...(client ? { client } : {}), ...(studio ? { studio } : {}) }),
        enabled: token.length > 0,
        staleTime: Infinity,
        refetchOnWindowFocus: false,
    });

    return (
        <main className="min-h-dvh bg-stone-100 px-4 py-8">
            <div className="mx-auto max-w-3xl">
                <QueryState query={page}>
                    {(data) => <PagePreview page={data} clientName={client || data.customerName || ''} />}
                </QueryState>
            </div>
        </main>
    );
}
