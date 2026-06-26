import { useState, useEffect } from "react";
import SeriesUpload from "../pages/SeriesUpload.jsx";
import MovieUpload from "../pages/MovieUpload.jsx";

function AdminDashboard() {
    const [activePage, setActivePage] = useState("home");

    return (
        <div className="admin-dashboard">
            <aside className="sidebar">
                <h2>Admin Dashboard</h2>
                <ul>
                    <li onClick={() => setActivePage("upload-series")}>Upload Series</li>
                    <li onClick={() => setActivePage("upload-movie")}>Upload Movies</li>
                </ul>
            </aside>

            <main className="admin-content">
                {activePage === "upload-series" && <SeriesUpload />}
                {activePage === "upload-movie" && <MovieUpload />}
            </main>
        </div>
    );
}

export default AdminDashboard;
