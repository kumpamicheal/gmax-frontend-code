import "./gmaxPromo.css";
import { useEffect, useState } from "react";


export default function GMaxPromo({ series, onPlayToggle, isPlaying, onDownload }) {

    const title = series?.title || "G-MAX";
    const description = series?.description || "Watch amazing content on G-MAX";

    return(
        <div className="gmax-promo-container">

            {/* floating particles */}
            <div className="gmax-particles">
                {Array.from({length:20}).map((_,i)=>(
                    <span key={i}></span>
                ))}
            </div>

            {/* promo content */}
            <div className="gmax-promo-content">

                {/* Title + Play button inline */}
                <div className="gmax-title-wrapper">

                    {/* LEFT: play button */}
                    <button
                        className="gmax-play-button"
                        onClick={onPlayToggle}
                    >
                        {isPlaying ? "❚❚" : "▶"}
                    </button>

                    {/* CENTER: title */}
                    <h2 className="gmax-title">G-MAX</h2>

                    {/* RIGHT: download button */}
                    <div className="gmax-download-wrapper">
                        <button
                            className="gmax-download-button"
                            onClick={() => onDownload?.()}
                        >
                            DOWNLOAD
                        </button>
                    </div>


                </div>




            </div>
        </div>
    );
}