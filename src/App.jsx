import { useState, useRef, useCallback, useMemo } from 'react';
import HTMLFlipBook from 'react-pageflip';
import Navbar from './components/Navbar';
import StickyTabs from './components/StickyTabs';
import {
  CoverPage,
  BackCoverPage,
  SectionLeftPage,
  SectionRightPage,
  RecipeLeftPage,
  RecipeRightPage,
  SubSectionLeftPage,
  SubSectionRightPage,
} from './components/BookPages';
import { sections, pageMap } from './data/recipeData';
import './App.css';

function App() {
  const bookRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [bookReady, setBookReady] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'collection' | 'about' | null

  const flipToPage = useCallback((pageIndex) => {
    if (bookRef.current) {
      bookRef.current.pageFlip().flip(pageIndex);
    }
    setActiveModal(null);
  }, []);

  const handleFlip = useCallback((e) => {
    setCurrentPage(e.data);
  }, []);

  const handleInit = useCallback(() => {
    setBookReady(true);
  }, []);

  // Number of spiral rings for the center binding
  const spiralRings = useMemo(() => Array.from({ length: 20 }), []);

  // Total pages including back cover
  const totalBookPages = pageMap.length + 1; // +1 for back cover

  // Build the page components array from pageMap
  const pages = useMemo(() => {
    const result = [];

    for (let i = 0; i < pageMap.length; i++) {
      const page = pageMap[i];

      switch (page.type) {
        case 'cover':
          result.push(<CoverPage key={`page-${i}`} />);
          break;

        case 'section-left': {
          const recipePages = page.section.recipes.map((_, rIdx) => {
            const rpIdx = pageMap.findIndex(
              (p) =>
                p.type === 'recipe-left' &&
                p.section.id === page.section.id &&
                p.recipe.name === page.section.recipes[rIdx].name
            );
            return rpIdx;
          });
          result.push(
            <SectionLeftPage
              key={`page-${i}`}
              section={page.section}
              recipePages={recipePages}
              onRecipeClick={(pageIdx) => flipToPage(pageIdx)}
            />
          );
          break;
        }

        case 'section-right':
          result.push(
            <SectionRightPage key={`page-${i}`} section={page.section} />
          );
          break;

        case 'recipe-left': {
          const sectionPageIdx = pageMap.findIndex(
            (p) => p.type === 'section-left' && p.section.id === page.section.id
          );
          result.push(
            <RecipeLeftPage
              key={`page-${i}`}
              recipe={page.recipe}
              section={page.section}
              subSection={page.subSection || null}
              onBackClick={() => flipToPage(sectionPageIdx)}
            />
          );
          break;
        }

        case 'recipe-right':
          result.push(
            <RecipeRightPage
              key={`page-${i}`}
              recipe={page.recipe}
              section={page.section}
              subSection={page.subSection || null}
              pageNumber={i}
            />
          );
          break;

        case 'subsection-left': {
          const sectionPageIdx2 = pageMap.findIndex(
            (p) => p.type === 'section-left' && p.section.id === page.section.id
          );
          result.push(
            <SubSectionLeftPage
              key={`page-${i}`}
              recipe={page.recipe}
              section={page.section}
              subSection={page.subSection}
              onBackClick={() => flipToPage(sectionPageIdx2)}
            />
          );
          break;
        }

        case 'subsection-right':
          result.push(
            <SubSectionRightPage
              key={`page-${i}`}
              recipe={page.recipe}
              section={page.section}
              subSection={page.subSection}
              pageNumber={i}
            />
          );
          break;

        default:
          break;
      }
    }

    // Add back cover as the last page
    result.push(<BackCoverPage key="back-cover" />);

    return result;
  }, [flipToPage]);

  const isBookOpen = currentPage > 0 && currentPage < totalBookPages - 1;
  const isFrontCover = currentPage === 0;
  const isBackCover = currentPage >= totalBookPages - 1;

  return (
    <div className="app">
      <Navbar
        onNavigateToPage={flipToPage}
        onCollectionClick={() => setActiveModal('collection')}
        onAboutClick={() => setActiveModal('about')}
      />

      <main className="app-main">
        <div className="book-wrapper">
          <div className={`book-frame ${isFrontCover ? 'closed-front' : ''} ${isBackCover ? 'closed-back' : ''}`}>
            <HTMLFlipBook
              width={920}
              height={1180}
              size="stretch"
              minWidth={460}
              maxWidth={1000}
              minHeight={600}
              maxHeight={1250}
              showCover={true}
              mobileScrollSupport={false}
              drawShadow={true}
              maxShadowOpacity={0.35}
              flippingTime={800}
              usePortrait={false}
              startZIndex={0}
              autoSize={true}
              clickEventForward={true}
              useMouseEvents={true}
              swipeDistance={30}
              showPageCorners={true}
              disableFlipByClick={false}
              ref={bookRef}
              onFlip={handleFlip}
              onInit={handleInit}
              className="recipe-book"
            >
              {pages}
            </HTMLFlipBook>

            {/* Center spiral binding overlay */}
            <div className={`spiral-binding ${(isFrontCover || isBackCover) ? 'hidden' : ''}`}>
              {spiralRings.map((_, i) => (
                <div key={i} className="spiral-ring" />
              ))}
            </div>
          </div>
        </div>

        {/* Sticky tabs on the right side of the screen */}
        <div className={`sticky-tabs-container ${!bookReady ? 'hidden' : ''}`}>
          <StickyTabs
            currentPage={currentPage}
            onNavigate={flipToPage}
            visible={true}
          />
        </div>
      </main>

      <footer className="footer">
        <div className="footer-left">© 2026 Meghana's Personalized Collection</div>
        <div className="footer-right">
          <span className="footer-heart">❤️</span>
          <span>Handcrafted by Meghana</span>
        </div>
      </footer>

      {/* ===== MODALS ===== */}
      {activeModal === 'collection' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            <div className="modal-title">📖 My Collection</div>
            <div className="collection-grid">
              {sections.map((section) => (
                <div
                  key={section.id}
                  className="collection-section"
                  style={{ borderLeftColor: section.color }}
                >
                  <div className="collection-section-title" style={{ color: section.color }}>
                    {section.categoryNumber}. {section.name}
                  </div>
                  <div className="collection-recipe-list">
                    {section.recipes.map((recipe) => {
                      const pageIdx = pageMap.findIndex(
                        (p) => p.type === 'recipe-left' && p.recipe.name === recipe.name && p.section.id === section.id
                      );
                      return (
                        <span
                          key={recipe.name}
                          className="collection-recipe-chip"
                          onClick={() => flipToPage(pageIdx)}
                        >
                          {recipe.emoji} {recipe.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeModal === 'about' && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setActiveModal(null)}>×</button>
            <div className="modal-title">About This Cookbook</div>
            <div className="modal-about-text">
              This cookbook is a heartfelt collection of simple, comforting recipes inspired by
              home cooking and everyday meals. It brings together familiar flavors, easy techniques,
              and dishes made to be enjoyed and shared. A few of these recipes have been lovingly
              passed down from my mother and grandmother, carrying the warmth, wisdom, and traditions
              of our family kitchen. Created for anyone who enjoys cooking with care and intention,
              this book is a celebration of food that nourishes, comforts, and brings people together
              — one homemade meal at a time. 💛
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
