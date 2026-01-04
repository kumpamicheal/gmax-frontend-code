import { useState, useEffect } from "react";
import "./Movies.css";
import SearchBar from "./SearchBar.jsx";
import MovieFullScreenPlayer from "./MovieFullScreenPlayer";
import SkeletonCard from "./SkeletonCard";

const encodeUrl = (url) => (url ? encodeURI(url) : "");

export default function Movies() {
    const API_BASE = import.meta.env.VITE_API_URL; // deployed backend

    const [movies, setMovies] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedMovie, setSelectedMovie] = useState(null);

    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const moviesPerPage = 20;

    // =======================
    // FETCH MOVIES + METADATA
    // =======================
    useEffect(() => {
        const fetchMovies = async () => {
            setLoading(true);
            try {
                // fetch movies
                const res = await fetch(`${API_BASE}/api/movies?limit=${moviesPerPage}&page=${currentPage}`);
                if (!res.ok) throw new Error("Failed to fetch movies");
                const moviesData = await res.json();

                // fetch metadata
                const resMeta = await fetch(`${API_BASE}/api/movies-metadata`);
                if (!resMeta.ok) throw new Error("Failed to fetch metadata");
                const metaData = await resMeta.json();

                // merge movies + metadata
                const merged = moviesData.map((movieItem) => {
                    const meta = metaData.find(
                        (m) => m.movieName?.trim().toLowerCase() ===
                            movieItem.movieName?.trim().toLowerCase()
                    );

                    return {
                        ...movieItem,
                        posterUrl: encodeUrl(movieItem.posterUrl || "/placeholder.jpg"),
                        videoUrl: encodeUrl(movieItem.videoUrl || ""),
                        title: meta?.movieName || movieItem.movieName,
                        description: meta?.description || "", // optional
                    };
                });

                setMovies(merged);
                setTotalPages(Math.ceil(moviesData.length / moviesPerPage));
            } catch (err) {
                console.error("Failed to fetch movies:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();
    }, [currentPage]);

    // =======================
    // FILTER MOVIES BY SEARCH
    // =======================
    const filteredMovies = movies.filter((movie) =>
        movie.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // =======================
    // RENDER
    // =======================
    return (
        <div className="movies-list-page">
            <SearchBar
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search movies..."
            />

            {/* 🔹 Show skeletons while loading */}
            {loading && (
                <div className="movies-page-list">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            )}
            {loading && (
                <div className="movies-page-list">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="movies-page-item skeleton" />
                    ))}
                </div>
            )}

            <div className="movies-page-list">
                {filteredMovies.map((movie, i) => (
                    <div key={i} className="movies-page-item">
                        <div
                            className="movies-page-poster-container"
                            onClick={() => setSelectedMovie(movie)}
                            style={{ cursor: "pointer" }}
                        >
                            <img
                                src={movie.posterUrl}
                                alt={movie.title}
                                className="movies-page-poster"
                                loading="lazy"
                            />

                            {movie.videoUrl && (
                                <div
                                    className="movies-page-watch-overlay"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setSelectedMovie(movie);
                                    }}
                                >
                                    <span className="movies-page-watch-button">
                                        Watch
                                    </span>
                                </div>
                            )}

                            <div className="movies-page-meta-overlay">
                                <h3 className="movies-page-title">{movie.title}</h3>
                                {movie.description && (
                                    <p className="movies-page-description">{movie.description}</p>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* PAGINATION */}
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

            {/* FULLSCREEN PLAYER */}
            {selectedMovie && (
                <MovieFullScreenPlayer
                    videoUrl={selectedMovie.videoUrl}
                    onClose={() => setSelectedMovie(null)}
                />
            )}
        </div>
    );
}
