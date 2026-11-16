import { useForm } from '@inertiajs/react';
import { FileText, IdCard, Mail, PenLine, Settings2, ToggleRight } from 'lucide-react';

const groupIcons = { identity: IdCard, texts: PenLine, contact: Mail, cv: FileText, modules: ToggleRight };
import FormField from '@/Components/Admin/FormField';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function Settings({ groups, values, files }) {
    const initial = {};
    Object.values(groups).forEach((group) => group.fields.forEach((field) => {
        if (['image', 'file'].includes(field.type)) {
            initial[field.name] = null;
            initial[`remove_${field.name}`] = false;
        } else if (field.type === 'checkbox') {
            initial[field.name] = Boolean(values[field.name]);
        } else {
            initial[field.name] = values[field.name] ?? '';
        }
    }));

    const { data, setData, post, processing, errors } = useForm(initial);
    const fileItem = { photo_url: files.photo, cv_pdf_url: null };

    const submit = (event) => {
        event.preventDefault();
        post(route('admin.settings.update'), { forceFormData: true, preserveScroll: true });
    };

    return (
        <AuthenticatedLayout
            title="Profil & site"
            actions={<button type="submit" form="settings-form" disabled={processing} className="btn-primary px-4 py-2">{processing ? 'Enregistrement…' : 'Enregistrer'}</button>}
        >
            <div className="grid gap-8 lg:grid-cols-[13rem_1fr]">
            <nav className="hidden lg:block" aria-label="Catégories des réglages">
                <ul className="sticky top-28 space-y-1">
                    {Object.entries(groups).map(([key, group], index) => {
                        const Icon = groupIcons[key] ?? Settings2;
                        return (
                            <li key={key}>
                                <a href={`#group-${key}`} className="group flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-muted transition hover:bg-line/50 hover:text-fg">
                                    <span className="font-mono text-[10px] text-muted/60">0{index + 1}</span>
                                    <Icon className="h-4 w-4 transition-transform duration-300 group-hover:scale-110" />
                                    {group.label}
                                </a>
                            </li>
                        );
                    })}
                </ul>
            </nav>
            <form id="settings-form" onSubmit={submit} className="min-w-0 max-w-3xl space-y-6">
                {Object.entries(groups).map(([key, group], index) => (
                    <section key={key} id={`group-${key}`} className="panel scroll-mt-28 p-6 sm:p-8">
                        <div className="mb-6 flex items-center gap-3 border-b border-line pb-5">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                                {(() => {
                                    const Icon = groupIcons[key] ?? Settings2;
                                    return <Icon className="h-5 w-5" />;
                                })()}
                            </span>
                            <div>
                                <p className="eyebrow text-[10px]">// 0{index + 1}</p>
                                <h2 className="text-lg font-semibold tracking-tight">{group.label}</h2>
                            </div>
                        </div>
                        <div className="grid gap-5 sm:grid-cols-2">
                            {group.fields.map((field) => (
                                <div key={field.name} className={['textarea', 'markdown', 'image', 'file'].includes(field.type) ? 'sm:col-span-2' : ''}>
                                    {field.type === 'file' ? (
                                        <div>
                                            <label className="label">{field.label}</label>
                                            <div className="flex flex-wrap items-center gap-3">
                                                {files.cv_pdf && !data.remove_cv_pdf && (
                                                    <a href={files.cv_pdf} target="_blank" rel="noopener" className="btn-ghost px-3 py-2 text-xs">
                                                        <FileText className="h-4 w-4" /> Voir le CV actuel
                                                    </a>
                                                )}
                                                <label className="btn-ghost cursor-pointer px-3 py-2 text-xs">
                                                    {data.cv_pdf ? data.cv_pdf.name : files.cv_pdf ? 'Remplacer le PDF' : 'Choisir un PDF'}
                                                    <input type="file" accept="application/pdf" className="sr-only" onChange={(e) => setData((c) => ({ ...c, cv_pdf: e.target.files[0] ?? null, remove_cv_pdf: false }))} />
                                                </label>
                                                {files.cv_pdf && (
                                                    <label className="flex items-center gap-2 text-xs text-muted">
                                                        <input type="checkbox" checked={data.remove_cv_pdf} onChange={(e) => setData('remove_cv_pdf', e.target.checked)} className="rounded border-line text-accent focus:ring-accent" />
                                                        Supprimer le CV
                                                    </label>
                                                )}
                                            </div>
                                            <p className="mt-1.5 text-xs text-muted">PDF, 8 Mo maximum. Le fichier est servi via /cv (non exposé dans le dossier public).</p>
                                            {errors.cv_pdf && <p className="mt-1.5 text-sm text-red-600">{errors.cv_pdf}</p>}
                                        </div>
                                    ) : (
                                        <FormField field={field} data={data} setData={setData} errors={errors} item={fileItem} />
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                ))}
                <div className="sticky bottom-4 z-10 flex justify-end">
                    <button type="submit" disabled={processing} className="btn-primary px-6 py-3 shadow-[0_18px_40px_-16px_rgb(0_0_0/0.45)]">{processing ? 'Enregistrement…' : 'Enregistrer les modifications'}</button>
                </div>
            </form>
            </div>
        </AuthenticatedLayout>
    );
}
