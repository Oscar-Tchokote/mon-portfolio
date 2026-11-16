import { Head, Link, router, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
    Briefcase, Calculator, ExternalLink, FolderKanban, History, Inbox, Layers, LayoutDashboard,
    LogOut, Menu, MessageSquare, Moon, Newspaper, Sparkles, Sun, Tags, User, UserCog, X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import ConfirmHost, { confirmAction } from '@/Components/Admin/ConfirmDialog';
import Toaster from '@/Components/Admin/Toaster';
import { EASE_EXPO } from '@/lib/motion';

const sections = [
    {
        title: 'Général',
        items: [
            { label: 'Tableau de bord', href: () => route('dashboard'), icon: LayoutDashboard, match: /^\/admin\/?$/ },
            { label: 'Messages', href: () => route('admin.messages.index'), icon: Inbox, match: /^\/admin\/messages/, badge: 'messages' },
            { label: 'Commentaires', href: () => route('admin.comments.index'), icon: MessageSquare, match: /^\/admin\/commentaires/, badge: 'comments' },
        ],
    },
    {
        title: 'Contenu',
        items: [
            { label: 'Projets', href: () => route('admin.resource.index', 'projects'), icon: FolderKanban, match: /\/contenu\/projects/ },
            { label: 'Articles', href: () => route('admin.resource.index', 'blogs'), icon: Newspaper, match: /\/contenu\/blogs/ },
            { label: 'Services', href: () => route('admin.resource.index', 'services'), icon: Layers, match: /\/contenu\/services/ },
            { label: 'Packs & tarifs', href: () => route('admin.resource.index', 'packs'), icon: Tags, match: /\/contenu\/packs/ },
            { label: 'Estimateur', href: () => route('admin.resource.index', 'estimator'), icon: Calculator, match: /\/contenu\/estimator/ },
            { label: 'Parcours', href: () => route('admin.resource.index', 'experiences'), icon: Briefcase, match: /\/contenu\/experiences/ },
            { label: 'Compétences', href: () => route('admin.resource.index', 'skills'), icon: Sparkles, match: /\/contenu\/skills/ },
        ],
    },
    {
        title: 'Réglages',
        items: [
            { label: 'Profil & site', href: () => route('admin.settings.edit'), icon: UserCog, match: /^\/admin\/profil-site/ },
            { label: 'Journal d\'activité', href: () => route('admin.activity.index'), icon: History, match: /^\/admin\/journal/ },
            { label: 'Mon compte', href: () => route('profile.edit'), icon: User, match: /^\/admin\/compte/ },
        ],
    },
];

function initials(name = '') {
    return name.split(' ').filter(Boolean).map((part) => part.charAt(0)).join('').slice(0, 2) || 'A';
}

/**
 * Dark navigation rail. `layoutId` scopes the sliding active indicator so the
 * desktop rail and the mobile drawer don't animate into each other.
 */
function Sidebar({ path, onNavigate, onClose, onLogout, onToggleTheme, dark, layoutId }) {
    const { auth, adminBadges, site } = usePage().props;

    return (
        <div className="flex h-full flex-col text-bone">
            <div className="flex h-16 items-center justify-between px-5 lg:h-20">
                <Link href={route('dashboard')} className="flex items-baseline gap-2">
                    <span className="display text-2xl">{site.brand || site.name}</span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-bone/40">admin</span>
                </Link>
                {onClose && (
                    <button type="button" className="rounded-lg p-1.5 text-bone/70 hover:bg-white/10 hover:text-bone lg:hidden" onClick={onClose} aria-label="Fermer le menu">
                        <X className="h-5 w-5" />
                    </button>
                )}
            </div>

            <nav className="scroll-thin flex-1 space-y-7 overflow-y-auto px-3 pb-6 pt-2">
                {sections.map((section) => (
                    <div key={section.title}>
                        <p className="mb-2 px-3 font-mono text-[10px] uppercase tracking-[0.2em] text-bone/35">// {section.title}</p>
                        <ul className="space-y-0.5">
                            {section.items.map((item) => {
                                const active = item.match.test(path);
                                const count = item.badge ? adminBadges?.[item.badge] : 0;
                                return (
                                    <li key={item.label} className="relative">
                                        {active && (
                                            <motion.span
                                                layoutId={layoutId}
                                                className="absolute inset-0 rounded-xl bg-white/[0.08] ring-1 ring-inset ring-white/10"
                                                transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                                            />
                                        )}
                                        {active && <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-[#d0714c]" />}
                                        <Link
                                            href={item.href()}
                                            onClick={onNavigate}
                                            className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-300 ${
                                                active ? 'font-medium text-bone' : 'text-bone/55 hover:bg-white/[0.04] hover:text-bone'
                                            }`}
                                        >
                                            <item.icon className={`h-4 w-4 transition-transform duration-300 ease-expo group-hover:scale-110 ${active ? 'text-[#d0714c]' : ''}`} />
                                            <span className="flex-1 transition-transform duration-300 ease-expo group-hover:translate-x-0.5">{item.label}</span>
                                            {count > 0 && (
                                                <span className="min-w-[1.25rem] rounded-full bg-[#d0714c] px-1.5 py-0.5 text-center font-mono text-[10px] font-semibold text-[#0e0e0c]">
                                                    {count}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="space-y-1 border-t border-white/10 p-3">
                <a href={route('home')} target="_blank" rel="noopener" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-bone/55 transition hover:bg-white/[0.04] hover:text-bone">
                    <ExternalLink className="h-4 w-4" /> Voir le site
                </a>
                <button type="button" onClick={onToggleTheme} className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-bone/55 transition hover:bg-white/[0.04] hover:text-bone">
                    {dark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} Thème {dark ? 'clair' : 'sombre'}
                </button>

                <div className="mt-2 flex items-center gap-3 rounded-xl bg-white/[0.04] p-2.5">
                    <span className="avatar h-9 w-9 bg-[#d0714c]/20 text-[#d0714c]">{initials(auth.user?.name)}</span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">{auth.user?.name}</p>
                        <p className="truncate font-mono text-[10px] text-bone/45">{auth.user?.email}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="rounded-lg p-2 text-bone/55 transition hover:bg-red-500/15 hover:text-red-400"
                        aria-label="Déconnexion"
                        title="Déconnexion"
                    >
                        <LogOut className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function AuthenticatedLayout({ header, title, subtitle, actions, children }) {
    const { url } = usePage();
    const [open, setOpen] = useState(false);
    const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
    const [scrolled, setScrolled] = useState(false);
    const path = url.split('?')[0];

    useEffect(() => setOpen(false), [url]);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 8);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const toggleTheme = () => {
        const next = !dark;
        setDark(next);
        document.documentElement.classList.toggle('dark', next);
        try {
            localStorage.setItem('theme', next ? 'dark' : 'light');
        } catch (e) {
            // Ignore.
        }
    };

    const logout = async () => {
        setOpen(false);
        const confirmed = await confirmAction({
            title: 'Se déconnecter ?',
            message: 'Vous devrez saisir à nouveau votre email et votre mot de passe pour revenir dans l\'administration.',
            confirmLabel: 'Se déconnecter',
            icon: 'logout',
        });
        if (confirmed) {
            router.post(route('logout'));
        }
    };

    const sidebarProps = { path, onLogout: logout, onToggleTheme: toggleTheme, dark };

    return (
        <div className="min-h-screen bg-bg">
            <Head title={title ? `${title} — Admin` : 'Admin'} />

            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 bg-[#0e0e0c] lg:block dark:border-r dark:border-line dark:bg-[#151411]">
                <Sidebar {...sidebarProps} layoutId="nav-active-desktop" />
            </aside>

            <AnimatePresence>
                {open && (
                    <>
                        <motion.div
                            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setOpen(false)}
                        />
                        <motion.aside
                            className="fixed inset-y-0 left-0 z-50 w-72 bg-[#0e0e0c] shadow-2xl lg:hidden dark:bg-[#151411]"
                            initial={{ x: '-100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '-100%' }}
                            transition={{ duration: 0.45, ease: EASE_EXPO }}
                        >
                            <Sidebar {...sidebarProps} layoutId="nav-active-mobile" onClose={() => setOpen(false)} onNavigate={() => setOpen(false)} />
                        </motion.aside>
                    </>
                )}
            </AnimatePresence>

            <div className="lg:pl-64">
                <header
                    className={`sticky top-0 z-20 border-b backdrop-blur-md transition-colors duration-300 ${
                        scrolled ? 'border-line bg-bg/85' : 'border-transparent bg-bg/60'
                    }`}
                >
                    <div className="flex min-h-16 items-center gap-3 px-4 py-3 sm:px-8 lg:min-h-20">
                        <button type="button" className="icon-btn -ml-1 lg:hidden" onClick={() => setOpen(true)} aria-label="Ouvrir le menu">
                            <Menu className="h-5 w-5" />
                        </button>
                        <div className="min-w-0 flex-1">
                            <p className="eyebrow hidden text-[10px] sm:block">// Admin{title ? ` / ${title}` : ''}</p>
                            <div className="truncate text-xl font-semibold tracking-tight sm:text-2xl">{header ?? title}</div>
                            {subtitle && <p className="mt-0.5 truncate text-sm text-muted">{subtitle}</p>}
                        </div>
                        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
                    </div>
                </header>

                <motion.main
                    key={path}
                    className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-8"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease: EASE_EXPO }}
                >
                    {children}
                </motion.main>
            </div>

            <Toaster />
            <ConfirmHost />
        </div>
    );
}
