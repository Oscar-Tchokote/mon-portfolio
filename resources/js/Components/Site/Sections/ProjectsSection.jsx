import { Link, usePage } from '@inertiajs/react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useMemo, useRef, useState } from 'react';
import ArrowLink from '@/Components/Site/ArrowLink';
import MaskText from '@/Components/Site/MaskText';
import Reveal from '@/Components/Site/Reveal';
import { useLang } from '@/lib/i18n';

/**
 * Sticky offset of sheet `index`: each sheet stops a little lower than the
 * previous one so their tops stay visible, like tabs in a binder.
 */
const sheetTop = (index) => `calc(6.5rem + ${index * 1.4}rem)`;

function hostname(url) {
    try {
        return new URL(url).hostname.replace(/^www\./, '');
    } catch (e) {
        return url;
    }
}

/**
 * Covered sheets shrink and dim slightly as the next ones slide over them.
 */
function useSheetDepth(containerRef, index, total) {
    const reduceMotion = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: containerRef, offset: ['start start', 'end end'] });
    const start = index / total;
    const depth = (total - index - 1) * 0.035;
    const scale = useTransform(scrollYProgress, [start, 1], [1, 1 - depth]);
    const filter = useTransform(scrollYProgress, [start, 1], ['brightness(1)', `brightness(${1 - depth * 2})`]);

    return reduceMotion ? {} : { scale, filter };
}

function Sheet({ project, index, total, count, containerRef }) {
    const { t, pick } = useLang();
    const depth = useSheetDepth(containerRef, index, total);

    return (
        <li className="sticky" style={{ top: sheetTop(index) }}>
            <motion.article
                style={depth}
                className="group origin-top overflow-hidden rounded-[1.75rem] border border-[#0e0e0c]/10 bg-bone text-[#0e0e0c] shadow-[0_-20px_60px_-30px_rgba(14,14,12,0.45)]"
            >
                <Link href={route('projects.show', project.slug)} className="grid md:grid-cols-[1.05fr_1fr]" data-cursor={t('projects.drag')}>
                    <div className="flex flex-col p-7 sm:p-9 lg:p-10">
                        <div className="flex items-start justify-between gap-6">
                            <span className="display text-7xl text-accent lg:text-8xl">{String(index + 1).padStart(2, '0')}</span>
                            <span className="mt-3 text-right font-mono text-[10px] uppercase tracking-[0.18em] text-[#0e0e0c]/50">
                                {t('projects.sheet')} {index + 1} / {count}
                                <br />
                                {t(`cat.${project.category}`)}{project.year ? ` · ${project.year}` : ''}
                            </span>
                        </div>

                        <h3 className="mt-8 text-3xl font-semibold leading-tight tracking-tight transition-colors duration-500 group-hover:text-accent lg:text-4xl">
                            {project.title}
                        </h3>
                        <p className="mt-4 line-clamp-3 max-w-md leading-relaxed text-[#0e0e0c]/65">{pick(project, 'summary')}</p>

                        {project.technologies?.length > 0 && (
                            <ul className="mt-6 flex flex-wrap gap-1.5">
                                {project.technologies.slice(0, 5).map((tech) => (
                                    <li key={tech} className="rounded-full border border-[#0e0e0c]/15 px-2.5 py-1 font-mono text-[11px] text-[#0e0e0c]/70">{tech}</li>
                                ))}
                            </ul>
                        )}

                        <span className="mt-auto inline-flex items-center gap-2 pt-8 text-sm font-medium">
                            <span className="link-underline">{t('projects.read')}</span>
                            <span className="transition-transform duration-500 ease-expo group-hover:translate-x-1.5">→</span>
                        </span>
                    </div>

                    <div className="relative m-3 flex min-h-[15rem] flex-col overflow-hidden rounded-[1.25rem] bg-[#0e0e0c] md:m-4 md:ml-0">
                        {project.cover_url && project.demo_url && (
                            <div className="flex shrink-0 items-center gap-1.5 border-b border-white/10 bg-[#1a1916] px-3.5 py-2.5">
                                <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
                                <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
                                <span className="h-2 w-2 rounded-full bg-[#28c840]" />
                                <span className="ml-2 truncate rounded-md bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] text-bone/55">{hostname(project.demo_url)}</span>
                            </div>
                        )}
                        {project.cover_url ? (
                            <div className="relative flex-1 overflow-hidden">
                                <img
                                    src={project.cover_url}
                                    alt={project.title}
                                    loading="lazy"
                                    decoding="async"
                                    className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1.6s] ease-expo group-hover:scale-105"
                                />
                            </div>
                        ) : (
                            <div className="absolute inset-0 flex items-end bg-gradient-to-br from-[#d0714c]/35 via-[#0e0e0c] to-[#0e0e0c] p-7">
                                <pre className="font-mono text-xs leading-relaxed text-bone/60">
                                    {`<Project\n  name="${project.title}"\n  stack={[${(project.technologies ?? []).slice(0, 3).map((tech) => `"${tech}"`).join(', ')}]}\n/>`}
                                </pre>
                            </div>
                        )}
                    </div>
                </Link>
            </motion.article>
        </li>
    );
}

