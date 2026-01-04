import React from "react";
import "./Skeleton.css"; // create this CSS file

export default function SkeletonCard() {
    return (
        <div className="skeleton-card">
            <div className="skeleton-poster"></div>
            <div className="skeleton-title"></div>
            <div className="skeleton-desc"></div>
        </div>
    );
}
