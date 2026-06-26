import { useState, useEffect, useRef } from "react";

import "./Movies.css";
import SkeletonCard from "./SkeletonCard";

const encodeUrl = (url) => (url ? encodeURI(url) : "");
export default function Movies({
                                   searchQuery = "",
                                   onPlayMovie,
                                   globalFilter
                               }) {
    const API_BASE = import.meta.env.VITE_API_URL;

    const [movies, setMovies] = useState([]);

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);

    const [loading, setLoading] = useState(true);      // initial load
    const [loadingMore, setLoadingMore] = useState(false); // infinite scroll spinner




    // =======================
    // FETCH MOVIES + METADATA
    // =======================
    const fetchMovies = async () => {

        if (page === 1) {
            setLoading(true);
        } else {
            setLoadingMore(true);
        }

        try {
            const res = await fetch(
                `${API_BASE}/api/movies?page=${page}&limit=30`
            );

            if (!res.ok) throw new Error("Failed to fetch movies");
            const data = await res.json();

            // Map posters
            const posters = data.movies.map((movieItem) => ({
                ...movieItem,
                posterUrl: encodeUrl(movieItem.posterUrl || "/placeholder.jpg"),
                videoUrl: null,
                title: movieItem.movieName,
                description: "",
                genre: "",
                vj: (() => {
                    const name = movieItem.movieName?.toLowerCase() || "";

                    const tags = [];

                    // 🔥 NON-TRANSLATED FIRST (IMPORTANT ORDER)
                    if (
                        name.includes("non-translated") ||
                        name.includes("non translated")
                    ) {
                        tags.push("non-translated");
                    }

                    // 🔥 VJ detection
                    const vjMatch = name.match(/vj[-\s]?([a-z0-9]+)/i);
                    if (vjMatch && vjMatch[1]) {
                        tags.push(`vj-${vjMatch[1].trim()}`);
                    }

                    return tags;
                })(),
                hasMeta: false,
            }));

            // Fetch metadata
            const resMeta = await fetch(`${API_BASE}/api/sql/movies`);
            const metaData = resMeta.ok ? await resMeta.json() : [];

            // Merge metadata into posters
            const mergedPosters = posters.map((movieItem) => {
                const safeName = movieItem.movieName?.toLowerCase() || "";

                const meta =
                    metaData.find((m) => m.movieName?.toLowerCase() === safeName) ||
                    metaData.find((m) => safeName.includes(m.movieName?.toLowerCase())) ||
                    metaData.find((m) => m.movieName?.toLowerCase()?.includes(safeName)) ||
                    null;

                let vjs = [...movieItem.vj];
                if (meta?.vj) vjs = [...vjs, ...meta.vj.map((v) => v.trim())];

                return {
                    ...movieItem,
                    title: meta?.movieName ?? movieItem.movieName,
                    description: meta?.description ?? "",
                    genre: meta?.genre ?? "",
                    vj: vjs,
                    hasMeta: Boolean(meta),
                };
            });

            //REPLACED FOR FILTER ROW B0SS
// ✅ MERGE USING FUNCTIONAL STATE (IMPORTANT FIX)
            setMovies((prev) => {
                const map = new Map();

                prev.forEach(movie => {
                    map.set(movie.movieName, movie);
                });

                mergedPosters.forEach(movie => {
                    map.set(movie.movieName, movie);
                });

                return Array.from(map.values());
            });
// loading + pagination
            setHasMore(data.hasMore);
            setPage((prev) => prev + 1);
            setLoading(false);
            setLoadingMore(false);

        } catch (err) {
            console.error("Failed to fetch movies:", err);
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchMovies();
    }, []);

// =======================
// FILTER MOVIES
// =======================
    const filteredMovies = movies.filter((movie) => {

        const matchesSearch =
            !searchQuery ||
            movie.title.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesGlobal =
            !globalFilter ||
            (
                (movie.vj &&
                    movie.vj.some(v =>
                        v.toLowerCase() === globalFilter.toLowerCase()
                    )) ||

                (movie.genre &&
                    movie.genre.toLowerCase() === globalFilter.toLowerCase())
            );

        return matchesSearch && matchesGlobal;

    });

    // =======================
// INFINITE SCROLL
// =======================
    useEffect(() => {
        const handleScroll = () => {
            if (!hasMore || loadingMore || loading) return;

            if (
                window.innerHeight + window.scrollY >=
                document.body.offsetHeight - 300
            ) {
                fetchMovies();
            }
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, [hasMore, loadingMore, loading]);
    // =======================
    // HANDLE POSTER CLICK
    // =======================
    const handlePosterClick = async (movie) => {
        try {
            // ✅ create a new object instead of mutating existing one
            let updatedMovie = movie;

            if (!movie.videoUrl) {
                const res = await fetch(
                    `${API_BASE}/api/movies/video/${encodeURIComponent(movie.movieName)}`
                );
                const data = await res.json();
                updatedMovie = { ...movie, videoUrl: encodeURI(data.videoUrl) };

                // ✅ update movies state
                setMovies((prev) =>
                    prev.map((m) => (m.movieName === movie.movieName ? updatedMovie : m))
                );
            }

            // 🔹 call parent handler
            onPlayMovie(updatedMovie);
        } catch (err) {
            console.error("Failed to fetch video URL:", err);
        }
    };


    // =======================
    // RENDER
    // =======================
    return (
        <div className="movies-list-page">
            {/* LOADING */}
            {loading && (
                <div className="movies-page-list">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            )}

            {/* MOVIES GRID */}
            <div className="movies-page-list">
                {filteredMovies.map((movie, idx) => (
                    <div key={movie._id || movie.id || movie.movieName + idx}>
                        <div
                            className="movies-page-poster-container"
                            onClick={() => handlePosterClick(movie)}
                        >
                            <img
                                src={movie.posterUrl}
                                alt={movie.title}
                                className="movies-page-poster"
                                loading="lazy"
                            />

                            {/* 🔹 Sticker overlay */}
                            {movie.genre && (
                                <div
                                    className={`genre-sticker ${
                                        movie.genre === "Translated-VJS" ? "vjs" : "non-vjs"
                                    }`}
                                    onClick={() => {
                                        movie.marked = !movie.marked;
                                        setMovies([...movies]);
                                    }}
                                >
                                    {movie.genre}
                                </div>
                            )}

                            {movie.videoUrl && (
                                <div
                                    className="movies-page-watch-overlay"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        onPlayMovie(movie);
                                    }}
                                >
                                    <span className="movies-page-watch-button">Watch</span>
                                </div>
                            )}

                            <div className="movies-page-meta-overlay">
                                <h3 className="movies-page-title">{movie.title}</h3>
                                {!movie.hasMeta && (
                                    <span style={{ color: "orange", fontSize: "11px" }}>
                                        No metadata
                                    </span>
                                )}
                                {movie.description && (
                                    <p className="movies-page-description">{movie.description}</p>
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
    );
}