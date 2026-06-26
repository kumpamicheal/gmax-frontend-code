import { useRef, useState, useEffect } from "react";
import "./fullscreen.css";


import { Capacitor } from "@capacitor/core";
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from "@capacitor/app";
import { MdReplay10, MdForward10, MdFullscreen, MdFullscreenExit } from "react-icons/md";


import GMaxPromo from "../components/GMaxPromo";



export default function FullScreenPlayer({
                                             episodes,
                                             currentEpisode,
                                             currentEpisodeNumber,
                                             currentEpisodeData,
                                             relatedSeries,
                                             onEpisodeChange,
                                             onSeriesChange,
                                             onClose,
                                             series,
                                             onDownload,
                                         }) {
    const videoRef = useRef(null);

    const otherSeries = (relatedSeries || []).slice(0, 8);

    const [isVideoReady, setIsVideoReady] = useState(false);
    const [uiUnlocked, setUiUnlocked] = useState(false);

    const [showDownloadModal, setShowDownloadModal] = useState(false);

    // ✅ ADD THIS
    const EPISODES_PER_PAGE = 20;
    const [episodePage, setEpisodePage] = useState(0);

    const [isPlaying, setIsPlaying] = useState(true);
    const [volume, setVolume] = useState(1);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);

    const [isFullscreen, setIsFullscreen] = useState(false);

    const [showControls, setShowControls] = useState(true);
    const controlsTimer = useRef(null);

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const sub = CapacitorApp.addListener("backButton", () => {
            if (isFullscreen) {
                document.exitFullscreen();
                if (screen.orientation?.unlock) screen.orientation.unlock();
                setIsFullscreen(false); // ✅ exit fullscreen first, video stays
                return;
            }

            onClose(); // only go back to previous page if not fullscreen
        });

        return () => sub.remove();
    }, [isFullscreen, onClose]);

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

    // ======================
    // DOWNLOAD VIDEO VIA SYSTEM BROWSER
    // ======================
    //const handleDownload = async () => {
     //   try {
     //       videoRef.current?.pause();
      //      setShowDownloadModal(false);

            // Directly open system browser download
       //     await Browser.open({ url: currentEpisode });
      //  } catch (err) {
        //    console.error("Download failed", err);
       //     alert("Download failed");
      //  }
   // };


    // ======================
    // EXPAND BUTTON
    // ======================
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

            // Lock orientation to landscape if native
            if (Capacitor.isNativePlatform() && window.screen?.orientation?.lock) {
                screen.orientation.lock('landscape').catch(() => {});
            }
        } catch (err) {
            console.warn(err);
        }
    };

    const handleSeriesChange = (series) => {
        onSeriesChange(series); // Directly change series, no ads
    };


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

    //meta data to dispaly on the screen
    const episodeTitle =
        currentEpisodeData?.title ||
        series?.title ||
        `Episode ${currentEpisodeNumber}` ||
        currentEpisode?.split("/").pop()?.split("?")[0]?.replace(/\.[^/.]+$/, "") ||
        "Untitled Episode";

    const episodeDescription =
        currentEpisodeData?.description ||
        series?.description ||
        "No description available.";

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

    return (
        <div className="fullscreen-overlay">
            <div className="player-container">

                {!uiUnlocked && (
                    <div className="gate-overlay">
                        <div className="spinner"></div>
                    </div>
                )}

                {uiUnlocked && showControls && (
                    <div className="player-buttons">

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
                        key={`${currentEpisode}-${currentEpisodeNumber}`}  // combine URL + episode number
                        ref={videoRef}
                        src={currentEpisode}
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
                        className="fullscreen-video"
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

                        <div className="controls-row">

                            {/* SKIP BACKWARD */}
                            <button className="skip-btn" onClick={() => skipBackward(10)}>
                                <MdReplay10 size={28} />
                            </button>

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

                        <div className="time-row">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(duration)}</span>
                        </div>

                    </div>
                        )}

                </div>

                {/* EPISODES */}
                {/* EPISODES WITH PAGINATION */}
                {/* ======================
     EPISODES WITH PAGINATION
====================== */}
                {uiUnlocked && (
                    <div className="fullscreen-episodes">

                        {/* PREV PAGE */}
                        {episodePage > 0 && (
                            <div className="episode-nav-top">
                                <button
                                    className="episode-nav-btn"
                                    onClick={() => setEpisodePage(prev => prev - 1)}
                                >
                                    ⬅ Prev
                                </button>
                            </div>
                        )}

                        {/* EPISODE BUTTONS */}
                        <div className="episode-buttons-grid">
                            {(() => {
                                const API_BASE = import.meta.env.VITE_API_URL; // ✅ Ensure this is defined
                                const totalEpisodes = episodes?.length || 1;

                                const startIndex = episodePage * EPISODES_PER_PAGE;
                                const endIndex = startIndex + EPISODES_PER_PAGE;

                                const visibleEpisodes = Array.from(
                                    { length: totalEpisodes },
                                    (_, i) => i + 1
                                ).slice(startIndex, endIndex);

                                return visibleEpisodes.map((epNumber) => (
                                    <button
                                        key={epNumber}
                                        className={`fullscreen-episode-btn ${currentEpisodeNumber === epNumber ? "active" : ""}`}
                                        onClick={async () => {
                                            try {
                                                const res = await fetch(`${API_BASE}/api/series/${series.season}/episode/${epNumber}`);
                                                const result = await res.json();

                                                if (result?.episode) {
                                                    const url = encodeURI(result.episode);

                                                    // ✅ Pass the actual video URL to the parent
                                                    onEpisodeChange(url, epNumber);
                                                } else {
                                                    console.error("Episode URL not found for episode", epNumber, result);
                                                }
                                            } catch (err) {
                                                console.error("Failed to fetch episode:", err);
                                            }
                                        }}
                                    >
                                        {epNumber}
                                    </button>
                                ));
                            })()}
                        </div>

                        {/* NEXT PAGE */}
                        {(episodePage + 1) * EPISODES_PER_PAGE < (episodes?.length || 0) && (
                            <div className="episode-nav-bottom">
                                <button
                                    className="episode-nav-btn"
                                    onClick={() => setEpisodePage(prev => prev + 1)}
                                >
                                    Next ➡
                                </button>
                            </div>
                        )}

                    </div>
                )}


                {showDownloadModal && (
                    <div className="download-modal-backdrop">
                        <div className="download-modal">
                            <h3>Download Episode</h3>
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
                                    onClick={() => onDownload(currentEpisode)}
                                >
                                    Continue
                                </button>

                            </div>
                        </div>
                    </div>
                )}
                {/*meta dat for div*/}
                {uiUnlocked && (
                    <div className="episode-meta-overlay">
                        <h2>{episodeTitle}</h2>
                        <p>{episodeDescription}</p>
                    </div>
                )}

                <div className="gmax-wrapper">
                    <GMaxPromo
                        series={series}
                        onPlayToggle={togglePlayPause}
                        isPlaying={isPlaying}
                        onDownload={() => setShowDownloadModal(true)}
                    />
                </div>



                {/* RELATED SERIES */}
                {uiUnlocked && otherSeries.length > 0 && (
                    <div className="fullscreen-related">
                        <h4>Others to Watch</h4>
                        <div className="related-grid vertical-grid">
                            {otherSeries.map((series, index) => (
                                <div
                                    key={index}
                                    className="related-card"
                                    onClick={() => handleSeriesChange(series)}

                                >
                                    <img src={series.poster} alt={series.title} />
                                    <p>{series.title}</p>

                                </div>
                            ))}
                        </div>

                    </div>
                )}

                {/* Floating Banner Ad
                <WebBannerAd
                    adClient="ca-pub-6197061317579281"
                    adSlot="6300978111" // test ad unit for dev
                    className="floating-banner"
                />*/}



            </div>
        </div>
    );
}