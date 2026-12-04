import React from 'react';
import './BookPages.css';

// ====== COVER PAGE ======
export const CoverPage = React.forwardRef((props, ref) => {
    return (
        <div className="book-page cover-page" ref={ref} style={{ ...props.style, width: '910px', height: '1167px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', width: '100%' }}>
                <div className="cover-content">
                    <div className="cover-title-script">The</div>
                    <div className="cover-title-main">COOK<br />BOOK</div>
                    <div className="cover-est">EST. 2026</div>
                </div>
            </div>
        </div>
    );
});
CoverPage.displayName = 'CoverPage';

// ====== BACK COVER PAGE ======
export const BackCoverPage = React.forwardRef((props, ref) => {
    return (
        <div className="book-page back-cover-page" ref={ref} style={{ ...props.style, width: '910px', height: '1167px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', width: '100%' }}>
                <div className="back-cover-content">
                    <div className="back-cover-heart">💛</div>
                    <div className="back-cover-text">
                        Made with love
                    </div>
                    <div className="back-cover-divider" />
                    <div className="back-cover-subtitle">
                        Meghana's Cook Book
                    </div>
                    <div className="back-cover-year">2026</div>
                </div>
            </div>
        </div>
    );
});
BackCoverPage.displayName = 'BackCoverPage';

// ====== SECTION INDEX — LEFT ======
export const SectionLeftPage = React.forwardRef(({ section, recipePages, onRecipeClick, style }, ref) => {
    return (
        <div className="book-page section-left" ref={ref} style={{ ...style, width: '910px', height: '1167px' }}>
            <div className="section-category-label" style={{ color: section.color }}>
                CATEGORY {section.categoryNumber}
            </div>
            <div className="section-title">{section.name}</div>
            <div className="section-title-divider" style={{ background: section.color }} />
            <div className="section-recipe-list">
                {section.recipes.map((recipe, i) => (
                    <div
                        key={i}
                        className="section-recipe-item"
                        ref={(el) => {
                            if (el && !el.dataset.propagationStopped) {
                                el.dataset.propagationStopped = 'true';
                                ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach(event => {
                                    el.addEventListener(event, (e) => e.stopPropagation());
                                });
                            }
                            if (el) {
                                el.onclick = () => {
                                    if (onRecipeClick) onRecipeClick(recipePages[i]);
                                };
                            }
                        }}
                    >
                        <div className="section-recipe-left">
                            <div className="section-recipe-dot" style={{ background: section.color }} />
                            <div className="section-recipe-name">{recipe.name}</div>
                        </div>
                        <div className="section-recipe-page">
                            {String(recipePages[i]).padStart(2, '0')}
                        </div>
                    </div>
                ))}
            </div>
            <div className="section-footer-icon">🍴</div>
        </div>
    );
});
SectionLeftPage.displayName = 'SectionLeftPage';

// ====== SECTION INDEX — RIGHT (OVERVIEW) ======

// Clicks inside the flipbook would otherwise also trigger a page flip, so stop
// them from bubbling and attach the handler directly (same trick as the index list).
const flipSafeClick = (handler) => (el) => {
    if (!el) return;
    if (!el.dataset.propagationStopped) {
        el.dataset.propagationStopped = 'true';
        ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach((evt) => {
            el.addEventListener(evt, (e) => e.stopPropagation());
        });
    }
    el.onclick = handler;
};

// "1 hr 30 mins" -> 90, "2 hrs" -> 120, "15 mins" -> 15
const toMinutes = (time = '') => {
    const hrs = /(\d+)\s*hr/.exec(time);
    const mins = /(\d+)\s*min/.exec(time);
    return (hrs ? Number(hrs[1]) * 60 : 0) + (mins ? Number(mins[1]) : 0);
};

// Pick a grid that fills the page nicely for 2 – 20+ recipes
const overviewLayout = (count) => {
    let cols = 4;
    let density = 'dense';
    if (count <= 6) { cols = 2; density = 'roomy'; }
    else if (count <= 12) { cols = 3; density = 'regular'; }
    const rows = Math.ceil(count / cols);
    const gap = density === 'dense' ? 14 : 18;
    const available = 860; // page height left for the grid, in book pixels
    const rowHeight = Math.min(density === 'roomy' ? 250 : 220, Math.floor((available - (rows - 1) * gap) / rows));
    return { cols, rowHeight, gap, density };
};

