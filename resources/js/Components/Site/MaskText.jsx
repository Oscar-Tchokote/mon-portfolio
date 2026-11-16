import { motion, useReducedMotion } from 'framer-motion';
import { EASE_EXPO } from '@/lib/motion';

/**
 * Lines slide up from behind an invisible mask, one after the other.
 *
 * The visibility trigger sits on the mask (always on screen), not on the moving text:
 * the text starts fully clipped by the mask, so an IntersectionObserver watching it
 * would never fire and the title would stay hidden.
 *
 * @param {{ lines: import('react').ReactNode[], className?: string, lineClassName?: string, delay?: number, immediate?: boolean, as?: string }} props
 */
export default function MaskText({ lines, className = '', lineClassName = '', delay = 0, immediate = false, as = 'span' }) {
    const reduceMotion = useReducedMotion();
    const Wrapper = as;

    if (reduceMotion) {
        return (
            <Wrapper className={className}>
                {lines.map((line, index) => (
                    <span key={index} className={`block pb-[0.08em] ${lineClassName}`}>{line}</span>
                ))}
            </Wrapper>
        );
    }

    const trigger = immediate
        ? { initial: 'hidden', animate: 'visible' }
        : { initial: 'hidden', whileInView: 'visible', viewport: { once: true, margin: '0px 0px -10% 0px' } };

    return (
        <Wrapper className={className}>
            {lines.map((line, index) => (
                <motion.span key={index} className={`block overflow-hidden pb-[0.08em] [perspective:900px] ${lineClassName}`} {...trigger}>
                    <motion.span
                        className="block origin-[50%_100%] will-change-transform"
                        variants={{
                            hidden: { y: '110%', rotateX: -65 },
                            visible: { y: '0%', rotateX: 0, transition: { duration: 1.4, delay: delay + index * 0.09, ease: EASE_EXPO } },
                        }}
                    >
                        {line}
                    </motion.span>
                </motion.span>
            ))}
        </Wrapper>
    );
}
