import { useState, useEffect, useRef } from "react";
import SkeletonCard from "./SkeletonCard";

import "./Series.css";

const encodeUrl = (url) => (url ? encodeURI(url) : "");
export default function Series({
                                   searchQuery,
                                   globalFilter,
                                   onSeriesChange,
                                   showFilters,
                                   setAllFilters
                               }){
    const API_BASE = import.meta.env.VITE_API_URL; // 🌟 needed here
    const [seriesList, setSeriesList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const fetchingRef = useRef(false);

    const fetchSeries = async () => {

        if (fetchingRef.current || !hasMore) return;

        fetchingRef.current = true;

        if (page > 1) setLoadingMore(true);
        else setLoading(true);

        try {
            const res = await fetch(
                `${API_BASE}/api/series?page=${page}&limit=30`
            );

            if (!res.ok) throw new Error("Failed to fetch series");

            const result = await res.json();

            const seriesArray = result.series || [];

            const sortedSeries = [...seriesArray].sort(
                (a, b) =>
                    new Date(b.uploadedAt || b.lastModified) -
                    new Date(a.uploadedAt || a.lastModified)
            );

            const basicSeries = sortedSeries.map((item) => ({
                season: item.season,
                poster: encodeUrl(item.poster),
                episodes: [],
                title: item.season,
                description: "",
                genre: "",
                hasMeta: false,
                uploadedAt: item.uploadedAt,
                lastModified: item.lastModified
            }));

            setSeriesList(prev => {
                const map = new Map();

                prev.forEach(s => map.set(s.season, s));
                basicSeries.forEach(s => map.set(s.season, s));

                return Array.from(map.values());
            });

            setHasMore(result.hasMore);
            setPage(prev => prev + 1);

        } catch (err) {
            console.error("Failed to fetch series:", err);
        } finally {
            setLoading(false);
            setLoadingMore(false);
            fetchingRef.current = false;
        }
    };


    useEffect(() => {
        fetchSeries();
    }, []); // initial fetch only
    const handlePosterClick = async (series) => {
        setLoadingEpisode(true);
        try {
            // 1️⃣ Fetch first episode + total episodes from backend
            const res = await fetch(`${API_BASE}/api/series/${series.season}/init`);
            if (!res.ok) throw new Error("Failed to fetch series init");

            const result = await res.json();
            const firstEpisode = encodeUrl(result.firstEpisode || "");
            const totalEpisodes = result.totalEpisodes || 1;

            // 2️⃣ Initialize episodes array with placeholders
            const episodes = Array(totalEpisodes).fill(null);
            episodes[0] = firstEpisode; // first episode URL

            // 3️⃣ Update series object in state
            const updatedSeries = {
                ...series,
                season: series.season,
                episodes,
                totalEpisodes,
                currentEpisode: firstEpisode,
                currentEpisodeIndex: 0,
            };

            // 4️⃣ Update series list in state
            setSeriesList(prev =>
                prev.map(s => s.season === series.season ? updatedSeries : s)
            );

            // 5️⃣ Pass to fullscreen player
            if (typeof onSeriesChange === "function") {
                onSeriesChange(updatedSeries);
            }

        } catch (err) {
            console.error("Failed to fetch first episode:", err);
        } finally {
            setLoadingEpisode(false);
        }
    };

    const getRandomSeries = (current) =>
        seriesList
            .filter((s) => s.season !== current.season)
            .sort(() => 0.5 - Math.random())
            .slice(0, 6);

    useEffect(() => {
        const handleScroll = () => {
            if (
                window.innerHeight + window.scrollY >=
                document.body.offsetHeight - 300
            ) {
                if (!loading && !loadingMore && hasMore)
                    fetchSeries();
            }
        }

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [loading, hasMore]);



    //DYNAMIC FILTER BOXES DETECTS FROM TITLE
    // 🔥 Dynamic filters from title names
    const dynamicFilters = [...new Set(
        seriesList.flatMap(series => {
            const title = series.title?.toLowerCase() || "";

            const filters = [];

            // 🔥 Detect Non-Translated anywhere in title
            if (title.includes("non-translated") || title.includes("non translated")) {
                filters.push("Non-Translated");
            }

            // 🔥 Detect VJ name (e.g vj-junior, vj emmy, vj-sn1 etc)
            const vjMatch = title.match(/vj[-\s]?([a-z0-9]+)/i);
            if (vjMatch) {
                filters.push(`VJ-${vjMatch[1].toUpperCase()}`);
            }

            return filters;
        })
    )];

    // =======================
// FILTER SERIES
// =======================
    const filteredSeries = seriesList.filter((series) => {

        const matchesSearch =
            !searchQuery ||
            series.title.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesGlobal =
            !globalFilter ||
            (
                (series.filters &&
                    series.filters.some(f =>
                        f.toLowerCase() === globalFilter.toLowerCase()
                    )) ||

                (series.genre &&
                    series.genre.toLowerCase() === globalFilter.toLowerCase())
            );

        return matchesSearch && matchesGlobal;

    });

    return (
        <>

            <div className="series-page">
                {loading && seriesList.length === 0 && (
                    <div className="series-list">
                        {Array.from({ length: 12 }).map((_, i) => (
                            <SkeletonCard key={i} />
                        ))}
                    </div>
                )}

                <div className="series-list">
                    {filteredSeries.map((series) => (
                        <div
                            key={series._id || series.season + series.poster}
                            className="series-item"
                        >
                            <div className="poster-container">
                                <img
                                    src={series.poster}
                                    alt={series.title}
                                    className="series-poster"
                                    loading="lazy"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = "/placeholder.jpg";
                                    }}
                                />

                                {series.genre && (
                                    <div
                                        className={`genre-sticker ${series.genre === "Translated-Vjs" ? "vjs" : "non-vjs"}`}
                                        onClick={() => {
                                            setSeriesList(prev =>
                                                prev.map(s =>
                                                    s.season === series.season
                                                        ? { ...s, marked: !s.marked }
                                                        : s
                                                )
                                            );
                                        }}
                                    >
                                        {series.genre}
                                    </div>
                                )}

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

                {loadingMore && (
                    <div className="bottom-loader">
                        <div className="spinner"></div>
                    </div>
                )}
            </div>
        </>
    );
}