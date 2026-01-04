import { useRef, useEffect } from "react";
import "./fullscreen.css";

export default function MovieFullScreenPlayer({ videoUrl, onClose }) {
    const videoRef = useRef(null);

    useEffect(() => {
        // Auto-play the video when the component mounts
        if (videoRef.current) {
            const playPromise = videoRef.current.play();
            if (playPromise !== undefined) {
                playPromise.catch((error) => {
                    console.warn("Autoplay prevented:", error);
                });
            }
        }
    }, [videoUrl]);

    return (
        <div className="fullscreen-overlay">
            <div className="player-container">
                {/* Close button */}
                <button className="close-btn" onClick={onClose}>
                    ✕
                </button>

                {/* Video wrapper */}
                <div className="fullscreen-video-wrapper">
                    <video
                        ref={videoRef}
                        src={videoUrl}
                        controls
                        autoPlay
                        preload="metadata" // only load metadata at first
                        style={{ width: "100%", height: "100%", borderRadius: "10px" }}
                    />
                </div>
            </div>
        </div>
    );
}