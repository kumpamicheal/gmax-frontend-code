import { useEffect, useState } from "react";

const API_BASE = import.meta.env.VITE_API_URL?.replace(/\/$/, ""); // remove trailing slash

export default function useUniversalSearch(query) {
    const [results, setResults] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(false);

    // -------------------------
    // Fetch recent search history
    // -------------------------
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/search/recent`);
                const data = await res.json();
                setHistory(Array.isArray(data) ? data : []);
            } catch (err) {
                console.error("Failed to fetch search history:", err);
                setHistory([]);
            }
        };
        fetchHistory();
    }, []);

    // -------------------------
    // Perform universal search
    // -------------------------
    useEffect(() => {
        if (!query || query.trim() === "") {
            setResults([]);
            setLoading(false);
            return;
        }

        const controller = new AbortController();
        setResults([]);
        setLoading(true);

        const performSearch = async () => {
            try {
                const res = await fetch(
                    `${API_BASE}/api/search?q=${encodeURIComponent(query)}`,
                    { signal: controller.signal }
                );

                const data = await res.json();

                // Accept array directly OR inside `results`
                const unifiedResults = Array.isArray(data)
                    ? data
                    : Array.isArray(data?.results)
                        ? data.results
                        : [];

                console.log("Unified search results:", unifiedResults);

                const simplifiedResults = unifiedResults.map((item, index) => ({
                    // 🔹 Guarantee a unique _id for React keys
                    _id: item._id || item.id || `movie-${Date.now()}-${index}`,
                    title: item.title || item.movieName || item.season || "Untitled",
                    type: item.type || "movie",
                    posterUrl: item.posterUrl || item.poster || "/placeholder.jpg",
                    videoUrl: item.videoUrl || null,
                    description: item.description || "",
                    genre: item.genre || "",
                    vj: Array.isArray(item.vj) ? item.vj : [],
                }));

                setResults(simplifiedResults);
            } catch (err) {
                if (err.name !== "AbortError") console.error("Search failed:", err);
                setResults([]);
            } finally {
                setLoading(false);
            }
        };

        const delay = setTimeout(performSearch, 400);

        return () => {
            controller.abort();
            clearTimeout(delay);
        };
    }, [query]);

    return { results, history, loading };
}