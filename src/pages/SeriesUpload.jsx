import { useState, useRef } from "react";
import "./SeriesUpload.css";


const API_BASE = import.meta.env.VITE_API_URL;

const UPLOAD_AUTH_API = `${API_BASE}/api/series/upload-url`;
const SAVE_METADATA_API = `${API_BASE}/api/series-metadata/save`;


export default function SeriesUpload() {
    const [seriesName, setSeriesName] = useState("");
    const [description, setDescription] = useState(""); // ✅ NEW
    const [genre, setGenre] = useState(""); // ✅ NEW: Genre
    const [poster, setPoster] = useState(null);
    const [episodes, setEpisodes] = useState([]);
    const [alreadyHavePoster, setAlreadyHavePoster] = useState(false);
    const [loading, setLoading] = useState(false);

    const [progress, setProgress] = useState(0);
    const [currentEpisode, setCurrentEpisode] = useState(0);

    const [elapsedTime, setElapsedTime] = useState("0:00");
    const [remainingTime, setRemainingTime] = useState("0:00");
    const [fileSize, setFileSize] = useState("");

    const startTimeRef = useRef(null);

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
    };

    const uploadFileToR2 = async (file, type) => {
        const query = new URLSearchParams({
            seriesName,
            fileName: file.name,
            type,
        });

        const res = await fetch(`${UPLOAD_AUTH_API}?${query}`);
        if (!res.ok) throw new Error("Failed to get upload URL");

        const { uploadUrl } = await res.json();

        setFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);

        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open("PUT", uploadUrl, true);

            xhr.upload.onprogress = (e) => {
                if (e.lengthComputable) {
                    const percent = Math.round((e.loaded / e.total) * 100);
                    setProgress(percent);

                    const elapsedSec =
                        (Date.now() - startTimeRef.current) / 1000;
                    setElapsedTime(formatTime(elapsedSec));

                    if (e.loaded > 0) {
                        const speed = e.loaded / elapsedSec;
                        const remainingSec =
                            (e.total - e.loaded) / speed;
                        setRemainingTime(formatTime(remainingSec));
                    }
                }
            };

            xhr.onload = () => {
                if (xhr.status === 200 || xhr.status === 201) {
                    resolve(uploadUrl.split("?")[0]);
                } else {
                    reject(xhr.responseText);
                }
            };

            xhr.onerror = () => reject("Upload failed");

            startTimeRef.current = Date.now();
            xhr.send(file);
        });
    };

    const uploadSeries = async () => {
        if (!seriesName.trim()) return alert("❌ Series name required");
        if (!alreadyHavePoster && !poster) return alert("❌ Poster required");
        if (episodes.length === 0) return alert("❌ Select at least one episode");

        setLoading(true);

        try {
            let posterUrl = null;
            const episodeUrls = [];

            if (!alreadyHavePoster && poster) {
                posterUrl = await uploadFileToR2(poster, "poster");
            }

            for (let i = 0; i < episodes.length; i++) {
                setCurrentEpisode(i + 1);
                setProgress(0);
                setElapsedTime("0:00");
                setRemainingTime("0:00");

                const url = await uploadFileToR2(episodes[i], "episode");
                episodeUrls.push(url);
            }

            await fetch(SAVE_METADATA_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    seriesName,
                    posterUrl,
                    episodes: episodeUrls,
                    description: alreadyHavePoster ? undefined : description,
                    genre: genre, // ✅ NEW: send genre to backend
                }),
            });

            alert("✅ Upload successful");

            setPoster(null);
            setEpisodes([]);
            setDescription("");
            setGenre(""); // ✅ Reset genre
            setProgress(0);
            setCurrentEpisode(0);
        } catch (err) {
            console.error(err);
            alert("❌ Upload failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="movies-page">
            <h1>Upload Series</h1>

            <div className="upload-section">
                <p>Series Name</p>
                <input
                    type="text"
                    placeholder="Use EXACT same name every time"
                    value={seriesName}
                    onChange={(e) => setSeriesName(e.target.value)}
                />
            </div>

            {/* ✅ DESCRIPTION */}
            {!alreadyHavePoster && (
                <div className="upload-section">
                    <p>Series Description (shown on poster)</p>
                    <textarea
                        placeholder="Short description for the poster"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        rows={4}
                    />
                </div>
            )}

            {/* ✅ GENRE — only when uploading poster */}
            {!alreadyHavePoster && (
                <div className="upload-section">
                    <p>Genre</p>
                    <input
                        type="text"
                        placeholder="e.g., Drama, Action, Comedy"
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                    />
                </div>
            )}

            <div className="upload-section">
                <label>
                    <input
                        type="checkbox"
                        checked={alreadyHavePoster}
                        onChange={(e) =>
                            setAlreadyHavePoster(e.target.checked)
                        }
                    />{" "}
                    Already have poster
                </label>
            </div>

            {!alreadyHavePoster && (
                <div className="upload-section">
                    <p>Series Poster</p>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                            setPoster(e.target.files[0])
                        }
                    />
                    {poster && (
                        <img
                            src={URL.createObjectURL(poster)}
                            alt="Poster Preview"
                            className="poster-preview"
                        />
                    )}
                </div>
            )}

            <div className="upload-section">
                <p>Episodes</p>
                <input
                    type="file"
                    accept="video/*"
                    multiple
                    onChange={(e) =>
                        setEpisodes([...e.target.files])
                    }
                />
            </div>

            {loading && (
                <div className="progress-wrapper">
                    <div
                        className="progress-bar"
                        style={{ width: `${progress}%` }}
                    />
                    <p className="video-info">
                        Episode {currentEpisode} — {progress}%<br />
                        Size: {fileSize}<br />
                        Elapsed: {elapsedTime} | Remaining:{" "}
                        {remainingTime}
                    </p>
                </div>
            )}

            <button
                className="upload-btn"
                disabled={loading}
                onClick={uploadSeries}
            >
                {loading ? "Uploading..." : "Upload Series"}
            </button>
        </div>
    );
}
