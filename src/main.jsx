import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import GtvChannels from "./pages/GtvChannels";
import VideoHub from "./pages/VideoHubScreen.jsx";
import SeriesScreen from "./pages/SeriesScreen";

const path = window.location.pathname.toLowerCase();

ReactDOM.createRoot(document.getElementById("root")).render(
    <React.StrictMode>
        {path.startsWith("/videohubscreen") ? (
            <VideoHub />
        ) : path.startsWith("/gtvchannels") ? (
            <GtvChannels />
            ): path.startsWith("/seriesscreen") ?(
                <SeriesScreen />
            ):(
            <App />
        )}
    </React.StrictMode>
);
