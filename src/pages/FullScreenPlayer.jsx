import { useRef, useEffect } from "react";
import "./fullscreen.css";

export default function FullScreenPlayer({
                                             episodes,
                                             currentEpisode,
                                             relatedSeries,
                                             onEpisodeChange,
                                             onSeriesChange,
                                             onClose,
                                         }) {
    const videoRef = useRef(null);

    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.load();
            const playPromise = videoRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch(() => {});
            }
        }
    }, [currentEpisode]);

    return (
        <div className="fullscreen-overlay">
            <div className="player-container">
                <button className="close-btn" onClick={onClose}>
                    ✕
                </button>

                {/* VIDEO WRAPPER */}
                <div className="fullscreen-video-wrapper">
                    <video
                        ref={videoRef}
                        src={currentEpisode}
                        controls
                        autoPlay
                        preload="metadata"
                        style={{ width: "100%", height: "100%" }}
                    />
                </div>

                {/* EPISODES */}
                <div className="fullscreen-episodes">
                    {episodes.map((ep, index) => (
                        <button
                            key={index}
                            className={`fullscreen-episode-btn ${
                                ep === currentEpisode ? "active" : ""
                            }`}
                            onClick={() => onEpisodeChange(ep)}
                        >
                            {index + 1}
                        </button>
                    ))}
                </div>

                {/* OTHERS TO WATCH */}
                {relatedSeries && relatedSeries.length > 0 && (
                    <div className="fullscreen-related">
                        <h3>Others to Watch</h3>

                        <div className="related-grid">
                            {relatedSeries.map((series, index) => (
                                <div
                                    key={index}
                                    className="related-card"
                                    onClick={() => onSeriesChange(series)}
                                >
                                    <img
                                        src={series.poster}
                                        alt={series.title}
                                    />
                                    <p>{series.title}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
