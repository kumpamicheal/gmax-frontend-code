export default function Featured({ series, onWatch }) {
    if (!series) return null;

    const bgImage = series.poster;

    return (
        <div
            className="featured-content"
            style={{
                backgroundImage: `linear-gradient(to bottom, rgba(0,0,0,0.5), #151515), url(${bgImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
            }}
        >
            <h1 className="featured-title">{series.title}</h1>
            <p className="featured-desc">{series.description}</p>
            <button className="featured-button" onClick={() => onWatch(series)}>
                WATCH
            </button>
        </div>
    );
}
