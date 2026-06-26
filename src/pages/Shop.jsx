import { useEffect, useState } from "react";
import "./Shop.css";
import SkeletonCard from "./SkeletonCard";

const API_BASE = import.meta.env.VITE_API_URL;

function Shop({
                  onPlayMovie,
                  onSeriesChange
              }) {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchShopItems();
    }, []);

    const fetchShopItems = async () => {
        try {
            setLoading(true);

            const res = await fetch(`${API_BASE}/api/shop`);
            const data = await res.json();

            if (res.ok) {
                setItems(data);
            } else {
                console.error(data);
            }

        } catch (error) {
            console.error("Shop Fetch Error:", error);
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // HANDLE CLICK (MOVIE / SERIES)
    // =========================
    const handlePosterClick = (item) => {

        if (item.type === "movie") {
            const movieData = {
                movieName: item.title,
                title: item.title,
                posterUrl: item.poster,
                videoUrl: item.videoUrl
            };

            onPlayMovie?.(movieData);
        }

        if (item.type === "series") {
            const seriesData = {
                season: item.title,
                title: item.title,
                currentEpisode: item.videoUrl,
                currentEpisodeIndex: 0,
                totalEpisodes: 1,
                episodes: [item.videoUrl]
            };

            onSeriesChange?.(seriesData);
        }
    };

    return (
        <div className="movies-list-page">

            {/* =========================
                SKELETON LOADING (MOVIES STYLE)
            ========================= */}
            {loading && (
                <div className="movies-page-list">
                    {Array.from({ length: 12 }).map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            )}

            {/* EMPTY STATE */}
            {!loading && items.length === 0 && (
                <div className="empty-shop">
                    No items found.
                </div>
            )}

            {/* GRID */}
            {!loading && (
                <div className="movies-page-list">

                    {items.map((item, index) => (
                        <div key={index}>
                            <div
                                className="movies-page-poster-container"
                                onClick={() => handlePosterClick(item)}
                            >

                                {/* POSTER */}
                                <img
                                    src={item.poster}
                                    alt={item.title}
                                    className="movies-page-poster"
                                    loading="lazy"
                                    onError={(e) => {
                                        e.target.src =
                                            "https://via.placeholder.com/300x450?text=No+Poster";
                                    }}
                                />

                                {/* TYPE BADGE */}
                                <div className={`genre-sticker ${item.type}`}>
                                    {item.type}
                                </div>

                                {/* WATCH OVERLAY */}
                                <div className="movies-page-watch-overlay">
                                    <span className="movies-page-watch-button">
                                        WATCH
                                    </span>
                                </div>

                                {/* TITLE */}
                                <div className="movies-page-meta-overlay">
                                    <h3 className="movies-page-title">
                                        {item.title}
                                    </h3>
                                </div>

                            </div>
                        </div>
                    ))}

                </div>
            )}
        </div>
    );
}

export default Shop;