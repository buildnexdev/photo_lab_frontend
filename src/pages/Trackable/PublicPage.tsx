import { useQuery } from '@tanstack/react-query';
import { useParams, useSearchParams } from 'react-router';
import { PagePreview } from '../Admin/TrackablePages';
import { QueryState } from '../../components/ui/Data';
import { api } from '../../services/api';
import type { ComponentProps } from 'react';

type PageData = ComponentProps<typeof PagePreview>['page'];

export default function PublicTrackablePage() {
    const { token = '', studio } = useParams();
    const [params] = useSearchParams();
    const client = params.get('client') ?? '';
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
                    {(data) => <PagePreview page={data} clientName={client} />}
                </QueryState>
            </div>
        </main>
    );
}
