
import "./TrailerPlayer.css";


export default function TrailerPlayer({ trailerUrl, onClose }) {
    if (!trailerUrl) return null;

    return (
        <div className="trailer-overlay">
            <div className="trailer-modal">
                <button className="trailer-close" onClick={onClose}>
                    ✕
                </button>

                <iframe
                    src={trailerUrl}
                    title="Trailer"
                    frameBorder="0"
                    allow="autoplay; encrypted-media"
                    allowFullScreen
                />
            </div>
        </div>
    );
}
