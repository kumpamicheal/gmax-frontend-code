import "./SearchResults.css";

export default function SearchResults({ results, onSelect, searchQuery, searchLoading }) {

    const filteredResults = results.filter(
        (item) => item.poster && item.poster.trim() !== ""
    );

    // 🔹 If still loading, show nothing (or could show spinner)
    if (searchLoading) {
        return null; // posters/loading handled outside if needed
    }

    // 🔹 If no search text, show nothing
    if (!searchQuery || searchQuery.trim() === "") {
        return null;
    }

    // 🔹 If no results after filtering and NOT loading
    if (filteredResults.length === 0) {
        return <p className="search-empty">No results found</p>;
    }

    return (
        <div className="search-results">
            {filteredResults.map((item) => (
                <div
                    key={item._id}
                    className="search-result-item"
                    onClick={() => onSelect(item)}
                >
                    <img src={item.poster} alt={item.title} />
                    <div>
                        <h4>{item.title}</h4>
                        <p>{item.type === "movie" ? "Movie" : "Series"}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}

