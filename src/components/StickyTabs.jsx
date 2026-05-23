import { getSectionPages } from '../data/recipeData';
import './StickyTabs.css';

const sectionPages = getSectionPages();

export default function StickyTabs({ currentPage, onNavigate, visible }) {
    return (
        <div className={`sticky-tabs ${!visible ? 'hidden' : ''}`}>
            {sectionPages.map((section) => {
                const isActive = currentPage >= section.pageIndex &&
                    (sectionPages.find(s => s.pageIndex > section.pageIndex)
                        ? currentPage < sectionPages.find(s => s.pageIndex > section.pageIndex).pageIndex
                        : true);

                return (
                    <div
                        key={section.id}
                        className={`sticky-tab sticky-tab-${section.id} ${isActive ? 'active' : ''}`}
                        onClick={() => onNavigate(section.pageIndex)}
                        title={section.name}
                    >
                        {section.name}
                    </div>
                );
            })}
        </div>
    );
}
