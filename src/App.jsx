import { useState, useRef, useCallback, useMemo, useEffect } from 'react';
import HTMLFlipBook from 'react-pageflip';
import Navbar from './components/Navbar';
import StickyTabs from './components/StickyTabs';
import { CollectionModal, AboutModal } from './components/Modals';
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
import { pageMap } from './data/recipeData';
import './App.css';

// Thickness of the dark-pink frame around the pages, and of the spine strip
// on the left in single-page mode (book pixels, scaled with the book).
const FRAME_PAD = 24;
const SPINE = 50;

function App() {
  const bookRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [bookReady, setBookReady] = useState(false);
  const [activeModal, setActiveModal] = useState(null); // 'collection' | 'about' | null
  const [isPortrait, setIsPortrait] = useState(() => window.innerWidth < 992);
  const [scale, setScale] = useState(0.5);
  const stageRef = useRef(null);
  const portraitRef = useRef(isPortrait);

  // Switch between single-page (phones/tablets) and two-page spread (desktop).
  useEffect(() => {
    const handleResize = () => {
      const portrait = window.innerWidth < 992;
      if (portrait !== portraitRef.current) {
        portraitRef.current = portrait;
        setIsPortrait(portrait);
        setBookReady(false);
      }
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Scale the fixed-size book to fit whatever space is left after the navbar,
  // tabs and footer. Measuring the real container (instead of guessing offsets)
  // keeps it right on every screen size and orientation.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    // Outer size of the book = pages + dark-pink frame (FRAME_PAD on every side;
    // in single-page mode the left side is a wider SPINE strip for the side spiral).
    const BOOK_HEIGHT = 1167 + FRAME_PAD * 2;
    const bookWidth = isPortrait ? 910 + SPINE + FRAME_PAD : 1820 + FRAME_PAD * 2;

    const fit = () => {
      const { width, height } = stage.getBoundingClientRect();
      if (!width || !height) return;
      const breathing = width < 576 ? 4 : 16;
      let next = Math.min((width - breathing) / bookWidth, (height - breathing) / BOOK_HEIGHT, 1);
      next = Math.max(next, 0.15);
      setScale((prev) => (Math.abs(prev - next) > 0.001 ? next : prev));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, [isPortrait]);

  // Modals: close on Escape and lock background scroll while open.
  useEffect(() => {
    if (!activeModal) return undefined;
    const onKey = (e) => e.key === 'Escape' && setActiveModal(null);
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [activeModal]);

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
  const spiralRings = useMemo(() => Array.from({ length: 22 }), []);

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
            <SectionRightPage
              key={`page-${i}`}
              section={page.section}
              recipePages={page.section.recipes.map((r) =>
                pageMap.findIndex(
                  (p) => p.type === 'recipe-left' && p.section.id === page.section.id && p.recipe.name === r.name
                )
              )}
              onRecipeClick={(pageIdx) => flipToPage(pageIdx)}
            />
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

  const isFrontCover = currentPage === 0;
  const isBackCover = currentPage >= totalBookPages - 1;

  const showClosedFrontClass = isFrontCover && !isPortrait;
  const showClosedBackClass = isBackCover && !isPortrait;

  return (
    <div className="app">
      <Navbar
        onNavigateToPage={flipToPage}
        onCollectionClick={() => setActiveModal('collection')}
        onAboutClick={() => setActiveModal('about')}
      />

      <main className="app-main">
        <div className="book-stage" ref={stageRef}>
          <div
            className="book-wrapper"
            style={{
              '--book-scale': scale,
              '--book-outer-w': `${isPortrait ? 910 + SPINE + FRAME_PAD : 1820 + FRAME_PAD * 2}px`,
              '--book-outer-h': `${1167 + FRAME_PAD * 2}px`,
              '--frame-pad': `${FRAME_PAD}px`,
              '--frame-spine': `${SPINE}px`,
            }}
          >
            <div className={`book-frame ${showClosedFrontClass ? 'closed-front' : ''} ${showClosedBackClass ? 'closed-back' : ''} ${isPortrait ? 'portrait-mode' : ''}`}>
              <HTMLFlipBook
                key={isPortrait ? 'portrait' : 'landscape'}
                width={910}
                height={1167}
                size="fixed"
                minWidth={910}
                maxWidth={910}
                minHeight={1167}
                maxHeight={1167}
                showCover={true}
                startPage={currentPage}
                mobileScrollSupport={false}
                drawShadow={true}
                maxShadowOpacity={0.35}
                flippingTime={800}
                usePortrait={isPortrait}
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

              {/* Spiral binding: down the centre of the open spread on laptops/desktops,
                  down the left edge of the page in single-page (phone/tablet) mode */}
              <div
                className={`spiral-binding ${isPortrait ? 'spiral-side' : 'spiral-center'} ${(!isPortrait && (isFrontCover || isBackCover)) ? 'hidden' : ''}`}
                aria-hidden="true"
              >
                {spiralRings.map((_, i) => (
                  <div key={i} className="spiral-ring">
                    <span className="coil-hole coil-hole-left" />
                    <span className="coil-wire" />
                    <span className="coil-hole coil-hole-right" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Section tabs: beside the book on tablet/desktop, a swipeable row above it on phones */}
        <div className={`sticky-tabs-container ${!bookReady ? 'hidden' : ''}`}>
          <StickyTabs
            currentPage={currentPage}
            onNavigate={flipToPage}
            visible={true}
          />
        </div>
      </main>

      <footer className="footer d-flex flex-column flex-sm-row justify-content-between align-items-center gap-1">
        <div className="footer-left">© 2026 Meghana's Personalized Collection</div>
        <div className="footer-right">
          <span className="footer-heart">❤️</span>
          <span>Handcrafted by Meghana</span>
        </div>
      </footer>

      {/* ===== MODALS ===== */}
      {activeModal === 'collection' && (
        <CollectionModal onClose={() => setActiveModal(null)} onPickPage={flipToPage} />
      )}
      {activeModal === 'about' && <AboutModal onClose={() => setActiveModal(null)} />}
    </div>
  );
}

export default App;
