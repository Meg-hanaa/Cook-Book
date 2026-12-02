import { useMemo, useState } from 'react';
import { sections, pageMap } from '../data/recipeData';
import './Modals.css';

const TOTAL_RECIPES = sections.reduce((n, s) => n + s.recipes.length, 0);

// recipe -> page index lookup, built once
const PAGE_OF = new Map(
    pageMap
        .map((p, i) => [p, i])
        .filter(([p]) => p.type === 'recipe-left')
        .map(([p, i]) => [`${p.section.id}|${p.recipe.name}`, i])
);

// ====== Shared shell: Bootstrap modal markup with the cookbook theme ======
function CookbookModal({ kicker, title, onClose, size = '', toolbar = null, children }) {
    return (
        <>
            <div className="modal-backdrop fade show cb-modal-backdrop" />
            <div
                className="modal fade show d-block cb-modal"
                tabIndex={-1}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={onClose}
            >
                <div
                    className={`modal-dialog modal-dialog-centered modal-dialog-scrollable modal-fullscreen-sm-down ${size}`}
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="modal-content">
                        <div className="cb-modal-head">
                            <div className="cb-modal-head-text">
                                {kicker && <div className="cb-modal-kicker">{kicker}</div>}
                                <h2 className="cb-modal-title">{title}</h2>
                            </div>
                            <button type="button" className="cb-modal-close" aria-label="Close" onClick={onClose}>
                                ×
                            </button>
                        </div>
                        {toolbar}
                        <div className="modal-body cb-modal-body">{children}</div>
                    </div>
                </div>
            </div>
        </>
    );
}

// ====== My Collection: a searchable, filterable table of contents ======
export function CollectionModal({ onClose, onPickPage }) {
    const [category, setCategory] = useState('all');
    const [query, setQuery] = useState('');

    const groups = useMemo(() => {
        const q = query.trim().toLowerCase();
        return sections
            .filter((s) => category === 'all' || s.id === category)
            .map((s) => ({ ...s, items: s.recipes.filter((r) => !q || r.name.toLowerCase().includes(q)) }))
            .filter((s) => s.items.length > 0);
    }, [category, query]);

    const toolbar = (
        <div className="coll-toolbar">
            <div className="coll-search">
                <span className="coll-search-icon">🔍</span>
                <input
                    type="search"
                    className="form-control"
                    placeholder={`Search ${TOTAL_RECIPES} recipes…`}
                    aria-label="Search the collection"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>
            <div className="coll-chips" role="tablist" aria-label="Filter by category">
                <button
                    type="button"
                    className={`coll-chip ${category === 'all' ? 'active' : ''}`}
                    style={{ '--sc': '#99145D' }}
                    onClick={() => setCategory('all')}
                >
                    All <span className="coll-chip-count">{TOTAL_RECIPES}</span>
                </button>
                {sections.map((s) => (
                    <button
                        type="button"
                        key={s.id}
                        className={`coll-chip ${category === s.id ? 'active' : ''}`}
                        style={{ '--sc': s.color }}
                        onClick={() => setCategory(s.id)}
                    >
                        <span className="coll-chip-dot" />
                        {s.name} <span className="coll-chip-count">{s.recipes.length}</span>
                    </button>
                ))}
            </div>
        </div>
    );

    return (
        <CookbookModal kicker="Table of contents" title="My Collection" onClose={onClose} size="modal-xl" toolbar={toolbar}>
            {groups.length === 0 && (
                <div className="coll-empty">
                    <div className="coll-empty-emoji">🍳</div>
                    No recipes match “{query}”.
                </div>
            )}

            {groups.map((s) => (
                <section
                    key={s.id}
                    className="coll-group"
                    style={{ '--sc': s.color, '--sc-tint': `${s.color}14`, '--sc-soft': `${s.color}26`, '--sc-line': `${s.color}40` }}
                >
                    <div className="coll-group-head">
                        <span className="coll-group-num">{s.categoryNumber}</span>
                        <h3 className="coll-group-title">{s.name}</h3>
                        <span className="coll-group-rule" />
                        <span className="coll-group-count">
                            {s.items.length} {s.items.length === 1 ? 'recipe' : 'recipes'}
                        </span>
                    </div>

                    <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-2">
                        {s.items.map((r) => {
                            const page = PAGE_OF.get(`${s.id}|${r.name}`);
                            return (
                                <div className="col" key={r.name}>
                                    <button type="button" className="coll-item" onClick={() => onPickPage(page)}>
                                        <span className="coll-item-emoji">{r.emoji}</span>
                                        <span className="coll-item-text">
                                            <span className="coll-item-name">{r.name}</span>
                                            {r.time && <span className="coll-item-meta">⏱ {r.time}</span>}
                                        </span>
                                        {page >= 0 && <span className="coll-item-page">p. {String(page).padStart(2, '0')}</span>}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                </section>
            ))}
        </CookbookModal>
    );
}

// ====== About ======
export function AboutModal({ onClose }) {
    return (
        <CookbookModal kicker="From my kitchen" title="About This Cookbook" onClose={onClose} size="modal-lg">
            <div className="about-wrap">
                <div className="about-cover d-none d-md-flex" aria-hidden="true">
                    <div className="about-cover-script">The</div>
                    <div className="about-cover-main">COOK<br />BOOK</div>
                    <div className="about-cover-est">EST. 2026</div>
                </div>

                <div className="about-text">
                    <p className="about-lead">
                        This cookbook is a heartfelt collection of simple, comforting recipes inspired by
                        home cooking and everyday meals. It brings together familiar flavors, easy techniques,
                        and dishes made to be enjoyed and shared.
                    </p>
                    <p>
                        A few of these recipes have been lovingly passed down from my mother and grandmother,
                        carrying the warmth, wisdom, and traditions of our family kitchen.
                    </p>
                    <p>
                        Created for anyone who enjoys cooking with care and intention, this book is a
                        celebration of food that nourishes, comforts, and brings people together — one
                        homemade meal at a time. 💛
                    </p>

                    <div className="about-stats">
                        <div className="about-stat">
                            <div className="about-stat-value">{TOTAL_RECIPES}</div>
                            <div className="about-stat-label">Recipes</div>
                        </div>
                        <div className="about-stat">
                            <div className="about-stat-value">{sections.length}</div>
                            <div className="about-stat-label">Categories</div>
                        </div>
                        <div className="about-stat">
                            <div className="about-stat-value">3</div>
                            <div className="about-stat-label">Generations</div>
                        </div>
                    </div>

                    <div className="about-sign">— with love, Meghana</div>
                </div>
            </div>
        </CookbookModal>
    );
}
