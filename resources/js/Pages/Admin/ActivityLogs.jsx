import { History } from 'lucide-react';
import Pagination from '@/Components/Site/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate } from '@/lib/format';

export default function ActivityLogs({ logs }) {
    return (
        <AuthenticatedLayout title="Journal d'activité" subtitle="Toutes les actions effectuées dans l'administration.">
            <div className="panel overflow-hidden">
                {logs.data.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-line/60"><History className="h-5 w-5 text-muted" /></span>
                        <p className="mt-4 font-medium">Aucune activité enregistrée.</p>
                    </div>
                ) : (
                    <div className="scroll-thin overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-line bg-line/25">
                                <tr>
                                    {['Date', 'Action', 'Élément', 'Utilisateur', 'IP'].map((label) => (
                                        <th key={label} className="whitespace-nowrap px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted">{label}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {logs.data.map((log) => (
                                    <tr key={log.id} className="transition-colors duration-200 hover:bg-line/25">
                                        <td className="whitespace-nowrap px-5 py-3.5 font-mono text-[11px] text-muted">
                                            {formatDate(log.created_at, 'fr', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="inline-flex items-center gap-2 font-medium">
                                                <span className="h-1.5 w-1.5 rounded-full bg-accent" /> {log.action}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-muted">{log.subject ?? '—'}</td>
                                        <td className="px-5 py-3.5">
                                            {log.user ? (
                                                <span className="inline-flex items-center gap-2">
                                                    <span className="avatar h-6 w-6 text-[10px]">{log.user.name.charAt(0)}</span> {log.user.name}
                                                </span>
                                            ) : '—'}
                                        </td>
                                        <td className="px-5 py-3.5 font-mono text-[11px] text-muted">{log.ip_address}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <Pagination links={logs.links} />
        </AuthenticatedLayout>
    );
}
