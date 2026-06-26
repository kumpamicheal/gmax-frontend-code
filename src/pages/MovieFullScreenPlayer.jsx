import { useRef, useEffect, useState } from "react";
//import "./fullscreen.css";
import "./movie-player.css";
import { App } from '@capacitor/app';

//import { Filesystem, Directory } from "@capacitor/filesystem";



import { Capacitor } from "@capacitor/core";
import { Browser } from '@capacitor/browser';
import { useMemo } from "react";
import { MdReplay10, MdForward10, MdFullscreen, MdFullscreenExit } from "react-icons/md";
import GMaxPromo from "../components/GMaxPromo";
import ContinueWatching from "../components/ContinueWatching";

export default function MovieFullScreenPlayer({
                                                  videoUrl,
                                                  currentMovie,
                                                  onClose,
                                                  allMovies = [],
                                                  currentMovieId = null,
                                                  onSelectMovie,
                                                  onDownload,
                                              }) {
    const videoRef = useRef(null);
    const [currentVideoUrl, setCurrentVideoUrl] = useState(videoUrl);
    const MONETAG_AD_LINK = "https://otieu.com/4/10525938"; // <-- your direct ad link


    // ======================
    // AD STATES
    // ======================
    const [adsShown, setAdsShown] = useState({ start: false, middle: false });
    const startAdTriggered = useRef(false);
    const midAdTriggered = useRef(false);

    // 🔴 AD OVERLAY STATES
    const [adPlaying, setAdPlaying] = useState(false);
    const [adSecondsLeft, setAdSecondsLeft] = useState(5);

    const [showDownloadModal, setShowDownloadModal] = useState(false);
    const [isProcessingDownload, setIsProcessingDownload] = useState(false);

    const [isFullscreen, setIsFullscreen] = useState(false);

    const [isVideoReady, setIsVideoReady] = useState(false);
    const [uiUnlocked, setUiUnlocked] = useState(false);

    const [isPlaying, setIsPlaying] = useState(true);
    const [volume, setVolume] = useState(1);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const [showControls, setShowControls] = useState(true);
    const controlsTimer = useRef(null);


    // ======================
    // PLAY VIDEO
    // ======================
    useEffect(() => {
        setCurrentVideoUrl(videoUrl);
        setIsVideoReady(false);
        setUiUnlocked(false); // ✅ IMPORTANT
        setCurrentTime(0);
        setAdsShown({ start: false, middle: false });
        startAdTriggered.current = false;
        midAdTriggered.current = false;

        if (videoRef.current) {
            const p = videoRef.current.play();
            if (p) p.catch(() => {});
        }
    }, [videoUrl]);



    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const listener = App.addListener('appStateChange', ({ isActive }) => {
            if (isActive) {
                resumeVideo();
            }
        });

        return () => {
            listener.remove();
        };
    }, []);

    //EXPAND BUTTON CONDITION
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(!!document.fullscreenElement);
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener("fullscreenchange", handleFullscreenChange);
        };
    }, []);

// ✅ Back button handler
    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const sub = App.addListener("backButton", () => {
            if (isFullscreen) {
                // exit fullscreen first
                document.exitFullscreen();
                screen.orientation?.unlock?.();
                setIsFullscreen(false);
                return;
            }

            // if not fullscreen, close player
            onClose();
        });

        return () => sub.remove();
    }, [isFullscreen, onClose]);

// ✅ Expand / fullscreen toggle
    const handleExpand = async () => {
        if (!videoRef.current) return;

        try {
            if (!isFullscreen) {
                await videoRef.current.parentElement.requestFullscreen();
                setIsFullscreen(true);
            } else {
                await document.exitFullscreen();
                setIsFullscreen(false);
            }

            if (Capacitor.isNativePlatform() && window.screen?.orientation?.lock) {
                screen.orientation.lock("landscape").catch(() => {});
            }
        } catch (err) {
            console.warn(err);
        }
    };

    //adds a useeffect that completely freeze background contnets when on fullscreen