export const SectionRightPage = React.forwardRef(({ section, recipePages = [], onRecipeClick, style }, ref) => {
    const c = section.color;
    const { cols, rowHeight, gap, density } = overviewLayout(section.recipes.length);

    const timed = section.recipes.filter((r) => toMinutes(r.time) > 0);
    const quickest = timed.reduce((best, r) => (!best || toMinutes(r.time) < toMinutes(best.time) ? r : best), null);
    const longest = timed.reduce((best, r) => (!best || toMinutes(r.time) > toMinutes(best.time) ? r : best), null);

    return (
        <div
            className="book-page section-right"
            ref={ref}
            style={{ ...style, width: '910px', height: '1167px' }}
        >
            {/* Section colour variables live on this wrapper: react-pageflip rewrites the page's own style attribute */}
            <div className="overview-vars" style={{ '--sc': c, '--sc-tint': `${c}14`, '--sc-soft': `${c}24`, '--sc-line': `${c}40` }}>
            <div className="overview-header">
                <div className="section-overview-label" style={{ color: c }}>Overview</div>
                <div className="overview-heading">{section.name} at a glance</div>
            </div>
            <div className="section-heart">🤍</div>

            <div
                className={`overview-grid overview-${density}`}
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, gridAutoRows: `${rowHeight}px`, gap: `${gap}px` }}
            >
                {section.recipes.map((recipe, i) => (
                    <div
                        key={recipe.name}
                        className="overview-card"
                        title={recipe.name}
                        ref={flipSafeClick(() => onRecipeClick && recipePages[i] >= 0 && onRecipeClick(recipePages[i]))}
                    >
                        <div className="overview-card-top">
                            <div className="overview-emoji">{recipe.emoji}</div>
                            {recipePages[i] >= 0 && (
                                <div className="overview-page">P. {String(recipePages[i]).padStart(2, '0')}</div>
                            )}
                        </div>
                        <div className="overview-name">{recipe.name}</div>
                        <div className="overview-meta">
                            {recipe.time && <span>⏱ {recipe.time}</span>}
                            {recipe.serves && density !== 'dense' && <span>👤 {recipe.serves}</span>}
                        </div>
                    </div>
                ))}
            </div>

            {section.quote && (
                <div className="overview-quote">“{section.quote}”</div>
            )}

            <div className="overview-stats">
                <div className="overview-stat">
                    <div className="overview-stat-label">Recipes</div>
                    <div className="overview-stat-value">{section.recipes.length}</div>
                </div>
                {quickest && (
                    <div className="overview-stat">
                        <div className="overview-stat-label">Quickest</div>
                        <div className="overview-stat-value">{quickest.time}</div>
                        <div className="overview-stat-sub">{quickest.name}</div>
                    </div>
                )}
                {longest && longest !== quickest && (
                    <div className="overview-stat">
                        <div className="overview-stat-label">Longest</div>
                        <div className="overview-stat-value">{longest.time}</div>
                        <div className="overview-stat-sub">{longest.name}</div>
                    </div>
                )}
            </div>
            </div>
        </div>
    );
});
SectionRightPage.displayName = 'SectionRightPage';

// How to lay out the ingredients so the whole page fits
const ingredientLayout = (count) => ({
    listClass: count > 18 ? 'ingredients-2col ingredients-dense' : count > 10 ? 'ingredients-2col' : '',
});

// Preparation text is large by default; very long methods step down a size so they still fit the page
const stepsDensity = (steps = []) => {
    const weight = steps.join('').length + steps.length * 60;
    if (weight > 2100) return 'steps-tight';
    if (weight > 1700) return 'steps-compact';
    return '';
};

// A big polaroid of the dish on a gingham tablecloth, filling the space under
// the ingredients. Colour variables are set on this element (not the page root,
// which react-pageflip restyles).
const RecipeSnapshot = ({ recipe, section }) => {
    const c = section.color;
    return (
        <div
            className="recipe-snapshot"
            style={{ '--sc': c, '--sc-check': `${c}1f`, '--sc-tape': `${c}55` }}
        >
            <div className="snapshot-polaroid">
                <div className="snapshot-tape" />
                <div className="snapshot-photo">
                    <div className="snapshot-plate">
                        <span className="snapshot-emoji">{recipe.emoji}</span>
                    </div>
                </div>
                <div className="snapshot-caption">{recipe.name}</div>
            </div>
        </div>
    );
};

// ====== RECIPE — LEFT (INGREDIENTS) ======
export const RecipeLeftPage = React.forwardRef(({ recipe, section, subSection, onBackClick, style }, ref) => {
    // If this recipe has subSections, use the first one's data
    const ingredients = subSection
        ? subSection.ingredients
        : recipe.ingredients || [];
    const subTitle = subSection ? subSection.title : null;

    return (
        <div className="book-page recipe-left" ref={ref} style={{ ...style, width: '910px', height: '1167px' }}>
            {/* react-pageflip forces display:block on the page itself, so the flex layout lives here */}
            <div className="page-flex">
            <div
                className="recipe-back"
                style={{ color: section.color }}
                ref={(el) => {
                    if (el && !el.dataset.propagationStopped) {
                        el.dataset.propagationStopped = 'true';
                        ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach(event => {
                            el.addEventListener(event, (e) => e.stopPropagation());
                        });
                    }
                    if (el) {
                        el.onclick = () => {
                            if (onBackClick) onBackClick();
                        };
                    }
                }}
            >
                <span className="recipe-back-arrow">←</span>
                {section.name.toUpperCase()}
            </div>

            <div className="recipe-title">{recipe.name}</div>

            <div className="recipe-meta">
                <div className="recipe-meta-item">
                    <span>⏱</span>
                    <span>{recipe.time}</span>
                </div>
                <div className="recipe-meta-item">
                    <span>👤</span>
                    <span>Serves {recipe.serves}</span>
                </div>
            </div>

            {subTitle && (
                <div className="subsection-heading" style={{ color: section.color }}>
                    {subTitle}
                </div>
            )}

            <div className="recipe-ingredients-title">Ingredients</div>
            <div className={`recipe-ingredients-list ${ingredientLayout(ingredients.length).listClass}`}>
                {ingredients.map((ing, i) => (
                    <div key={i} className="recipe-ingredient">
                        <div
                            className="recipe-ingredient-bullet"
                            style={{ background: section.color }}
                        />
                        <span>{ing}</span>
                    </div>
                ))}
            </div>

            <RecipeSnapshot recipe={recipe} section={section} />
            </div>
        </div>
    );
});
RecipeLeftPage.displayName = 'RecipeLeftPage';

