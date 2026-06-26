import { useEffect, useState } from "react";
import "./FilterPage.css";

function FilterPage({
                        API_BASE,
                        onPlayMovie,
                        onSeriesChange
                    }) {

    const [filters, setFilters] = useState([]);
    const [filteredContent, setFilteredContent] = useState([]);
    const [selectedFilter, setSelectedFilter] = useState("");
    const [loading, setLoading] = useState(false);

    // =========================
    // FETCH FILTER LIST
    // =========================
    useEffect(() => {
        const fetchFilters = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/filters`);
                const data = await res.json();
                setFilters(data.filters || []);
            } catch (err) {
                console.log("Filter fetch failed", err);
            }
        };

        fetchFilters();
    }, [API_BASE]);

    // =========================
    // HANDLE FILTER CLICK
    // =========================
    const handleFilterClick = async (filterName) => {

        try {
            setLoading(true);

            setFilteredContent([]);

            if (selectedFilter === filterName) {
                setSelectedFilter("");
                setLoading(false);
                return;
            }

            setSelectedFilter(filterName);

            const res = await fetch(
                `${API_BASE}/api/filters/content?filter=${filterName}`
            );

            const data = await res.json();

            const movies = (data.movies || []).map(item => ({
                ...item,
                type: "movie"
            }));

            const series = (data.series || []).map(item => ({
                ...item,
                type: "series"
            }));

            setFilteredContent([...movies, ...series]);

        } catch (err) {
            console.log("Filtering failed", err);
        } finally {
            setLoading(false);
        }
    };

    // =========================
    // IMAGE HANDLER
    // =========================
    const getImage = (item) => {
        if (item?.posterUrl && item.posterUrl.startsWith("http")) {
            return item.posterUrl;
        }
        return "https://via.placeholder.com/150x220?text=No+Poster";
    };

    // =========================
    // TITLE HANDLER
    // =========================
    const getTitle = (item) => {
        if (item.movieName) return item.movieName;
        if (item.seriesName) return item.seriesName;
        if (item.season) return item.season;
        if (item.title) return item.title;

        return (item.key || "Unknown")
            .split("/")
            .pop()
            .replace(/\.(mp4|mkv|jpg|jpeg|webp)$/i, "");
    };

    // =========================
    // POSTER CLICK
    // =========================
    const handlePosterClick = async (item) => {

        try {

            console.log("Clicked item:", item);

            // =====================
            // MOVIE
            // =====================
            if (item.type === "movie") {

                const res = await fetch(
                    `${API_BASE}/api/movies/video/${encodeURIComponent(
                        item.movieName
                    )}`
                );

                const data = await res.json();

                onPlayMovie({
                    ...item,
                    videoUrl: data.videoUrl
                });

                return;
            }

            // =====================
            // SERIES
            // =====================
            if (item.type === "series") {

                const seriesName =
                    item.seriesName ||
                    item.season ||
                    item.title;

                const res = await fetch(
                    `${API_BASE}/api/series/${encodeURIComponent(seriesName)}/init`
                );

                const result = await res.json();

                const episodes = Array(
                    result.totalEpisodes || 1
                ).fill(null);

                episodes[0] = result.firstEpisode;

                const seriesObject = {
                    ...item,
                    season: seriesName,
                    episodes,
                    totalEpisodes: result.totalEpisodes,
                    currentEpisode: result.firstEpisode,
                    currentEpisodeIndex: 0
                };

                onSeriesChange(seriesObject);
            }

        } catch (err) {
            console.log("Poster click failed", err);
        }
    };

    return (
        <div className="filter-page">

            {/* FILTER BUTTONS */}
            <div className="filter-buttons">
                {filters.map((filter, index) => (
                    <button
                        key={index}
                        className={`filter-btn ${
                            selectedFilter === filter ? "active" : ""
                        }`}
                        onClick={() => handleFilterClick(filter)}
                    >
                        {filter}
                    </button>
                ))}
            </div>

            {/* LOADING */}
            {loading && (
                <p className="loading">Loading content...</p>
            )}

            {/* GRID */}
            <div className="content-grid">
                {filteredContent.map((item, index) => (
                    <div
                        className="card"
                        key={index}
                        onClick={() => handlePosterClick(item)}
                    >
                        <img
                            src={getImage(item)}
                            alt={getTitle(item)}
                            className="poster"
                        />

                        <p className="card-title">
                            {getTitle(item)}
                        </p>

                        <span className="type">
                            {item.type}
                        </span>
                    </div>
                ))}
            </div>

        </div>
    );
}

export default FilterPage;