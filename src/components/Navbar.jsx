import { useState, useRef, useEffect } from 'react';
import { searchRecipes } from '../data/recipeData';
import './Navbar.css';

export default function Navbar({ onNavigateToPage, onCollectionClick, onAboutClick }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [showResults, setShowResults] = useState(false);
    const searchRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowResults(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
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
    };

    return (
        <nav className="navbar">
            <a href="#" className="navbar-brand">
                <span className="navbar-brand-icon">📖</span>
                <span className="navbar-brand-text">Meghana's Cook Book</span>
            </a>

            <div className="navbar-search-container" ref={searchRef}>
                <span className="navbar-search-icon">🔍</span>
                <input
                    type="text"
                    className="navbar-search"
                    placeholder="Search for a recipe (e.g., Pasta, Biryani)..."
                    value={query}
                    onChange={(e) => handleSearch(e.target.value)}
                    onFocus={() => results.length > 0 && setShowResults(true)}
                />
                {showResults && (
                    <div className="search-results">
                        {results.length > 0 ? (
                            results.map((result, i) => (
                                <div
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
                                </div>
                            ))
                        ) : (
                            <div className="search-no-results">No recipes found for "{query}"</div>
                        )}
                    </div>
                )}
            </div>

            <div className="navbar-links">
                <span className="navbar-link" onClick={onCollectionClick}>My Collection</span>
                <span className="navbar-link" onClick={onAboutClick}>About</span>
                <div className="navbar-avatar">M</div>
            </div>
        </nav>
    );
}
