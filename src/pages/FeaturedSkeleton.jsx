
import React from "react";
import "./FeaturedSkeleton.css"; // <-- import the CSS here


export default function FeaturedSkeleton() {
    return (
        <div className="featured-skeleton">
            <div className="featured-skeleton-bg"></div>

            <div className="featured-skeleton-content">
                <div className="featured-skeleton-title"></div>
                <div className="featured-skeleton-desc"></div>
                <div className="featured-skeleton-button"></div>
            </div>
        </div>
    );
}
