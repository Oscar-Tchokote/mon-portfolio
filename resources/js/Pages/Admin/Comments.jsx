import { Link, router } from '@inertiajs/react';
import { Check, EyeOff, MessageSquare, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { confirmAction } from '@/Components/Admin/ConfirmDialog';
import Pagination from '@/Components/Site/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate } from '@/lib/format';

const filters = [
    { key: 'all', label: 'Tous', test: () => true },
    { key: 'pending', label: 'En attente', test: (comment) => !comment.is_approved },
    { key: 'approved', label: 'Publiés', test: (comment) => comment.is_approved },
];

export default function Comments({ comments }) {
    const [filter, setFilter] = useState('all');
    const visible = comments.data.filter(filters.find((item) => item.key === filter).test);

    const toggle = (comment) => router.patch(route('admin.comments.toggle', comment.id), {}, { preserveScroll: true });
    const destroy = (comment) => {
        confirmAction({
            title: 'Supprimer ce commentaire ?',
            message: `Le commentaire de ${comment.name} sera définitivement supprimé.`,
            confirmLabel: 'Supprimer',
        }).then((confirmed) => confirmed && router.delete(route('admin.comments.destroy', comment.id), { preserveScroll: true }));
    };

    return (
        <AuthenticatedLayout title="Commentaires" subtitle="Les commentaires n'apparaissent sur le blog qu'une fois approuvés.">
            <div className="mb-5 flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1 sm:w-fit">
                {filters.map((item) => (
                    <button key={item.key} type="button" onClick={() => setFilter(item.key)} className={`tab ${filter === item.key ? 'tab-active' : ''}`}>
                        {item.label}
                        <span className={`font-mono text-[10px] ${filter === item.key ? 'text-bg/60' : 'text-muted/70'}`}>{comments.data.filter(item.test).length}</span>
                    </button>
                ))}
            </div>

            <div className="space-y-2">
                {visible.length === 0 && (
                    <div className="panel flex flex-col items-center px-6 py-16 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-line/60"><MessageSquare className="h-5 w-5 text-muted" /></span>
                        <p className="mt-4 font-medium">Aucun commentaire ici.</p>
                    </div>
                )}

                {visible.map((comment) => (
                    <article key={comment.id} className="panel group flex flex-col gap-4 p-4 transition duration-300 hover:border-fg/15 sm:flex-row sm:items-start sm:p-5">
                        <span className="avatar h-10 w-10 text-sm">{comment.name.charAt(0)}</span>
                        <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                <span className="font-semibold">{comment.name}</span>
                                {comment.is_approved
                                    ? <span className="status-success"><span className="status-dot" /> Publié</span>
                                    : <span className="status-warning"><span className="status-dot animate-pulse" /> En attente</span>}
                                <span className="font-mono text-[11px] text-muted">
                                    {formatDate(comment.created_at, 'fr', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                </span>
                            </div>
                            <p className="mt-0.5 text-xs text-muted">
                                {comment.email && <span>{comment.email} · </span>}
                                {comment.blog && (
                                    <Link href={route('blog.show', comment.blog.slug)} className="link-underline hover:text-accent">sur « {comment.blog.title} »</Link>
                                )}
                            </p>
                            <p className="mt-3 whitespace-pre-line rounded-xl bg-line/30 p-3.5 text-sm leading-relaxed">{comment.content}</p>
                        </div>
                        <div className="flex shrink-0 gap-1.5 sm:flex-col sm:items-stretch">
                            <button
                                type="button"
                                onClick={() => toggle(comment)}
                                className={`btn px-3.5 py-2 text-xs ${comment.is_approved ? 'border border-line hover:border-fg' : 'bg-fg text-bg hover:bg-accent hover:text-accent-fg'}`}
                            >
                                {comment.is_approved ? <><EyeOff className="h-3.5 w-3.5" /> Masquer</> : <><Check className="h-3.5 w-3.5" /> Approuver</>}
                            </button>
                            <button type="button" onClick={() => destroy(comment)} className="btn px-3.5 py-2 text-xs text-red-600 hover:bg-red-500/10 dark:text-red-400">
                                <Trash2 className="h-3.5 w-3.5" /> Supprimer
                            </button>
                        </div>
                    </article>
                ))}
            </div>
            <Pagination links={comments.links} />
        </AuthenticatedLayout>
    );
}
