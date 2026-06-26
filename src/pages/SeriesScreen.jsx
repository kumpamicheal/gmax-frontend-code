import React, { useState, useRef, useEffect } from 'react';
import './PlayerPage.css';
import { ScreenOrientation } from '@capacitor/screen-orientation';

import { Browser } from '@capacitor/browser';
import { Capacitor } from '@capacitor/core';

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import{faTv}from "@fortawesome/free-solid-svg-icons";
import {
    MdPlayArrow,
    MdPause,
    MdReplay10,
    MdForward10,
    MdDownload,
    MdChevronLeft,
    MdFullscreen
} from "react-icons/md";

export default function SeriesScreen({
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
                                         showNativeAd,
                                         runWithAd
                                     }) {

    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    const [showControls, setShowControls] = useState(true);

    const [progress, setProgress] = useState(0);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [isSeeking, setIsSeeking] = useState(false);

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
        setShowControls(true);
        setTimeout(() => setShowControls(false), 3000);
    };

    useEffect(() => {
        if (!videoRef.current) return;

        setIsLoading(true); // 🔥 show spinner immediately

        videoRef.current.pause();
        videoRef.current.load();
        setIsPlaying(false);
    }, [currentEpisode]);

    const handleDownload = async () => {
        try {
            if (!currentEpisode) return;

            videoRef.current?.pause();

            // use parent reward flow
            await onDownload(currentEpisode);

            setShowDownloadModal(false);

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
                    ref={videoRef}
                    className="video-player"
                    src={currentEpisode}
                    onWaiting={() => setIsLoading(true)}   // buffering
                    onCanPlay={() => setIsLoading(false)}   // ready to play
                    onPlaying={() => setIsLoading(false)}
                    autoPlay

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
                        setProgress((vid.currentTime / vid.duration) * 100);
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

            {/* YOUTUBE STYLE FLOATING AD */}
            {showNativeAd && !isFullscreen && (
                <div className="player-native-ad">
                    <NativeAd />
                </div>
            )}

            {/* INFO */}
            <div className="info-section">
                <div className="title-section">
                    <h2 className="movie-title">
                        {currentEpisodeData?.title ||
                            series?.title ||
                            `Episode ${currentEpisodeNumber}` ||
                            "Untitled"}
                    </h2>

                    <div className="metadata">
                        <span className="imdb-tag">G-MAX 7.0</span>
                        <span className="badge series-badge">
    <FontAwesomeIcon icon={faTv} /> Series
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

                {/* EPISODES */}
                <div className="episode-scroll">
                    {Array.from({ length: episodes?.length || 0 }, (_, i) => {
                        const epNumber = i + 1;

                        return (
                            <button
                                key={epNumber}
                                className="ep-btn"
                                onClick={() => onEpisodeChange(null, epNumber)}
                            >
                                {epNumber}
                            </button>
                        );
                    })}
                </div>



                {/* MORE */}
                <div className="section-header">
                    <h4>More Like This</h4>
                </div>
                <div className="recommendations">
                    {relatedSeries?.slice(0, 15).map((item, index) => (
                        <div
                            key={index}
                            className="rec-card"
                            onClick={() => onSeriesChange(item)}
                        >
                            <img src={item.poster} alt={item.title} />
                            <p>{item.title}</p>
                        </div>
                    ))}
                </div>

            </div>

            {/* ✅ MOVE MODAL HERE (OUTSIDE everything) */}
            {showDownloadModal && (
                <div className="download-modal-backdrop">
                    <div className="download-modal">
                        <h3>Download Episode</h3>

                        <p>
                            •Please wait while we prepare an ad.<br />
                            •Your download will start automatically after the ad finishes.<br /><br />

                            •Ads may take a few seconds to load depending on your network.<br />
                            •Once the ad starts playing, please wait until it completes — the download will open automatically.
                    </p>
                        <div className="download-modal-actions">
                            <button onClick={() => setShowDownloadModal(false)}>
                                Cancel
                            </button>

                            <button onClick={handleDownload}>
                                Continue
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
        </div>

    );
}