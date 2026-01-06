import { useState, useEffect, useRef } from "react";
import FullScreenPlayer from "./FullScreenPlayer";
import SkeletonCard from "./SkeletonCard";
import SearchBar from "./SearchBar.jsx";

import "./Series.css";

const encodeUrl = (url) => (url ? encodeURI(url) : "");

export default function Series({ searchQuery }) {
    const [seriesList, setSeriesList] = useState([]);
    const [selectedSeries, setSelectedSeries] = useState(null);
    const [selectedEpisode, setSelectedEpisode] = useState(null);
    const [loading, setLoading] = useState(true);

    const genreContainerRef = useRef(null);
    const [genreFilter, setGenreFilter] = useState(""); // clicked genre
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const seriesPerPage = 20;
    const genres = ["Non-Translated", "Translated-Enjogerere"];

    // 🔥 Fetch paginated series
    useEffect(() => {
        const fetchSeries = async () => {
            setLoading(true);
            try {
                const API_BASE = import.meta.env.VITE_API_URL;
                const res = await fetch(
                    `${API_BASE}/api/series?page=${currentPage}&limit=${seriesPerPage}`
                );
                const result = await res.json();
                const seriesArray = result.data || [];
                const totalItems = result.total || seriesArray.length;

                if (seriesArray.length === 0) {
                    setSeriesList([]);
                    setTotalPages(0);
                    return;
                }

                const resMeta = await fetch(`${API_BASE}/api/series-metadata/all`);
                const metaData = await resMeta.json();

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

    const getRandomSeries = (current) =>
        seriesList
            .filter((s) => s.season !== current.season)
            .sort(() => 0.5 - Math.random())
            .slice(0, 6);

    // Click outside genre container clears active genre
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (
                genreContainerRef.current &&
                !genreContainerRef.current.contains(e.target)
            ) {
                setGenreFilter("");
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // 🔹 Filter series locally by genre + universal search
    const filteredSeries = seriesList.filter((s) => {
        const matchesGenre = !genreFilter || s.genre === genreFilter;
        const matchesSearch =
            !searchQuery ||
            s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.description?.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesGenre && matchesSearch;
    });

    return (
        <>

            {/* Genre boxes */}
            <div className="genre-filter-container" ref={genreContainerRef}>
                {genres.map((g) => (
                    <div
                        key={g}
                        className={`genre-box ${genreFilter === g ? "active" : ""}`}
                        onClick={(e) => {
                            e.stopPropagation(); // ✅ prevents global click interference
                            setGenreFilter(genreFilter === g ? "" : g);
                        }}
                    >
                        {g}
                    </div>
                ))}
            </div>

            <div className="series-page">
                {loading && (
                    <div className="series-list">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </div>
                )}

                <div className="series-list">
                    {filteredSeries.map((series, idx) => (
                        <div key={idx} className="series-item">
                            <div className="poster-container">
                                <img
                                    src={series.poster}
                                    alt={series.title}
                                    className="series-poster"
                                    loading="lazy"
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
                                    <h3 className="series-title">{series.title}</h3>
                                    {series.description && (
                                        <p className="series-description">{series.description}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="pagination">
                        {Array.from({ length: totalPages }, (_, i) => (
                            <button
                                key={i}
                                className={`page-btn ${currentPage === i + 1 ? "active" : ""}`}
                                onClick={() => setCurrentPage(i + 1)}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>
                )}

                {/* Fullscreen player */}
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
