import React, { useState, useRef, useEffect } from 'react';
import './PlayerPage.css';
import { ScreenOrientation } from '@capacitor/screen-orientation';

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import{faTv, faFilm}from "@fortawesome/free-solid-svg-icons";
import { useMemo } from "react";
import {
    MdPlayArrow,
    MdPause,
    MdReplay10,
    MdForward10,
    MdDownload,
    MdChevronLeft,
    MdFullscreen
} from "react-icons/md";
import {Browser} from "@capacitor/browser";

const API_BASE = import.meta.env.VITE_API_URL;

function MovieScreen({
                         videoUrl,
                         currentMovie,
                         onClose,
                         allMovies = [],
                         currentMovieId = null,
                         onSelectMovie,
                         onDownload,
                        // showNativeAd
                     }){
    const videoRef = useRef(null);

    const [isPlaying, setIsPlaying] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [showControls, setShowControls] = useState(true);
    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isSeeking, setIsSeeking] = useState(false);
    const [currentVideoUrl, setCurrentVideoUrl] = useState(videoUrl);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showDownloadModal, setShowDownloadModal] = useState(false);


    // PLAY / PAUSE
    const togglePlay = async () => {
        if (!videoRef.current) return;

        if (videoRef.current.paused) {
            await videoRef.current.play();
            setIsPlaying(true);
        } else {
            videoRef.current.pause();
            setIsPlaying(false);
        }

        showControlsTemporarily(); // ✅ ADD THIS
    };

    // SKIP FUNCTION
    const skip = (seconds) => {
        if (!videoRef.current) return;

        videoRef.current.currentTime = Math.max(
            0,
            Math.min(videoRef.current.duration, videoRef.current.currentTime + seconds)
        );

        showControlsTemporarily(); // ✅ ADD THIS
    };
    // FULLSCREEN
    const toggleFullscreen = async () => {
        try {
            if (!isFullscreen) {
                // rotate to landscape only
                await ScreenOrientation.lock({ orientation: 'landscape' });
                setIsFullscreen(true);
            } else {
                // back to portrait
                await ScreenOrientation.lock({ orientation: 'portrait' });
                setIsFullscreen(false);
            }
        } catch (err) {
            console.log("Orientation error:", err);
        }
    };


    const formatTime = (time) => {
        if (!time) return "00:00";

        const mins = Math.floor(time / 60);
        const secs = Math.floor(time % 60);

        return `${mins.toString().padStart(2, '0')}:${secs
            .toString()
            .padStart(2, '0')}`;
    };

    const handleSeek = (clientX, rect) => {
        const clickX = clientX - rect.left;
        const width = rect.width;

        const newTime = (clickX / width) * duration;

        videoRef.current.currentTime = newTime;
    };

    const hideTimeout = useRef(null);

    const showControlsTemporarily = () => {
        setShowControls(true);

        if (hideTimeout.current) {
            clearTimeout(hideTimeout.current);
        }

        hideTimeout.current = setTimeout(() => {
            setShowControls(false);
        }, 3000); // 3 seconds like YouTube
    };

    const handleVideoTap = () => {
        if (showControls) {
            setShowControls(false); // hide instantly
        } else {
            showControlsTemporarily(); // show + auto hide
        }
    };

    // ======================
    // PLAY VIDEO
    // ======================
    useEffect(() => {
        setCurrentVideoUrl(videoUrl);
        setIsVideoReady(false);
        setIsLoading(true);
       // setUiUnlocked(false); // ✅ IMPORTANT
        setCurrentTime(0);

        if (videoRef.current) {
            const p = videoRef.current.play();
            if (p) p.catch(() => {});
        }
    }, [videoUrl]);


    useEffect(() => {
        if (!videoRef.current || !videoUrl) return;

        const playVideo = async () => {
            try {
                videoRef.current.load();
                await videoRef.current.play();
                setIsPlaying(true);
            } catch (err) {
                console.log(err);
            }
        };

        playVideo();
    }, [videoUrl]);

    const handleSelectMovie = async (movie) => {
        videoRef.current?.pause();

        setIsLoading(true); // 🔥 SHOW LOADER IMMEDIATELY

        // if no videoUrl → fetch it here
        if (!movie.videoUrl) {
            try {
                const res = await fetch(
                    `${API_BASE}/api/movies/video/${encodeURIComponent(movie.movieName)}`
                );

                const data = await res.json();

                movie = {
                    ...movie,
                    videoUrl: encodeURI(data.videoUrl)
                };
            } catch (err) {
                console.error("Failed to fetch video", err);
                setIsLoading(false);
                return;
            }
        }

        onSelectMovie(movie);
    };

    //MORE LIKE THIS

    const moreLikeThis = useMemo(() => {
        return [...allMovies]
            .filter(m => m.id !== currentMovieId)
            .sort(() => 0.5 - Math.random()) // 🔥 shuffle
            .slice(0, 15); // limit like Netflix
    }, [allMovies, currentMovieId]);

    const handleDownload = async () => {
        try {
            const url = currentVideoUrl || videoUrl;

            if (!url) return;

            console.log("Downloading:", url);

            videoRef.current?.pause();

            await Browser.open({
                url
            });

        } catch (err) {
            console.error("Download failed:", err);
        }
    };


    //WHEN LOGIC FOR EXIST ARROW BUTTON
    const handleExit = async (e) => {
        e.stopPropagation();

        try {

            // ✅ FIRST PRESS IN LANDSCAPE
            if (isFullscreen) {

                // rotate back only
                await ScreenOrientation.lock({
                    orientation: 'portrait'
                });

                setIsFullscreen(false);

                // ❌ DO NOT CLOSE PLAYER HERE
                return;
            }

            // ✅ SECOND PRESS (already portrait)
            onClose();

        } catch (err) {
            console.log("Exit error:", err);
            onClose();
        }
    };


    return (
        <div className="movie-screen">

            {/* VIDEO SECTION */}
            <div
                className={`player-section ${isFullscreen ? 'fullscreen' : ''}`}
                onClick={handleVideoTap}
            >
                {/* EXIT BUTTON i have placedit here to avoid it form disappearing when button disappear*/}
                <div className="exit-btn" onClick={handleExit}>
                    <MdChevronLeft size={28} />
                </div>

                <video
                    key={currentVideoUrl} // 🔥 VERY IMPORTANT
                    ref={videoRef}
                    className="video-player"
                    src={currentVideoUrl}
                    controls={false}
                    playsInline

                    onWaiting={() => setIsLoading(true)}
                    onCanPlay={() => setIsLoading(false)}
                    onPlaying={() => setIsLoading(false)}

                    onPlay={() => {
                        setIsPlaying(true);
                        showControlsTemporarily();
                    }}
                    onPause={() => {
                        setIsPlaying(false);
                        setShowControls(true);
                    }}
                    onTimeUpdate={() => {
                        const vid = videoRef.current;
                        setCurrentTime(vid.currentTime);
                        setDuration(vid.duration || 0);

                        setProgress(
                            vid.duration ? (vid.currentTime / vid.duration) * 100 : 0
                        );
                    }}
                />

                {isLoading && (
                    <div className="video-loader">
                        <div className="spinner"></div>
                    </div>
                )}


                {/* CONTROLS */}
                {showControls && (
                    <div
                        className="controls-overlay"
                        onClick={(e) => e.stopPropagation()} // 🔥 VERY IMPORTANT
                    >

                    <button className="seek-btn" onClick={() => skip(-10)}>
                        <MdReplay10 size={26} />
                    </button>

                    <div className="play-btn-main" onClick={togglePlay}>
                        {isPlaying ? <MdPause size={42} /> : <MdPlayArrow size={42} />}
                    </div>

                    <button className="seek-btn" onClick={() => skip(10)}>
                        <MdForward10 size={26} />
                    </button>

                </div>
                )}
                {/* CONTROLS WRAPPER */}
                {showControls && (
                    <div className="controls-wrapper">

                        {/* PROGRESS BAR */}
                        <div
                            className="progress-bar-container"
                            onClick={(e) => {
                                e.stopPropagation();
                                const rect = e.currentTarget.getBoundingClientRect();
                                handleSeek(e.clientX, rect);
                            }}
                        >
                            <div
                                className="progress-fill"
                                style={{ width: `${progress}%` }}
                            />

                            <span className="time-stamp">
                {formatTime(currentTime)} / {formatTime(duration)}
            </span>
                        </div>

                        {/* FULLSCREEN BUTTON */}
                        <div
                            className="fullscreen-icon"
                            onClick={(e) => {
                                e.stopPropagation();
                                toggleFullscreen();
                            }}
                        >
                            <MdFullscreen size={22} />
                        </div>

                    </div>
                )}

            </div>

            {/* YOUTUBE STYLE FLOATING AD
            {showNativeAd && !isFullscreen && (
                <div className="player-native-ad">
                    <NativeAd />
                </div>
            )}
            */}

            {/* INFO */}
            <div className="info-section">
                <div className="title-section">
                    <h2 className="movie-title">
                        {currentMovie?.title || currentMovie?.movieName || "Untitled"}
                    </h2>

                    <div className="metadata">
                        <span className="imdb-tag">G-MAX 7.0</span>
                        <span className="badge movie-badge">
    <FontAwesomeIcon icon={faFilm} /> movies
</span>
                        <span className="quality">HD</span>
                    </div>
                </div>

                <div className="action-buttons">
                    <div className="action" onClick={() => setShowDownloadModal(true)}>
                        <MdDownload size={20} /> Download
                    </div>
                    <div className="action play-action" onClick={togglePlay}>
                        {isPlaying ? (
                            <>
                                <MdPause size={18} /> Pause
                            </>
                        ) : (
                            <>
                                <MdPlayArrow size={18} /> Play
                            </>
                        )}
                    </div>
                    <div className="action">🔗 Share</div>
                </div>



                <div className="section-header">
                    <h4>More Like This</h4>
                </div>

                {/* MORE */}
                <div className="recommendations">
                    {moreLikeThis.map((movie, index) => (
                        <div
                            key={movie.id || index}
                            className="rec-card"
                            onClick={() => handleSelectMovie(movie)}
                        >
                            <img
                                src={movie.poster || movie.posterUrl || movie.img || "/placeholder.jpg"}
                                alt={movie.title}
                            />
                            <p>{movie.title}</p>
                        </div>
                    ))}
                </div>

            </div>

            {showDownloadModal && (
                <div className="download-modal-backdrop">
                    <div className="download-modal">

                        <h3>Download Movie</h3>

                        <p>
                            •Please wait while we prepare an ad.<br />
                            •Your download will start automatically after the ad finishes.<br /><br />

                            •Ads may take a few seconds to load depending on your network.<br />
                            •Once the ad starts playing, please wait until it completes — the download will open automatically.
                        </p>

                        <div className="download-modal-actions">

                            <button
                                className="modal-btn cancel"
                                onClick={() => setShowDownloadModal(false)}
                            >
                                Cancel
                            </button>

                            <button
                                className="modal-btn confirm"
                                onClick={async () => {
                                    await onDownload(currentVideoUrl || videoUrl);
                                    setShowDownloadModal(false);
                                }}
                            >
                                Continue
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}
export default MovieScreen;