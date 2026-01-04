import { useState, useEffect, useRef } from "react";
import FullScreenPlayer from "./FullScreenPlayer";
import SkeletonCard from "./SkeletonCard";
import SearchBar from "./SearchBar.jsx";

import "./Series.css";

const encodeUrl = (url) => (url ? encodeURI(url) : "");

export default function Series() {
    const [seriesList, setSeriesList] = useState([]);
    const [selectedSeries, setSelectedSeries] = useState(null);
    const [selectedEpisode, setSelectedEpisode] = useState(null);
    const [loading, setLoading] = useState(true);
    const genreContainerRef = useRef(null);
    const [searchQuery, setSearchQuery] = useState("");

    const [genreFilter, setGenreFilter] = useState(""); // NEW: clicked genre
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const seriesPerPage = 20;
    // Example genres for clickable boxes
    const genres = ["Non-Translated", "Translated-Enjogerere"];

    // 🔥 FETCH PAGINATED SERIES (BACKEND CONTROLS DATA)
    useEffect(() => {
        const fetchSeries = async () => {
            setLoading(true);
            try {
                const API_BASE = import.meta.env.VITE_API_URL;

                // 🔹 Fetch series from API
                const res = await fetch(`${API_BASE}/api/series?page=${currentPage}&limit=${seriesPerPage}`);
                const result = await res.json();

                // 🔹 Extract the data array safely
                const seriesArray = result.data || [];
                const totalItems = result.total || seriesArray.length;

                if (seriesArray.length === 0) {
                    console.warn("No series data returned from API");
                    setSeriesList([]);
                    setTotalPages(0);
                    return;
                }

                // 🔹 Fetch metadata
                const resMeta = await fetch(`${API_BASE}/api/series-metadata/all`);
                const metaData = await resMeta.json();

                // 🔹 Merge series with metadata
                const merged = seriesArray.map((item) => {
                    const meta = metaData.find((m) => m.seriesName === item.season);
                    return {
                        season: item.season,
                        poster: encodeUrl(item.poster),
                        episodes: (item.episodes || []).map(encodeUrl),
                        title: meta?.seriesName || item.season,
                        description: meta?.description || "",
                    };
                });

                setSeriesList(merged);
                setTotalPages(Math.ceil(totalItems / seriesPerPage));
            } catch (err) {
                console.error("Failed to fetch series:", err);
                setSeriesList([]);
                setTotalPages(0);
            } finally {
                setLoading(false);
            }
        };

        fetchSeries();
    }, [currentPage]);

    const handlePosterClick = (series) => {
        setSelectedSeries(series);
        setSelectedEpisode(series.episodes[0]);
    };

    const getRandomSeries = (current) => {
        return seriesList
            .filter((s) => s.season !== current.season)
            .sort(() => 0.5 - Math.random())
            .slice(0, 6);
    };
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (genreContainerRef.current && !genreContainerRef.current.contains(e.target)) {
                setGenreFilter(""); // remove active when clicked outside
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);


    return (
        <>
            <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
                <SearchBar
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search series..."
                />
            </div>
            {/* NEW: Clickable genre boxes */}
            <div className="genre-filter-container" ref={genreContainerRef}>
                {genres.map((g) => (
                    <div
                        key={g}
                        className={`genre-box ${genreFilter === g ? "active" : ""}`}
                        onClick={() => setGenreFilter(genreFilter === g ? "" : g)} // toggle
                    >
                        {g}
                    </div>
                ))}
            </div>

            <div className="series-page">
                {loading && (
                    <div className="series-list">
                        {Array.from({length: 12}).map((_, i) => (
                            <SkeletonCard key={i}/>
                        ))}
                    </div>
                )}

                <div className="series-list">
                    {seriesList.map((series, idx) => (
                        <div key={idx} className="series-item">
                            <div className="poster-container">
                                <img
                                    src={series.poster}
                                    alt={series.title}
                                    className="series-poster"
                                    loading="lazy"   // 🚀 SPEED BOOST
                                />

                                <div className="watch-overlay">
                                    <button
                                        className="featured-button"
                                        onClick={() => handlePosterClick(series)}
                                    >
                                        WATCH
                                    </button>
                                </div>

                                <div className="meta-overlay">
                                    <h3 className="series-title">
                                        {series.title}
                                    </h3>
                                    {series.description && (
                                        <p className="series-description">
                                            {series.description}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* ✅ BACKEND-DRIVEN PAGINATION */}
                {totalPages > 1 && (
                    <div className="pagination">
                        {Array.from({length: totalPages}, (_, i) => (
                            <button
                                key={i}
                                className={`page-btn ${
                                    currentPage === i + 1 ? "active" : ""
                                }`}
                                onClick={() => setCurrentPage(i + 1)}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>
                )}

                {selectedSeries && selectedEpisode && (
                    <FullScreenPlayer
                        episodes={selectedSeries.episodes}
                        currentEpisode={selectedEpisode}
                        relatedSeries={getRandomSeries(selectedSeries)}
                        onEpisodeChange={setSelectedEpisode}
                        onSeriesChange={(series) => {
                            setSelectedSeries(series);
                            setSelectedEpisode(series.episodes[0]);
                        }}
                        onClose={() => {
                            setSelectedSeries(null);
                            setSelectedEpisode(null);
                        }}
                    />
                )}
            </div>
        </>
    );
}