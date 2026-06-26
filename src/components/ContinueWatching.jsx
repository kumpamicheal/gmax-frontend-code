import "./continueWatching.css";

export default function ContinueWatching({ items = [] }) {
    return (
        <div className="continue-container">

            <h3 className="continue-title">
                Continue Watching
            </h3>

            <div className="continue-list">

                {items.length === 0 ? (
                    <p className="empty">No recent watching history</p>
                ) : (
                    items.map((item, index) => (
                        <div key={index} className="continue-card">

                            <img src={item.poster} alt={item.title} />

                            <div className="progress-bar">
                                <div style={{ width: item.progress + "%" }}></div>
                            </div>

                            <span>{item.title}</span>

                        </div>
                    ))
                )}

            </div>
        </div>
    );
}