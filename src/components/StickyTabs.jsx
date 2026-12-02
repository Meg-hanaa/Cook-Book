import { useEffect, useRef } from 'react';
import { getSectionPages } from '../data/recipeData';
import './StickyTabs.css';

const sectionPages = getSectionPages();

export default function StickyTabs({ currentPage, onNavigate, visible }) {
    const listRef = useRef(null);

    // On phones the tabs are a horizontal scroller: keep the active one in view.
    useEffect(() => {
        const list = listRef.current;
        if (!list) return;
        const active = list.querySelector('.sticky-tab.active');
        if (!active || list.scrollWidth <= list.clientWidth) return;
        const target = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
        list.scrollTo({ left: Math.max(0, target), behavior: 'smooth' });
    }, [currentPage]);

    return (
        <nav className={`sticky-tabs ${!visible ? 'hidden' : ''}`} ref={listRef} aria-label="Recipe sections">
            {sectionPages.map((section, idx) => {
                const next = sectionPages[idx + 1];
                const isActive = currentPage >= section.pageIndex && (!next || currentPage < next.pageIndex);

                return (
                    <button
                        type="button"
                        key={section.id}
                        className={`sticky-tab sticky-tab-${section.id} ${isActive ? 'active' : ''}`}
                        onClick={() => onNavigate(section.pageIndex)}
                        title={section.name}
                        aria-current={isActive ? 'true' : undefined}
                    >
                        {section.name}
                    </button>
                );
            })}
        </nav>
    );
}