// ======================
// LOCK BACKGROUND SCROLL
// ======================
    useEffect(() => {
        // Save current scroll position
        const scrollY = window.scrollY;

        // Lock body
        document.body.style.position = "fixed";
        document.body.style.top = `-${scrollY}px`;
        document.body.style.left = "0";
        document.body.style.right = "0";
        document.body.style.overflow = "hidden";

        return () => {
            // Restore body scroll when closing
            const storedScrollY = document.body.style.top;
            document.body.style.position = "";
            document.body.style.top = "";
            document.body.style.left = "";
            document.body.style.right = "";
            document.body.style.overflow = "";

            // Restore scroll position
            window.scrollTo(0, parseInt(storedScrollY || "0") * -1);
        };
    }, []);




    //Pause video automatically

    const pauseVideo = () => {
        if (videoRef.current && !videoRef.current.paused) {
            videoRef.current.pause();
        }
    };

    const resumeVideo = () => {
        if (videoRef.current) {
            const p = videoRef.current.play();
            if (p) p.catch(() => {});
        }
    };

    //helper hiding native buttons

    const isMobile = () =>
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    const handleSelectMovie = (movie) => {
        pauseVideo();
        onSelectMovie(movie);
    };


    // ======================
// OPEN SYSTEM DOWNLOAD
// ======================
    const openSystemDownload = async () => {
        try {
            await Browser.open({
                url: currentVideoUrl,
            });
        } catch (err) {
            console.error("Failed to open system download", err);
        }

    };



// ======================
// DOWNLOAD + AD FLOW (FIXED)
// ======================
    const startDownloadFlow = async () => {
        try {
            pauseVideo();
            setShowDownloadModal(false);

            if (onDownload) {
                await onDownload(currentVideoUrl); // 🔥 REWARDED AD LIVES IN App.jsx
            }
        } catch (err) {
            console.error("Download failed", err);
        }
    };