// ====== RECIPE — RIGHT (PROCEDURE) ======
export const RecipeRightPage = React.forwardRef(({ recipe, section, subSection, pageNumber, style }, ref) => {
    const procedure = subSection
        ? subSection.procedure
        : recipe.procedure || [];
    const subTitle = subSection ? subSection.title : null;

    return (
        <div className="book-page recipe-right" ref={ref} style={{ ...style, width: '910px', height: '1167px' }}>
            <div className="recipe-page-number">
                PAGE {String(pageNumber).padStart(2, '0')}
            </div>

            {subTitle && (
                <div className="subsection-heading" style={{ color: section.color }}>
                    {subTitle}
                </div>
            )}

            <div className="recipe-procedure-title">Preparation</div>

            <div className={`recipe-procedure-list ${stepsDensity(procedure)}`}>
                {procedure.map((step, i) => (
                    <div key={i} className="recipe-step">
                        <div
                            className="recipe-step-number"
                            style={{ color: section.color }}
                        >
                            {i + 1}.
                        </div>
                        <div className="recipe-step-text">{step}</div>
                    </div>
                ))}
            </div>

            <div className="recipe-utensil-icon">🍴</div>
        </div>
    );
});
RecipeRightPage.displayName = 'RecipeRightPage';

// ====== SUB-SECTION — LEFT (INGREDIENTS for continuation pages) ======
export const SubSectionLeftPage = React.forwardRef(({ recipe, section, subSection, onBackClick, style }, ref) => {
    return (
        <div className="book-page recipe-left subsection-page" ref={ref} style={{ ...style, width: '910px', height: '1167px' }}>
            {/* react-pageflip forces display:block on the page itself, so the flex layout lives here */}
            <div className="page-flex">
            <div
                className="recipe-back"
                style={{ color: section.color }}
                ref={(el) => {
                    if (el && !el.dataset.propagationStopped) {
                        el.dataset.propagationStopped = 'true';
                        ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'pointerdown', 'pointerup'].forEach(event => {
                            el.addEventListener(event, (e) => e.stopPropagation());
                        });
                    }
                    if (el) {
                        el.onclick = () => {
                            if (onBackClick) onBackClick();
                        };
                    }
                }}
            >
                <span className="recipe-back-arrow">←</span>
                {section.name.toUpperCase()}
            </div>

            <div className="recipe-title recipe-title-cont">
                {recipe.name} <span className="cont-label">(cont.)</span>
            </div>

            <div className="subsection-heading" style={{ color: section.color }}>
                {subSection.title}
            </div>

            <div className="recipe-ingredients-title">Ingredients</div>
            <div className={`recipe-ingredients-list ${ingredientLayout(subSection.ingredients.length).listClass}`}>
                {subSection.ingredients.map((ing, i) => (
                    <div key={i} className="recipe-ingredient">
                        <div
                            className="recipe-ingredient-bullet"
                            style={{ background: section.color }}
                        />
                        <span>{ing}</span>
                    </div>
                ))}
            </div>

            <RecipeSnapshot recipe={recipe} section={section} />
            </div>
        </div>
    );
});
SubSectionLeftPage.displayName = 'SubSectionLeftPage';

// ====== SUB-SECTION — RIGHT (PROCEDURE for continuation pages) ======
export const SubSectionRightPage = React.forwardRef(({ section, subSection, pageNumber, style }, ref) => {
    return (
        <div className="book-page recipe-right subsection-page" ref={ref} style={{ ...style, width: '910px', height: '1167px' }}>
            <div className="recipe-page-number">
                PAGE {String(pageNumber).padStart(2, '0')}
            </div>

            <div className="subsection-heading" style={{ color: section.color }}>
                {subSection.title}
            </div>

            <div className="recipe-procedure-title">Preparation</div>

            <div className={`recipe-procedure-list ${stepsDensity(subSection.procedure)}`}>
                {subSection.procedure.map((step, i) => (
                    <div key={i} className="recipe-step">
                        <div
                            className="recipe-step-number"
                            style={{ color: section.color }}
                        >
                            {i + 1}.
                        </div>
                        <div className="recipe-step-text">{step}</div>
                    </div>
                ))}
            </div>

            <div className="recipe-utensil-icon">🍴</div>
        </div>
    );
});
SubSectionRightPage.displayName = 'SubSectionRightPage';
