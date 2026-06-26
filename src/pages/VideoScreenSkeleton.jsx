import "./VideoScreenSkeleton.css";

export default function VideoHubScreenSkeleton() {
    return (
        <div className="video-hub">

            {/* Categories skeleton */}
            <div className="categories">
                {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="category-skeleton shimmer"></div>
                ))}
            </div>

            {/* Content skeleton */}
            <div className="content">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="video-card-skeleton">

                        {/* thumbnail */}
                        <div className="thumbnail-skeleton shimmer"></div>

                        {/* text */}
                        <div className="video-info-skeleton">
                            <div className="title-skeleton shimmer"></div>
                            <div className="meta-skeleton shimmer"></div>
                        </div>

                    </div>
                ))}
            </div>

        </div>
    );
}