//SUBSCRIPTION HELPER
    const createSubscription = async (payload) => {
        try {
            const res = await fetch(`${API_BASE}/api/subscription/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Subscription failed");
            }

            return data.subscription;

        } catch (err) {
            console.error("Subscription error:", err);
            return null;
        }
    };




    // ======================
    // OTHER MOVIES
    // ======================

    const otherMovies = useMemo(() => {
        return [...allMovies]
            .filter((m) => m.id !== currentMovieId)
            .sort(() => 0.5 - Math.random())
            .slice(0, 8);
    }, [allMovies, currentMovieId]);

    //Add play / pause function
    const togglePlayPause = () => {
        if (!videoRef.current) return;

        if (videoRef.current.paused) {
            videoRef.current.play();
            setIsPlaying(true);
        } else {
            videoRef.current.pause();
            setIsPlaying(false);
        }
    };

    //Add volume control function
    const handleVolumeChange = (e) => {
        const newVolume = e.target.value;
        setVolume(newVolume);

        if (videoRef.current) {
            videoRef.current.volume = newVolume;
        }
    };

    const handleSeek = (e) => {
        const time = e.target.value;

        if(videoRef.current){
            videoRef.current.currentTime = time;
            setCurrentTime(time);
        }
    };

    const formatTime = (time) => {
        if (!time) return "00:00";

        const minutes = Math.floor(time / 60);
        const seconds = Math.floor(time % 60);

        return `${minutes}:${seconds.toString().padStart(2, "0")}`;
    };

    const showPlayerControls = () => {
        setShowControls(true);

        if (controlsTimer.current) clearTimeout(controlsTimer.current);

        controlsTimer.current = setTimeout(() => {
            setShowControls(false);
        }, 3000);
    };

    const skipForward = (seconds = 10) => {
        if (!videoRef.current) return;

        videoRef.current.currentTime = Math.min(
            videoRef.current.duration,
            videoRef.current.currentTime + seconds
        );
    };

    const skipBackward = (seconds = 10) => {
        if (!videoRef.current) return;

        videoRef.current.currentTime = Math.max(
            0,
            videoRef.current.currentTime - seconds
        );
    };

    const mockData = [
        {
            title: "Avengers Endgame",
            poster: "/images/movie1.jpg",
            progress: 60
        },
        {
            title: "Fast X",
            poster: "/images/movie2.jpg",
            progress: 30
        },
        {
            title: "John Wick 4",
            poster: "/images/movie3.jpg",
            progress: 80
        }
    ];

    // ======================
    // FULL RENDER
    // ======================
    return (
        <div className="fullscreen-overlay">
            <div className="player-container">

                {!uiUnlocked && (
                    <div className="gate-overlay">
                        <div className="spinner"></div>
                    </div>
                )}


                {/* BUTTONS */}
                {uiUnlocked && showControls && (
                    <div className="player-buttons">


                        <button className="expand-btn" onClick={handleExpand}>
                            {isFullscreen ? (
                                <MdFullscreenExit size={26} />
                            ) : (
                                <MdFullscreen size={26} />
                            )}
                        </button>
                        {/*
                        <button
                            className="download-btn"
                            onClick={() => setShowDownloadModal(true)}
                        >
                            ⬇️ Download
                        </button>
                        */}


                    </div>
                )}


                {/* Close button */}
                {uiUnlocked && showControls && (
                    <button
                        className="close-btn"
                        onClick={() => {
                            if (document.fullscreenElement) {
                                document.exitFullscreen();
                                if (screen.orientation?.unlock) screen.orientation.unlock();
                            }
                            onClose();
                        }}
                    >
                        ✕
                    </button>
                )}

                {/* VIDEO WRAPPER */}
                <div
                    className="fullscreen-video-wrapper"
                    onClick={(e)=>{
                        if(e.target===e.currentTarget){
                            showPlayerControls();
                        }
                    }}
                    onTouchStart={showPlayerControls}
                >


                    <video
                        ref={videoRef}
                        src={currentVideoUrl}
                        autoPlay
                        preload="metadata"
                        playsInline
                        controls={false}  // Always false
                        disablePictureInPicture
                        onPlay={() => {
                            setIsPlaying(true);
                            showPlayerControls();
                        }}
                        onPause={() => setIsPlaying(false)}
                        onTimeUpdate={() => {
                            if(videoRef.current){
                                const time = videoRef.current.currentTime;
                                setCurrentTime(time);

                                const slider = document.querySelector(".progress-bar");
                                if(slider){
                                    slider.value = time;
                                }
                            }
                        }}

                        onLoadedMetadata={() => {
                            if(videoRef.current){
                                setDuration(videoRef.current.duration)
                            }
                        }}
                        onContextMenu={(e) => e.preventDefault()}
                        style={{
                            width: "100%",
                            height: "100%",
                            background: "black",
                            opacity: isVideoReady ? 1 : 0,
                            transition: "opacity 0.3s ease",
                        }}
                        onCanPlay={() => {
                            setIsVideoReady(true);
                            setTimeout(() => setUiUnlocked(true), 400);
                        }}
                    />


                    {uiUnlocked && showControls && (
                        <div className="video-controls">

                        {/* CONTROLS ROW */}
                        <div className="controls-row">

                            {/* SKIP BACKWARD */}
                            <button className="skip-btn" onClick={() => skipBackward(10)}>
                                <MdReplay10 size={28} />
                            </button>

                            {/* PLAY BUTTON */}
                            <button
                                className="play-pause-btn"
                                onClick={() => { togglePlayPause(); showPlayerControls(); }}
                            >
                                {isPlaying ? "❚❚" : "▶"}
                            </button>

                            {/* SKIP FORWARD */}
                            <button className="skip-btn" onClick={() => skipForward(10)}>
                                <MdForward10 size={28} />
                            </button>

                            {/* PROGRESS BAR */}
                            <input
                                type="range"
                                className="progress-bar"
                                min="0"
                                max={duration || 0}
                                defaultValue="0"
                                step="0.1"
                                onChange={(e)=>{
                                    handleSeek(e);
                                    showPlayerControls();
                                }}
                                ref={(el)=>{
                                    if(el && videoRef.current){
                                        el.value = videoRef.current.currentTime;
                                    }
                                }}
                            />


                            {/* MUTE BUTTON */}
                            <button
                                className="mute-btn"
                                onClick={() => {
                                    if (!videoRef.current) return;
                                    videoRef.current.muted = !videoRef.current.muted;
                                    setVolume(videoRef.current.muted ? 0 : videoRef.current.volume);
                                    showPlayerControls();
                                }}
                            >
                                {videoRef.current?.muted || volume === 0 ? (
                                    <svg viewBox="0 0 24 24">
                                        <path d="M16.5 12l4.5-4.5-1.5-1.5-3 3-3-3-1.5 1.5 4.5 4.5-4.5 4.5 1.5 1.5 3-3 3 3 1.5-1.5-4.5-4.5z"/>
                                    </svg>
                                ) : (
                                    <svg viewBox="0 0 24 24">
                                        <path d="M3 9v6h4l5 5V4L7 9H3z"/>
                                    </svg>
                                )}
                            </button>

                        </div>

                        {/* TIME ROW */}
                        <div className="time-row">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(duration)}</span>
                        </div>

                    </div>
                    )}

                    {/* 🔴 AD OVERLAY */}
                    {adPlaying && (
                        <div className="ad-overlay">
                            <p>Ad is playing... {adSecondsLeft}</p>
                        </div>
                    )}

                </div>

                {showDownloadModal && (
                    <div className="download-modal-backdrop">
                        <div className="download-modal">
                            <h4>Download Movie</h4>

                            <p>
                                • A short ad will be shown<br />
                                • Download opens in your browser<br />
                                • File saves to your device
                            </p>

                            <div className="download-modal-actions">
                                <button
                                    className="cancel-btn"
                                    onClick={() => setShowDownloadModal(false)}
                                >
                                    Cancel
                                </button>

                                <button
                                    className="continue-btn"
                                    onClick={startDownloadFlow}
                                >
                                    Continue
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                {/*SECTION FOR THE METADATA BOSS*/}
                {uiUnlocked && (
                    <div className="movie-meta">
                        <h2 className="movie-title">
                            {
                                currentMovie?.title ||
                                currentMovie?.seriesName ||
                                currentMovie?.fileName ||
                                currentVideoUrl?.split("/").pop()?.split("?")[0]?.replace(/\.[^/.]+$/, "") ||
                                "Untitled Movie"
                            }
                        </h2>

                        <p className="movie-description">
                            {currentMovie?.description || "No description available."}
                        </p>
                    </div>
                )}


                <div className="gmax-wrapper">

                    <GMaxPromo
                        onPlayToggle={togglePlayPause}
                        isPlaying={isPlaying}
                        onDownload={() => setShowDownloadModal(true)}
                    />
                </div>


                {/* Other Movies */}
                {uiUnlocked && otherMovies.length > 0 && (
                    <div className="other-movies-vertical">
                        <h3>Other Movies to Watch</h3>
                        <div className="other-movies-list">
                            {otherMovies.slice(0, 8).map((movie) => (
                                <div
                                    key={movie.id}
                                    className="other-movie-item"
                                    onClick={() => handleSelectMovie(movie)}
                                >
                                    <img
                                        src={movie.posterUrl || "/placeholder.jpg"}
                                        alt={movie.title}
                                        className="other-movie-poster"
                                    />
                                    <span className="other-movie-title">{movie.title}</span>

                                </div>
                            ))}
                        </div>

                    </div>
                )}

                <ContinueWatching items={mockData} />

            </div>
        </div>
    );
}