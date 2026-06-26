import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaThumbsUp, FaBookmark, FaShare } from "react-icons/fa";
import "./VideoHubScreen.css";
import VideoHubScreenSkeleton from "./VideoScreenSkeleton";


const API = import.meta.env.VITE_API_URL;

// VideoCard
const VideoCard = ({ thumbnail, title, channel, videoId, onClick }) => (
    <div className="video-card" onClick={() => onClick(videoId)}>
        <div className="thumbnail-wrapper">
            <img src={thumbnail} alt={title} className="thumbnail" />
        </div>

        <div className="video-info">
            <h3 className="title">{title}</h3>
            <p className="meta">{channel}</p>
        </div>
    </div>
);


export default function VideoHub() {

    const [selectedVideo, setSelectedVideo] = useState(null);


    const [data, setData] = useState({
        football: [],
        comedy: [],
        news: []
    });

    const [category, setCategory] = useState("football");
    const [loading, setLoading] = useState(false);

    // 🔁 fetch ONCE from backend
    useEffect(() => {
        fetchVideos();
    }, []);

    const fetchVideos = async () => {
        try {
            setLoading(true);

            const res = await axios.get(
                `${API}/api/trending/external`
            );

            setData(res.data);
        } catch (err) {
            console.error("Fetch error:", err);
        } finally {
            setLoading(false);
        }
    };

    // ✅ category switch logic
    const videos =
        category === "all"
            ? [...data.football, ...data.comedy, ...data.news]
            : data[category] || [];

    const handleVideoClick = (videoId) => {
        setSelectedVideo(videoId);
    };

    //VIDEO HUB CATEGORY EAKING TO THE BOXES IN APP.JSX
    useEffect(() => {
        const handler = (e) => {
            setCategory(e.detail);
        };

        window.addEventListener("setVideoCategory", handler);

        return () => window.removeEventListener("setVideoCategory", handler);
    }, []);

    return (
        <div className="video-hub">



            {/* Categories */}
            <nav className="categories">
                <button
                    className={category === "football" ? "active" : ""}
                    onClick={() => setCategory("football")}
                >
                    SPORTS
                </button>

                <button
                    className={category === "comedy" ? "active" : ""}
                    onClick={() => setCategory("comedy")}
                >
                    COMEDY
                </button>

                <button
                    className={category === "news" ? "active" : ""}
                    onClick={() => setCategory("news")}
                >
                    NEWS
                </button>

            </nav>

            {/* Content */}
            <main className="content">

                {/* 🎬 VIDEO PLAYER (PUT HERE) */}
                {selectedVideo && (
                    <div className="video-player">

                        {/* ❌ CLOSE BUTTON */}
                        <button
                            className="close-btn"
                            onClick={() => setSelectedVideo(null)}
                        >
                            ✕
                        </button>

                        {/* 🎬 VIDEO PLAYER */}
                        <iframe
                            width="100%"
                            height="400"
                            src={`https://www.youtube.com/embed/${selectedVideo}`}
                            title="video player"
                            frameBorder="0"
                            allow="autoplay; encrypted-media"
                            allowFullScreen
                        />
                    </div>
                )}

                {/* 📺 VIDEO LIST */}
                {loading ? (
                    <VideoHubScreenSkeleton />
                ) : videos.length === 0 ? (
                    <p>No videos found</p>
                ) : (
                    videos.map((video) => (
                        <VideoCard
                            key={video.videoId}
                            videoId={video.videoId}
                            title={video.title}
                            channel={video.channel}
                            thumbnail={video.thumbnail}
                            onClick={handleVideoClick}
                            category={category.toUpperCase()}
                        />
                    ))
                )}
            </main>


        </div>
    );
}