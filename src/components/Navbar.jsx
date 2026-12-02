import { useState, useRef, useEffect } from 'react';
import { searchRecipes } from '../data/recipeData';
import './Navbar.css';

export default function Navbar({ onNavigateToPage, onCollectionClick, onAboutClick }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
    const searchRef = useRef(null);

    useEffect(() => {
        const handleResize = () => {
            const mobile = window.innerWidth < 768;
            setIsMobile(mobile);
            if (!mobile) setMenuOpen(false);
        };
        window.addEventListener('resize', handleResize);

        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowResults(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('touchstart', handleClickOutside);

        return () => {
            window.removeEventListener('resize', handleResize);
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, []);

    const handleSearch = (value) => {
        setQuery(value);
        const found = searchRecipes(value);
        setResults(found);
        setShowResults(found.length > 0 || value.trim().length >= 2);
    };

    const handleResultClick = (result) => {
        onNavigateToPage(result.pageIndex);
        setQuery('');
        setResults([]);
        setShowResults(false);
        setMenuOpen(false);
    };

    const handleLink = (fn) => () => {
        setMenuOpen(false);
        fn();
    };

    return (
        <nav className="navbar navbar-expand-md cb-navbar sticky-top">
            <div className="container-fluid cb-navbar-inner">
                <a href="#" className="navbar-brand cb-brand" onClick={(e) => { e.preventDefault(); onNavigateToPage(0); }}>
                    <span className="navbar-brand-icon">📖</span>
                    <span className="navbar-brand-text">
                        <span className="brand-highlight">Meghana's </span>Cook Book
                    </span>
                </a>

                <div className="cb-nav-actions d-flex align-items-center gap-2 d-md-none">
                    <div className="navbar-avatar">M</div>
                    <button
                        className="navbar-toggler cb-toggler"
                        type="button"
                        aria-controls="cbNavLinks"
                        aria-expanded={menuOpen}
                        aria-label="Toggle navigation"
                        onClick={() => setMenuOpen((o) => !o)}
                    >
                        <span className="navbar-toggler-icon" />
                    </button>
                </div>

                <div className="navbar-search-container" ref={searchRef}>
                    <span className="navbar-search-icon">🔍</span>
                    <input
                        type="search"
                        className="form-control navbar-search"
                        placeholder={isMobile ? 'Search recipes...' : 'Search for a recipe (e.g., Pasta, Biryani)...'}
                        aria-label="Search recipes"
                        value={query}
                        onChange={(e) => handleSearch(e.target.value)}
                        onFocus={() => results.length > 0 && setShowResults(true)}
                    />
                    {showResults && (
                        <div className="search-results">
                            {results.length > 0 ? (
                                results.map((result, i) => (
                                    <button
                                        type="button"
                                        key={i}
                                        className="search-result-item"
                                        onClick={() => handleResultClick(result)}
                                    >
                                        <span className="search-result-emoji">{result.emoji}</span>
                                        <div className="search-result-info">
                                            <div className="search-result-name">{result.name}</div>
                                            {result.section && (
                                                <div className="search-result-section">{result.section}</div>
                                            )}
                                        </div>
                                    </button>
                                ))
                            ) : (
                                <div className="search-no-results">No recipes found for "{query}"</div>
                            )}
                        </div>
                    )}
                </div>

                <div className={`collapse navbar-collapse cb-collapse ${menuOpen ? 'show' : ''}`} id="cbNavLinks">
                    <ul className="navbar-nav navbar-links ms-md-auto">
                        <li className="nav-item">
                            <button type="button" className="nav-link navbar-link" onClick={handleLink(onCollectionClick)}>
                                My Collection
                            </button>
                        </li>
                        <li className="nav-item">
                            <button type="button" className="nav-link navbar-link" onClick={handleLink(onAboutClick)}>
                                About
                            </button>
                        </li>
                        <li className="nav-item d-none d-md-flex align-items-center">
                            <div className="navbar-avatar">M</div>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}
