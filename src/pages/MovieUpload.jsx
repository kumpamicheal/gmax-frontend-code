import { useState, useRef } from "react";
import "./MovieUpload.css";

const UPLOAD_AUTH_API = "http://localhost:5000/api/movies/upload-url";
const SAVE_METADATA_API = "http://localhost:5000/api/movie-metadata";

export default function MovieUpload() {
    const [movieName, setMovieName] = useState("");
    const [description, setDescription] = useState("");
    const [poster, setPoster] = useState(null);
    const [video, setVideo] = useState(null);
    const [releaseYear, setReleaseYear] = useState("");
    const [duration, setDuration] = useState("");
    const [vj, setVj] = useState([]); // array of VJs
    const [vjInput, setVjInput] = useState("");

    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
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
            movieName,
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

                    const elapsedSec = (Date.now() - startTimeRef.current) / 1000;
                    setElapsedTime(formatTime(elapsedSec));

                    if (e.loaded > 0) {
                        const speed = e.loaded / elapsedSec;
                        const remainingSec = (e.total - e.loaded) / speed;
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

    const addVj = () => {
        if (vjInput.trim() && !vj.includes(vjInput.trim())) {
            setVj([...vj, vjInput.trim()]);
            setVjInput("");
        }
    };

    const uploadMovie = async () => {
        if (!movieName || !poster || !video) return alert("❌ Movie name, poster and video are required");

        setLoading(true);

        try {
            const posterUrl = await uploadFileToR2(poster, "poster");
            const videoUrl = await uploadFileToR2(video, "video");

            await fetch(SAVE_METADATA_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    movieName,
                    description,
                    posterUrl,
                    videoUrl,
                    releaseYear,
                    duration,
                    vj,
                }),
            });

            alert("✅ Movie upload successful");

            // reset form
            setMovieName("");
            setDescription("");
            setPoster(null);
            setVideo(null);
            setReleaseYear("");
            setDuration("");
            setVj([]);
            setVjInput("");
            setProgress(0);
            setElapsedTime("0:00");
            setRemainingTime("0:00");
            setFileSize("");
        } catch (err) {
            console.error(err);
            alert("❌ Upload failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="movies-page">
            <h1>Upload Movie</h1>

            <div className="upload-section">
                <p>Movie Name</p>
                <input type="text" value={movieName} onChange={(e) => setMovieName(e.target.value)} />
            </div>

            <div className="upload-section">
                <p>Description</p>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} />
            </div>

            <div className="upload-section">
                <p>Release Year</p>
                <input type="text" value={releaseYear} onChange={(e) => setReleaseYear(e.target.value)} />
            </div>

            <div className="upload-section">
                <p>Duration (e.g., 1h 45m)</p>
                <input type="text" value={duration} onChange={(e) => setDuration(e.target.value)} />
            </div>

            <div className="upload-section">
                <p>VJ(s)</p>
                <div style={{ display: "flex", gap: "8px" }}>
                    <input
                        type="text"
                        value={vjInput}
                        onChange={(e) => setVjInput(e.target.value)}
                        placeholder="Add VJ"
                    />
                    <button type="button" onClick={addVj}>Add</button>
                </div>
                {vj.length > 0 && <p>Current VJs: {vj.join(", ")}</p>}
            </div>

            <div className="upload-section">
                <p>Poster</p>
                <input type="file" accept="image/*" onChange={(e) => setPoster(e.target.files[0])} />
                {poster && <img src={URL.createObjectURL(poster)} alt="Poster Preview" className="poster-preview" />}
            </div>

            <div className="upload-section">
                <p>Movie Video</p>
                <input type="file" accept="video/*" onChange={(e) => setVideo(e.target.files[0])} />
            </div>

            {loading && (
                <div className="progress-wrapper">
                    <div className="progress-bar" style={{ width: `${progress}%` }} />
                    <p className="video-info">
                        {progress}%<br />
                        Size: {fileSize}<br />
                        Elapsed: {elapsedTime} | Remaining: {remainingTime}
                    </p>
                </div>
            )}

            <button className="upload-btn" disabled={loading} onClick={uploadMovie}>
                {loading ? "Uploading..." : "Upload Movie"}
            </button>
        </div>
    );
}
