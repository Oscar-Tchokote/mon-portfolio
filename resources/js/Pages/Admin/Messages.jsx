import { router } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Inbox, Mail, MailOpen, Paperclip, Phone, Reply, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';
import { confirmAction } from '@/Components/Admin/ConfirmDialog';
import { WhatsappIcon } from '@/Components/Site/BrandIcons';
import Pagination from '@/Components/Site/Pagination';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate } from '@/lib/format';
import { EASE_EXPO } from '@/lib/motion';

const filters = [
    { key: 'all', label: 'Tous', test: () => true },
    { key: 'unread', label: 'Non lus', test: (message) => !message.read_at },
    { key: 'files', label: 'Avec pièce jointe', test: (message) => Boolean(message.attachment) },
];

function initials(name) {
    return name.split(' ').filter(Boolean).map((part) => part.charAt(0)).join('').slice(0, 2);
}

export default function Messages({ messages }) {
    const [openId, setOpenId] = useState(null);
    const [filter, setFilter] = useState('all');

    const visible = messages.data.filter(filters.find((item) => item.key === filter).test);
    const unread = messages.data.filter((message) => !message.read_at).length;

    const toggle = (message) => {
        setOpenId(openId === message.id ? null : message.id);
        if (!message.read_at && openId !== message.id) {
            router.patch(route('admin.messages.read', message.id), {}, { preserveScroll: true, preserveState: true });
        }
    };

    const destroy = (message) => {
        confirmAction({
            title: 'Supprimer ce message ?',
            message: `Le message de ${message.name} et sa pièce jointe seront définitivement supprimés.`,
            confirmLabel: 'Supprimer',
        }).then((confirmed) => confirmed && router.delete(route('admin.messages.destroy', message.id), { preserveScroll: true }));
    };

    const phoneDigits = (phone) => (phone || '').replace(/\D/g, '');

    return (
        <AuthenticatedLayout title="Messages" subtitle={`${messages.total} message(s) · ${unread} non lu(s) sur cette page`}>
            <div className="mb-5 flex flex-wrap gap-1 rounded-full border border-line bg-surface p-1 sm:w-fit">
                {filters.map((item) => (
                    <button key={item.key} type="button" onClick={() => setFilter(item.key)} className={`tab ${filter === item.key ? 'tab-active' : ''}`}>
                        {item.label}
                        <span className={`font-mono text-[10px] ${filter === item.key ? 'text-bg/60' : 'text-muted/70'}`}>
                            {messages.data.filter(item.test).length}
                        </span>
                    </button>
                ))}
            </div>

            <div className="space-y-2">
                {visible.length === 0 && (
                    <div className="panel flex flex-col items-center px-6 py-16 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-line/60"><Inbox className="h-5 w-5 text-muted" /></span>
                        <p className="mt-4 font-medium">Aucun message ici.</p>
                        <p className="mt-1 text-sm text-muted">Les messages du formulaire de contact apparaîtront dans cette liste.</p>
                    </div>
                )}

                {visible.map((message) => {
                    const open = openId === message.id;
                    return (
                        <article
                            key={message.id}
                            className={`panel overflow-hidden transition duration-300 ${open ? 'border-fg/20 shadow-[0_18px_40px_-28px_rgb(0_0_0/0.4)]' : 'hover:border-fg/15'}`}
                        >
                            <button type="button" onClick={() => toggle(message)} className="group flex w-full items-center gap-4 px-4 py-4 text-left sm:px-5" aria-expanded={open}>
                                <span className="relative">
                                    <span className="avatar h-10 w-10 text-sm">{initials(message.name)}</span>
                                    {!message.read_at && <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-surface bg-accent" />}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                                        <p className={`truncate ${message.read_at ? 'font-medium' : 'font-semibold'}`}>
                                            {message.name}
                                            {!message.read_at && <span className="status-warning ml-2 align-middle">Nouveau</span>}
                                        </p>
                                        <p className="shrink-0 font-mono text-[11px] text-muted">
                                            {formatDate(message.created_at, 'fr', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>
                                    <p className="mt-0.5 truncate text-sm text-muted">
                                        <span className="text-fg/80">{message.subject || '(sans sujet)'}</span> — {message.message}
                                    </p>
                                </div>
                                {message.attachment && <Paperclip className="h-4 w-4 shrink-0 text-muted" />}
                                <ChevronDown className={`h-4 w-4 shrink-0 text-muted transition-transform duration-300 ${open ? 'rotate-180' : 'group-hover:translate-y-0.5'}`} />
                            </button>

                            <AnimatePresence initial={false}>
                                {open && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        transition={{ duration: 0.4, ease: EASE_EXPO }}
                                        className="overflow-hidden"
                                    >
                                        <div className="border-t border-line px-4 pb-5 pt-4 sm:px-5 sm:pl-[4.75rem]">
                                            <div className="flex flex-wrap gap-2">
                                                <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject ?? ''}`)}`} className="btn-ghost px-3 py-1.5 text-xs">
                                                    <Mail className="h-3.5 w-3.5" /> {message.email}
                                                </a>
                                                {message.phone && (
                                                    <>
                                                        <a href={`tel:${message.phone}`} className="btn-ghost px-3 py-1.5 text-xs"><Phone className="h-3.5 w-3.5" /> {message.phone}</a>
                                                        {phoneDigits(message.phone).length >= 8 && (
                                                            <a href={`https://wa.me/${phoneDigits(message.phone)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost px-3 py-1.5 text-xs">
                                                                <WhatsappIcon className="h-3.5 w-3.5" /> WhatsApp
                                                            </a>
                                                        )}
                                                    </>
                                                )}
                                                {message.budget && <span className="status-muted normal-case tracking-normal"><Wallet className="h-3.5 w-3.5" /> {message.budget}</span>}
                                            </div>

                                            <p className="mt-5 whitespace-pre-line rounded-xl bg-line/30 p-4 leading-relaxed">{message.message}</p>

                                            <div className="mt-5 flex flex-wrap items-center gap-2">
                                                <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject ?? ''}`)}`} className="btn-primary px-4 py-2 text-xs">
                                                    <Reply className="h-3.5 w-3.5" /> Répondre
                                                </a>
                                                {message.attachment && (
                                                    <a href={route('admin.messages.attachment', message.id)} className="btn-ghost px-3 py-2 text-xs">
                                                        <Paperclip className="h-3.5 w-3.5" /> {message.attachment_name || 'Pièce jointe'}
                                                    </a>
                                                )}
                                                <button type="button" onClick={() => router.patch(route('admin.messages.read', message.id), {}, { preserveScroll: true })} className="btn px-3 py-2 text-xs text-muted hover:bg-line/60 hover:text-fg">
                                                    {message.read_at ? <><Mail className="h-3.5 w-3.5" /> Marquer non lu</> : <><MailOpen className="h-3.5 w-3.5" /> Marquer lu</>}
                                                </button>
                                                <button type="button" onClick={() => destroy(message)} className="btn ml-auto px-3 py-2 text-xs text-red-600 hover:bg-red-500/10 dark:text-red-400">
                                                    <Trash2 className="h-3.5 w-3.5" /> Supprimer
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </article>
                    );
                })}
            </div>
            <Pagination links={messages.links} />
        </AuthenticatedLayout>
    );
}