function GithubSheet({ index }) {
    const { site } = usePage().props;
    const { t } = useLang();

    if (!site.github) {
        return null;
    }

    return (
        <li className="sticky" style={{ top: sheetTop(index) }}>
            <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col items-start gap-4 rounded-[1.75rem] border border-bone/15 bg-[#1a1916] p-8 shadow-[0_-20px_60px_-30px_rgba(0,0,0,0.6)] transition-colors duration-500 hover:border-[#d0714c]/50 sm:p-10"
                data-cursor="GitHub"
            >
                <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-bone/40">github.com</span>
                <span className="display text-4xl transition-colors duration-500 group-hover:text-[#d0714c] lg:text-5xl">{t('projects.more')} →</span>
                <span className="text-sm text-bone/55">{t('projects.more_sub')}</span>
            </a>
        </li>
    );
}

export default function ProjectsSection({ projects }) {
    const { t } = useLang();
    const [category, setCategory] = useState('all');
    const listRef = useRef(null);

    const categories = useMemo(() => ['all', ...new Set(projects.map((project) => project.category))], [projects]);
    const visible = category === 'all' ? projects : projects.filter((project) => project.category === category);
    const title = t('home.featured').split(' ');
    const accent = title.pop();

    return (
        <section id="projets" className="relative scroll-mt-0 bg-[#0e0e0c] py-28 text-bone lg:py-40 dark:border-y dark:border-line dark:bg-[#151411]">
            <div className="container-site grid gap-14 lg:grid-cols-12">
                <div className="lg:col-span-5">
                    <div className="lg:sticky lg:top-32">
                        <Reveal y={16}>
                            <p className="eyebrow mb-6 text-bone/50">// 02 — {t('projects.title')}</p>
                        </Reveal>
                        <h2 className="display text-[13vw] sm:text-7xl lg:text-[5.4vw]">
                            <MaskText lines={[title.join(' '), <span key="accent" className="accent-text text-[#d0714c]">{accent}</span>]} />
                        </h2>
                        <Reveal delay={0.1}>
                            <p className="mt-8 max-w-md leading-relaxed text-bone/60">{t('projects.subtitle')}</p>
                        </Reveal>

                        {categories.length > 2 && (
                            <Reveal delay={0.15} className="mt-8">
                                <div className="flex flex-wrap gap-2" role="tablist">
                                {categories.map((key) => (
                                    <button
                                        key={key}
                                        type="button"
                                        role="tab"
                                        aria-selected={category === key}
                                        onClick={() => setCategory(key)}
                                        className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-[0.15em] transition-colors duration-500 ${
                                            category === key ? 'border-bone bg-bone text-[#0e0e0c]' : 'border-bone/25 text-bone/60 hover:border-bone/60 hover:text-bone'
                                        }`}
                                    >
                                        {key === 'all' ? t('projects.all') : t(`cat.${key}`)}
                                    </button>
                                ))}
                                </div>
                            </Reveal>
                        )}

                        <Reveal delay={0.2} className="mt-10 flex items-center gap-6">
                            <ArrowLink dark onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}>{t('nav.hire')}</ArrowLink>
                            <span className="font-mono text-xs text-bone/40">{String(visible.length).padStart(2, '0')} {t('projects.title').toLowerCase()}</span>
                        </Reveal>
                    </div>
                </div>

                <div className="lg:col-span-7">
                    {visible.length === 0 ? (
                        <p className="py-20 text-bone/50">{t('projects.empty')}</p>
                    ) : (
                        <ol ref={listRef} key={category} className="space-y-6 pb-4">
                            {visible.map((project, index) => (
                                <Sheet key={project.id} project={project} index={index} total={visible.length + 1} count={visible.length} containerRef={listRef} />
                            ))}
                            <GithubSheet index={visible.length} />
                        </ol>
                    )}
                </div>
            </div>
        </section>
    );
}
