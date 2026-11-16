import { router, useForm } from '@inertiajs/react';
import { AnimatePresence, motion } from 'framer-motion';
import { Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { confirmAction } from '@/Components/Admin/ConfirmDialog';
import FormField from '@/Components/Admin/FormField';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { formatDate, formatFcfa } from '@/lib/format';
import { EASE_EXPO } from '@/lib/motion';

function toLocalDatetime(value) {
    if (!value) {
        return '';
    }
    const date = new Date(value);
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function initialData(fields, item) {
    const data = {};
    fields.forEach((field) => {
        const raw = item?.[field.name];
        switch (field.type) {
            case 'checkbox':
                data[field.name] = item ? Boolean(raw) : Boolean(field.default);
                break;
            case 'tags':
                data[field.name] = (raw ?? []).join(', ');
                break;
            case 'lines':
                data[field.name] = (raw ?? []).join('\n');
                break;
            case 'datetime':
                data[field.name] = toLocalDatetime(raw);
                break;
            case 'image':
                data[field.name] = null;
                data[`remove_${field.name}`] = false;
                break;
            case 'gallery':
                data[field.name] = [];
                data.remove_images = [];
                break;
            default:
                data[field.name] = raw ?? field.default ?? '';
        }
    });
    return data;
}

function Cell({ field, value }) {
    if (!field) {
        return <span>{String(value ?? '')}</span>;
    }
    if (field.type === 'checkbox') {
        return value
            ? <span className="status-success"><span className="status-dot" /> Oui</span>
            : <span className="status-muted"><span className="status-dot" /> Non</span>;
    }
    if (field.type === 'price') {
        return value ? <span className="font-mono text-xs">{formatFcfa(value)}</span> : <span className="text-xs text-muted">Sur devis / non défini</span>;
    }
    if (field.type === 'select') {
        return <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[11px] text-muted">{field.options[value] ?? value}</span>;
    }
    if (field.type === 'datetime') {
        return <span className="text-xs text-muted">{value ? formatDate(value, 'fr', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'}</span>;
    }
    return <span>{value}</span>;
}

function Drawer({ open, onClose, resourceKey, resource, item }) {
    const fields = resource.fields;
    const editing = Boolean(item);
    const { data, setData, post, processing, errors, transform, clearErrors } = useForm(initialData(fields, item));

    useEffect(() => {
        const onKey = (event) => event.key === 'Escape' && onClose();
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    transform((current) => {
        const payload = { ...current };
        fields.forEach((field) => {
            if (field.type === 'tags') {
                payload[field.name] = (current[field.name] || '').split(',').map((s) => s.trim()).filter(Boolean);
            }
            if (field.type === 'lines') {
                payload[field.name] = (current[field.name] || '').split('\n').map((s) => s.trim()).filter(Boolean);
            }
            if (['number', 'price'].includes(field.type) && current[field.name] === '') {
                payload[field.name] = null;
            }
        });
        return payload;
    });

    const submit = (event) => {
        event.preventDefault();
        clearErrors();
        const url = editing
            ? route('admin.resource.update', { resource: resourceKey, id: item.id })
            : route('admin.resource.store', resourceKey);
        post(url, { forceFormData: true, preserveScroll: true, onSuccess: onClose });
    };

    return (
        <AnimatePresence>
            {open && (
                <>
                    <motion.div className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
                    <motion.form
                        onSubmit={submit}
                        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-2xl flex-col border-l border-line bg-bg shadow-2xl"
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ duration: 0.5, ease: EASE_EXPO }}
                    >
                        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-6 py-4">
                            <div className="min-w-0">
                                <p className="eyebrow text-[10px]">// {editing ? 'Modifier' : 'Nouveau'} · {resource.singular}</p>
                                <h2 className="truncate text-xl font-semibold tracking-tight">{editing ? item[resource.title] : `Nouveau ${resource.singular}`}</h2>
                            </div>
                            <button type="button" onClick={onClose} className="icon-btn" aria-label="Fermer"><X className="h-5 w-5" /></button>
                        </div>
                        <div className="scroll-thin flex-1 space-y-5 overflow-y-auto p-6">
                            {fields.map((field) => (
                                <FormField key={field.name} field={field} data={data} setData={setData} errors={errors} item={item} />
                            ))}
                        </div>
                        <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-surface/60 px-6 py-4">
                            {Object.keys(errors).length > 0 && <p className="mr-auto text-sm text-red-600 dark:text-red-400">Vérifiez les champs en erreur.</p>}
                            <button type="button" onClick={onClose} className="btn-ghost">Annuler</button>
                            <button type="submit" disabled={processing} className="btn-primary">{processing ? 'Enregistrement…' : 'Enregistrer'}</button>
                        </div>
                    </motion.form>
                </>
            )}
        </AnimatePresence>
    );
}

export default function ResourceIndex({ resourceKey, resource, items }) {
    const [drawer, setDrawer] = useState({ open: false, item: null, key: 0 });
    const [query, setQuery] = useState('');
    const fieldsByName = useMemo(() => Object.fromEntries(resource.fields.map((field) => [field.name, field])), [resource]);

    useEffect(() => setDrawer({ open: false, item: null, key: 0 }), [resourceKey]);

    const filtered = query
        ? items.filter((item) => String(item[resource.title] ?? '').toLowerCase().includes(query.toLowerCase()))
        : items;

    const open = (item = null) => setDrawer((current) => ({ open: true, item, key: current.key + 1 }));
    const close = () => setDrawer((current) => ({ ...current, open: false }));

    const destroy = (item) => {
        confirmAction({
            title: `Supprimer « ${item[resource.title]} » ?`,
            message: 'Cette action est définitive.',
            confirmLabel: 'Supprimer',
        }).then((confirmed) => confirmed && router.delete(route('admin.resource.destroy', { resource: resourceKey, id: item.id }), { preserveScroll: true }));
    };

    return (
        <AuthenticatedLayout
            title={resource.label}
            actions={(
                <button type="button" onClick={() => open()} className="btn-primary px-4 py-2">
                    <Plus className="h-4 w-4" /> <span className="hidden sm:inline">Ajouter</span>
                </button>
            )}
        >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div className="relative w-full max-w-sm">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                    <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={`Rechercher dans ${resource.label.toLowerCase()}…`} className="field rounded-full py-2.5 pl-10" />
                </div>
                <p className="shrink-0 font-mono text-[11px] uppercase tracking-[0.15em] text-muted">{filtered.length} élément(s)</p>
            </div>

            <div className="panel overflow-hidden">
                {filtered.length === 0 ? (
                    <div className="flex flex-col items-center px-6 py-16 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-line/60"><Plus className="h-5 w-5 text-muted" /></span>
                        <p className="mt-4 font-medium">{query ? 'Aucun résultat pour cette recherche.' : 'Rien ici pour le moment.'}</p>
                        <button type="button" onClick={() => open()} className="btn-primary mt-5 px-5 py-2.5"><Plus className="h-4 w-4" /> Ajouter un {resource.singular}</button>
                    </div>
                ) : (
                    <div className="scroll-thin overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-line bg-line/25">
                                <tr>
                                    {resource.columns.map((column) => (
                                        <th key={column} className="whitespace-nowrap px-5 py-3 font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-muted">
                                            {fieldsByName[column]?.label ?? (column === 'views' ? 'Vues' : column)}
                                        </th>
                                    ))}
                                    <th className="px-5 py-3" />
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-line">
                                {filtered.map((item) => (
                                    <tr key={item.id} className="group transition-colors duration-200 hover:bg-line/25">
                                        {resource.columns.map((column, index) => (
                                            <td key={column} className={`relative px-5 py-3.5 ${index === 0 ? 'font-medium' : ''}`}>
                                                {index === 0 && <span className="absolute inset-y-2 left-0 w-[3px] scale-y-0 rounded-r-full bg-accent transition-transform duration-300 ease-expo group-hover:scale-y-100" />}
                                                {index === 0 ? (
                                                    <button type="button" onClick={() => open(item)} className="text-left transition-colors hover:text-accent">
                                                        <Cell field={fieldsByName[column]} value={item[column]} />
                                                    </button>
                                                ) : (
                                                    <Cell field={fieldsByName[column]} value={item[column]} />
                                                )}
                                            </td>
                                        ))}
                                        <td className="whitespace-nowrap px-4 py-2 text-right">
                                            <div className="inline-flex gap-0.5 opacity-60 transition-opacity duration-200 group-hover:opacity-100">
                                                <button type="button" onClick={() => open(item)} className="icon-btn" aria-label="Modifier" title="Modifier"><Pencil className="h-4 w-4" /></button>
                                                <button type="button" onClick={() => destroy(item)} className="icon-btn-danger" aria-label="Supprimer" title="Supprimer"><Trash2 className="h-4 w-4" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <Drawer key={drawer.key} open={drawer.open} onClose={close} resourceKey={resourceKey} resource={resource} item={drawer.item} />
        </AuthenticatedLayout>
    );
}
