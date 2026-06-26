import { useState, useRef } from "react";
import "./MovieUpload.css";

const API_BASE = import.meta.env.VITE_API_URL;

const UPLOAD_AUTH_API = `${API_BASE}/api/movies/upload-url`;
const SAVE_METADATA_API = `${API_BASE}/api/movies-metadata`;

export default function MovieUpload() {
    const [movieName, setMovieName] = useState("");
    const [description, setDescription] = useState("");
    const [genre, setGenre] = useState("");
    const [poster, setPoster] = useState(null);
    const [video, setVideo] = useState(null);
    const [releaseYear, setReleaseYear] = useState("");
    const [duration, setDuration] = useState("");
    const [vj, setVj] = useState([]);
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

    // 🔹 Fetch already uploaded parts for resume
    const getUploadedParts = async (uploadId, key) => {
        const res = await fetch(`${API_BASE}/api/movies/uploaded-parts?uploadId=${uploadId}&key=${key}`);
        if (!res.ok) throw new Error("Failed to get uploaded parts");
        const { parts } = await res.json();
        return parts.map(p => p.PartNumber); // array of part numbers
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

            // ✅ ONLY CHANGE ADDED (DO NOT REMOVE)
            xhr.setRequestHeader("Content-Type", file.type);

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
        if (!movieName || !poster || !video)
            return alert("❌ Movie name, poster and video are required");

        setLoading(true);

        try {
            const posterUrl = await uploadFileToR2(poster, "poster");
            const videoUrl = await uploadVideoInChunks(video);


            await fetch(SAVE_METADATA_API, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    movieName,
                    description,
                    genre,
                    posterUrl,
                    videoUrl,
                    releaseYear,
                    duration,
                    vj,
                }),
            });

            alert("✅ Movie upload successful");

            setMovieName("");
            setDescription("");
            setGenre("");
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

    // ===============================
// 🔹 CHUNKED VIDEO UPLOAD (ADDED)
// ===============================
    const uploadVideoInChunks = async (file) => {
        const CHUNK_SIZE = 8 * 1024 * 1024; // 8MB
        const totalChunks = Math.ceil(file.size / CHUNK_SIZE);

        setFileSize(`${(file.size / (1024 * 1024)).toFixed(2)} MB`);
        startTimeRef.current = Date.now();

        // 1️⃣ Start multipart upload
// 🔹 Check for previous upload
        let uploadId = localStorage.getItem("uploadId");
        let key = localStorage.getItem("uploadKey");

        if (!uploadId || !key) {
            // start new multipart upload
            const startRes = await fetch(`${UPLOAD_AUTH_API}?movieName=${movieName}&fileName=${file.name}&type=video`);
            if (!startRes.ok) throw new Error("Failed to start upload");

            const startData = await startRes.json();
            uploadId = startData.uploadId;
            key = startData.key;

            localStorage.setItem("uploadId", uploadId);
            localStorage.setItem("uploadKey", key);
        }

        // 🔹 Check which parts are already uploaded
        let uploadedPartNumbers = [];
        try {
            uploadedPartNumbers = await getUploadedParts(uploadId, key);
        } catch (err) {
            console.warn("Could not fetch uploaded parts, starting fresh");
        }

        const uploadedParts = [];

        // 2️⃣ Upload chunks one by one
        for (let partNumber = 1; partNumber <= totalChunks; partNumber++) {
            if (uploadedPartNumbers.includes(partNumber)) {
                // ✅ Skip this part
                uploadedParts.push({ PartNumber: partNumber, ETag: null });
                continue;
            }

            const start = (partNumber - 1) * CHUNK_SIZE;
            const end = Math.min(start + CHUNK_SIZE, file.size);
            const chunk = file.slice(start, end);

            const partRes = await fetch(
                `${UPLOAD_AUTH_API}?movieName=${movieName}&fileName=${file.name}&type=video&uploadId=${uploadId}&partNumber=${partNumber}&key=${key}`
            );
            if (!partRes.ok) throw new Error("Failed to get chunk URL");

            const { uploadUrl } = await partRes.json();

            await new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                xhr.open("PUT", uploadUrl, true);
                xhr.setRequestHeader("Content-Type", file.type);

                xhr.upload.onprogress = (e) => {
                    if (e.lengthComputable) {
                        const uploaded = start + e.loaded;
                        const percent = Math.round((uploaded / file.size) * 100);
                        setProgress(percent);

                        const elapsedSec = (Date.now() - startTimeRef.current) / 1000;
                        setElapsedTime(formatTime(elapsedSec));
                        const speed = uploaded / elapsedSec;
                        const remainingSec = (file.size - uploaded) / speed;
                        setRemainingTime(formatTime(remainingSec));
                    }
                };

                xhr.onload = () => {
                    if (xhr.status === 200) {
                        uploadedParts.push({
                            ETag: xhr.getResponseHeader("ETag"),
                            PartNumber: partNumber,
                        });
                        resolve();
                    } else {
                        reject("Chunk upload failed");
                    }
                };

                xhr.onerror = () => reject("Chunk upload error");
                xhr.send(chunk);
            });
        }

        // 3️⃣ Complete multipart upload
        const completeRes = await fetch(`${API_BASE}/api/movies/complete-upload`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                key,
                uploadId,
                parts: uploadedParts.filter(p => p.ETag), // only include uploaded parts
            }),
        });


        if (completeRes.ok) {
            localStorage.removeItem("uploadId");
            localStorage.removeItem("uploadKey");
        } else {
            throw new Error("Failed to complete upload");
        }


        return `${API_BASE.replace(/\/$/, "")}/${key}`;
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
                <p>Genre</p>
                <input
                    type="text"
                    value={genre}
                    onChange={(e) => setGenre(e.target.value)}
                    placeholder="Action, Drama, Comedy..."
                />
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
                {poster && (
                    <img
                        src={URL.createObjectURL(poster)}
                        alt="Poster Preview"
                        className="poster-preview"
                    />
                )}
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
