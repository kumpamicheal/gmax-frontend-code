import React from "react";
import "./SearchPage.css";

export default function SearchPage({
                                       searchQuery,
                                       setSearchQuery,
                                       searchResults = [],
                                       searchLoading = false,
                                       onSelect = () => {}
                                   }) {

    const results = Array.isArray(searchResults) ? searchResults : [];

    return (
        <div className="search-page">

            <div className="search-header">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search movies or series..."
                    className="search-input"
                />
            </div>

            {/* Smaller Loading */}
            {searchLoading && (
                <div className="search-loading">
                    <div className="loader"></div>
                </div>
            )}

            {!searchLoading && searchQuery && results.length === 0 && (
                <p className="no-results">No results found</p>
            )}

            <div className="search-grid">
                {results.map((item) => (
                    <div
                        key={item.title + item.type}
                        className="search-card"
                        onClick={() => onSelect(item)}
                    >
                        <div className="poster-wrapper">
                            <img
                                src={item.posterUrl ? encodeURI(item.posterUrl) : "/placeholder.jpg"}
                                alt={item.title}
                                className="search-poster"
                                onError={(e) => {
                                    e.target.src = "/placeholder.jpg";
                                }}
                            />

                            {/* Small Type Badge */}
                            <span className={`type-badge ${item.type}`}>
                                {item.type.toUpperCase()}
                            </span>
                        </div>

                        <h4>{item.title}</h4>
                    </div>
                ))}
            </div>

        </div>
    );
}