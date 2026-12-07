import { animate, useInView, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import Reveal, { RevealItem } from '@/Components/Site/Reveal';
import { useLang } from '@/lib/i18n';

/**
 * Number that counts up from zero the first time it scrolls into view.
 */
function CountUp({ value }) {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true, margin: '0px 0px -15% 0px' });
    const reduceMotion = useReducedMotion();
    const [display, setDisplay] = useState(reduceMotion ? value : 0);

    useEffect(() => {
        if (!inView || reduceMotion) {
            setDisplay(value);
            return undefined;
        }
        const controls = animate(0, value, {
            duration: 1.8,
            ease: [0.19, 1, 0.22, 1],
            onUpdate: (latest) => setDisplay(Math.round(latest)),
        });
        return () => controls.stop();
    }, [inView, value, reduceMotion]);

    return <span ref={ref} className="tabular-nums">{String(display).padStart(2, '0')}</span>;
}

/**
 * Organisations listed in the career, one per name (an entry may group several with " · ").
 */
function countOrganisations(experiences) {
    const names = experiences
        .filter((item) => item.type === 'work')
        .flatMap((item) => item.organization.split('·'))
        .map((name) => name.trim().toLowerCase())
        .filter(Boolean);
    return new Set(names).size;
}

/**
 * Large key figures band, all computed from real content.
 */
export default function KeyFigures({ projects, experiences }) {
    const { t } = useLang();
    const studyStart = 2023;

    const figures = [
        { value: projects.length, label: t('figures.projects') },
        { value: countOrganisations(experiences), label: t('figures.companies') },
        { value: Math.max(1, new Date().getFullYear() - studyStart), label: t('figures.years') },
        { value: 1, label: t('figures.founded') },
    ].filter((figure) => figure.value > 0);

    return (
        <section className="border-y border-line" aria-label={t('figures.title')}>
            <Reveal stagger={0.08} className="container-site grid grid-cols-2 lg:grid-cols-4">
                {figures.map((figure, index) => (
                    <RevealItem
                        key={figure.label}
                        className={`group py-12 lg:py-16 ${index % 2 === 1 ? 'border-l border-line pl-6' : ''} ${index >= 2 ? 'border-t border-line lg:border-t-0' : ''} ${index > 0 ? 'lg:border-l lg:pl-8' : ''}`}
                    >
                        <p className="display text-[18vw] leading-none transition-colors duration-500 group-hover:text-accent sm:text-8xl lg:text-[7.5vw]">
                            <CountUp value={figure.value} />
                        </p>
                        <p className="eyebrow mt-5 max-w-[14rem] leading-relaxed">{figure.label}</p>
                    </RevealItem>
                ))}
            </Reveal>
        </section>
    );
}
