import "./videohubSkeleton.css";

export default function VideoHubSkeleton() {
    return (
        <div className="videohub-preview">
            <div className="section-title-skeleton shimmer"></div>

            <div className="videohub-boxes">
                {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="videohub-box-skeleton shimmer">
                        <div className="skeleton-label"></div>
                    </div>
                ))}
            </div>
        </div>
    );
}