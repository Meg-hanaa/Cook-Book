import React from 'react';
import './BookPages.css';

// ====== COVER PAGE ======
export const CoverPage = React.forwardRef((props, ref) => {
    return (
        <div className="book-page cover-page" ref={ref}>
            <div className="cover-spiral">
                {Array.from({ length: 16 }).map((_, i) => (
                    <div key={i} className="cover-spiral-ring" />
                ))}
            </div>
            <div className="cover-content">
                <div className="cover-title-script">The</div>
                <div className="cover-title-main">COOK<br />BOOK</div>
                <div className="cover-est">EST. 2026</div>
            </div>
        </div>
    );
});
CoverPage.displayName = 'CoverPage';

// ====== BACK COVER PAGE ======
export const BackCoverPage = React.forwardRef((props, ref) => {
    return (
        <div className="book-page back-cover-page" ref={ref}>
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
    );
});
BackCoverPage.displayName = 'BackCoverPage';

// ====== SECTION INDEX — LEFT ======
export const SectionLeftPage = React.forwardRef(({ section, recipePages, onRecipeClick }, ref) => {
    return (
        <div className="book-page section-left" ref={ref}>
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
                        onClick={() => onRecipeClick && onRecipeClick(recipePages[i])}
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

// ====== SECTION INDEX — RIGHT ======
export const SectionRightPage = React.forwardRef(({ section }, ref) => {
    const gradients = [
        'linear-gradient(135deg, #2c3e50, #3498db)',
        'linear-gradient(135deg, #8e44ad, #3498db)',
        'linear-gradient(135deg, #e74c3c, #f39c12)',
        'linear-gradient(135deg, #1abc9c, #2c3e50)',
        'linear-gradient(135deg, #e67e22, #e74c3c)',
        'linear-gradient(135deg, #2ecc71, #27ae60)',
        'linear-gradient(135deg, #9b59b6, #e74c3c)',
        'linear-gradient(135deg, #34495e, #2c3e50)',
        'linear-gradient(135deg, #16a085, #2ecc71)',
        'linear-gradient(135deg, #d35400, #e74c3c)',
        'linear-gradient(135deg, #8e44ad, #c0392b)',
    ];

    return (
        <div className="book-page section-right" ref={ref}>
            <div className="section-overview-label">OVERVIEW</div>
            <div className="section-heart">🤍</div>

            <div className="section-collage" style={{ position: 'relative' }}>
                {section.recipes.map((recipe, i) => (
                    <div
                        key={i}
                        className="collage-item"
                        style={{ background: gradients[i % gradients.length] }}
                    >
                        <span className="collage-item-emoji">{recipe.emoji}</span>
                        <span className="collage-item-name">{recipe.name}</span>
                    </div>
                ))}
                <div className="section-quote">
                    <div className="section-quote-text">{section.quote}</div>
                </div>
            </div>

            <div className="section-stats">
                <div className="section-stat">
                    <div className="section-stat-label" style={{ color: section.color }}>
                        TOTAL RECIPES
                    </div>
                    <div className="section-stat-value">{section.recipes.length}</div>
                </div>
            </div>
        </div>
    );
});
SectionRightPage.displayName = 'SectionRightPage';

// Section gradient map for recipe image placeholders
const sectionGradients = {
    breakfast: 'linear-gradient(135deg, #f3e5f5, #e1bee7)',
    soups: 'linear-gradient(135deg, #e8eaf6, #c5cae9)',
    starters: 'linear-gradient(135deg, #e3f2fd, #bbdefb)',
    'main-course': 'linear-gradient(135deg, #e0f7fa, #b2ebf2)',
    'side-dishes': 'linear-gradient(135deg, #e8f5e9, #c8e6c9)',
    desserts: 'linear-gradient(135deg, #fffde7, #fff9c4)',
    drinks: 'linear-gradient(135deg, #fff3e0, #ffe0b2)',
    'spice-blends': 'linear-gradient(135deg, #fffde7, #fff176)',
};

// ====== RECIPE — LEFT (INGREDIENTS) ======
export const RecipeLeftPage = React.forwardRef(({ recipe, section, subSection, onBackClick }, ref) => {
    // If this recipe has subSections, use the first one's data
    const ingredients = subSection
        ? subSection.ingredients
        : recipe.ingredients || [];
    const subTitle = subSection ? subSection.title : null;

    return (
        <div className="book-page recipe-left" ref={ref}>
            <div
                className="recipe-back"
                style={{ color: section.color }}
                onClick={() => onBackClick && onBackClick()}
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
            <div className="recipe-ingredients-list">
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

            <div className="recipe-image">
                <div
                    className="recipe-image-placeholder"
                    style={{ background: sectionGradients[section.id] || sectionGradients.breakfast }}
                >
                    {recipe.emoji}
                </div>
            </div>
        </div>
    );
});
RecipeLeftPage.displayName = 'RecipeLeftPage';

// ====== RECIPE — RIGHT (PROCEDURE) ======
export const RecipeRightPage = React.forwardRef(({ recipe, section, subSection, pageNumber }, ref) => {
    const procedure = subSection
        ? subSection.procedure
        : recipe.procedure || [];
    const subTitle = subSection ? subSection.title : null;

    return (
        <div className="book-page recipe-right" ref={ref}>
            <div className="recipe-page-number">
                PAGE {String(pageNumber).padStart(2, '0')}
            </div>

            {subTitle && (
                <div className="subsection-heading" style={{ color: section.color }}>
                    {subTitle}
                </div>
            )}

            <div className="recipe-procedure-title">Procedure</div>

            <div className="recipe-procedure-list">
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
export const SubSectionLeftPage = React.forwardRef(({ recipe, section, subSection, onBackClick }, ref) => {
    return (
        <div className="book-page recipe-left subsection-page" ref={ref}>
            <div
                className="recipe-back"
                style={{ color: section.color }}
                onClick={() => onBackClick && onBackClick()}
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
            <div className="recipe-ingredients-list">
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

            <div className="recipe-image">
                <div
                    className="recipe-image-placeholder"
                    style={{ background: sectionGradients[section.id] || sectionGradients.breakfast }}
                >
                    {recipe.emoji}
                </div>
            </div>
        </div>
    );
});
SubSectionLeftPage.displayName = 'SubSectionLeftPage';

// ====== SUB-SECTION — RIGHT (PROCEDURE for continuation pages) ======
export const SubSectionRightPage = React.forwardRef(({ recipe, section, subSection, pageNumber }, ref) => {
    return (
        <div className="book-page recipe-right subsection-page" ref={ref}>
            <div className="recipe-page-number">
                PAGE {String(pageNumber).padStart(2, '0')}
            </div>

            <div className="subsection-heading" style={{ color: section.color }}>
                {subSection.title}
            </div>

            <div className="recipe-procedure-title">Procedure</div>

            <div className="recipe-procedure-list">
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
