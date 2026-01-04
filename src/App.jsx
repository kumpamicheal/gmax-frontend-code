import { useState, useEffect, useRef } from "react";
import "./index.css";
import { faBars, faChevronRight } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faSearch,
    faChevronRight,
    faHome,
    faUsers,
    faBookmark,
    faTv,
    faHourglassStart,
    faShoppingCart,
} from "@fortawesome/free-solid-svg-icons";

// PAGES
import SeriesUpload from "./pages/SeriesUpload.jsx";
import Series from "./pages/Series";
import FullScreenPlayer from "./pages/FullScreenPlayer";
import SkeletonCard from "./pages/SkeletonCard";
import Featured from "./pages/Featured";
import MovieUpload from "./pages/MovieUpload";
import Movies from "./pages/Movies.jsx";
import SearchBar from "./pages/SearchBar";

 import SplashScreen from "./pages/SplashScreen";


// images
import profile from "./assets/img/profile.jpg";

// dummy static movies (still used in NEW RELEASES row)
import m1 from "./assets/img/1.jpeg";
import m2 from "./assets/img/2.jpeg";
import m3 from "./assets/img/3.jpg";
import m4 from "./assets/img/4.jpg";
import m5 from "./assets/img/5.jpg";
import m6 from "./assets/img/6.jpg";
import m7 from "./assets/img/7.jpg";

const staticMovies = [m1, m2, m3, m4, m5, m6, m7];

//const BASE_URL = "http://localhost:5000/"; // backend URL prefix
const API_BASE = import.meta.env.VITE_API_URL;


function App() {
    const [dark, setDark] = useState(false);
    const [activePage, setActivePage] = useState("home");

    const [seriesList, setSeriesList] = useState([]);
    const [loadingSeries, setLoadingSeries] = useState(true);

    const [popularMovies, setPopularMovies] = useState([]);
    const [loadingPopular, setLoadingPopular] = useState(true);

    const row1Ref = useRef();
    const row2Ref = useRef();
    const [slide1, setSlide1] = useState(0);
    const [slide2, setSlide2] = useState(0);

    const [selectedSeries, setSelectedSeries] = useState(null);
    const [currentEpisode, setCurrentEpisode] = useState(null);

    const [playingTrailer, setPlayingTrailer] = useState(null);

    const [movies, setMovies] = useState([]);          // backend
    const [loading, setLoading] = useState(true);


    const [showSplash, setShowSplash] = useState(true);

    const [showSearch, setShowSearch] = useState(false); // new state
    const [searchQuery, setSearchQuery] = useState("");  // store search input
    const searchRef = useRef(null);
    const [showMobileMenu, setShowMobileMenu] = useState(false);

    const [showProfileMenu, setShowProfileMenu] = useState(false);



    // =====================
    // FETCH SERIES + METADATA
    // =====================
    useEffect(() => {
        if (showSplash) return;
        const fetchSeries = async () => {
            setLoadingSeries(true);
            try {
                const resSeries = await fetch(`${BASE_URL}api/series/`);
                const seriesData = await resSeries.json();

                const resMeta = await fetch(`${BASE_URL}api/series-metadata/all`);
                const metaData = await resMeta.json();

                const merged = seriesData.map((item) => {
                    const season = item.season; // 🔒 real series name

                    const meta = metaData.find(
                        (m) => m.seriesName === season
                    );

                    const posterUrl = item.poster
                        ? item.poster.startsWith("http")
                            ? item.poster
                            : `${BASE_URL}${encodeURI(item.poster)}`
                        : "";

                    return {
                        season,
                        poster: posterUrl,
                        episodes: item.episodes.map(encodeURI),
                        title: meta?.seriesName || season,
                        description: meta?.description || "",
                    };
                });


                const recentSeries = merged.slice(-15).reverse(); // most recent first
                setSeriesList(recentSeries);
            } catch (err) {
                console.error("Failed to fetch series:", err);
            } finally {
                setLoadingSeries(false);
            }
        };

        fetchSeries();
    }, [showSplash]);

    // =====================
    // FETCH POPULAR TRAILERS
    // =====================



    useEffect(() => {
        if (showSplash) return;
        const fetchPopular = async () => {
            setLoadingPopular(true);
            try {
                const res = await fetch(`${API_BASE}/api/trailers/popular`);
                const data = await res.json();
                setPopularMovies(data);
            } catch (err) {
                console.error("Failed to fetch popular trailers:", err);
            } finally {
                setLoadingPopular(false);
            }
        };
        fetchPopular();
    }, [showSplash]);

// =====================
// FETCH LATEST MOVIES
// =====================
    useEffect(() => {
        if (showSplash) return;

        const fetchMovies = async () => {
            setLoading(true);
            try {
                const res = await fetch(`${API_BASE}/api/movies`);
                const data = await res.json();
                setMovies(data);
            } catch (err) {
                console.error("Failed to fetch movies:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchMovies();
    }, [showSplash]);


    // =====================
    // SLIDE FUNCTION
    // =====================
    const slideRow = (ref, slide, setSlide, totalItems) => {
        const itemsPerView = 4;
        const maxSlide = Math.max(totalItems - itemsPerView, 0);
        if (slide < maxSlide) {
            const next = slide + 1;
            ref.current.style.transform = `translateX(${-300 * next}px)`;
            setSlide(next);
        } else {
            ref.current.style.transform = "translateX(0)";
            setSlide(0);
        }
    };

    const combinedNewReleases = [
        ...seriesList,
        ...(!loadingSeries
            ? staticMovies.map((img, i) => ({
                poster: img,
                title: `Movie ${i + 1}`,
                description: "Dummy movie description.",
                isStatic: true,
            }))
            : []),
    ];

    // latest movies
    const staticLatestMovies = staticMovies.map((img, i) => ({
        id: `static-${i}`,
        poster: img,
        title: "Coming Soon",
        description: "New movie loading",
        videoUrl: null,
        isStatic: true,
    }));

    const combinedLatestMovies = [
        ...movies,                 // backend first
        ...(!loading ? staticLatestMovies : []),
    ];



    // =====================
// FEATURED CONTENT
// =====================
    const [featuredTrailers, setFeaturedTrailers] = useState([]);
    const [currentFeaturedIndex, setCurrentFeaturedIndex] = useState(0);

    useEffect(() => {
        if (showSplash) return;

        const fetchFeaturedTrailers = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/trailers/popular`);
                const data = await res.json();

                const firstFive = data
                    .filter(
                        (t) =>
                            typeof t.trailerUrl === "string" &&
                            t.trailerUrl.includes("v=")
                    )
                    .slice(0, 5)
                    .map((t) => {
                        const videoId = new URL(t.trailerUrl).searchParams.get("v");

                        return {
                            title: t.title,
                            description: t.description,
                            poster: t.poster,
                            trailerKey: videoId,
                            episodes: [
                                `https://www.youtube.com/embed/${videoId}?autoplay=1`,
                            ],
                        };
                    });

                setFeaturedTrailers(firstFive);
            } catch (err) {
                console.error("Failed to fetch featured trailers:", err);
            }
        };

        fetchFeaturedTrailers();
    }, [showSplash]);

// cycle every 8 seconds
    useEffect(() => {
        if (featuredTrailers.length === 0) return;
        const interval = setInterval(() => {
            setCurrentFeaturedIndex((prev) => (prev + 1) % featuredTrailers.length);
        }, 8000);
        return () => clearInterval(interval);
    }, [featuredTrailers]);

    //search option
    useEffect(() => {
        if (!showSearch) return;

        const handleClickOutside = (e) => {
            if (searchRef.current && !searchRef.current.contains(e.target)) {
                setShowSearch(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showSearch]);

    //splashscreen
    useEffect(() => {
        const seen = sessionStorage.getItem("splashSeen");

        if (seen) {
            setShowSplash(false);
        } else {
            const timer = setTimeout(() => {
                setShowSplash(false);
                sessionStorage.setItem("splashSeen", "true");
            }, 3000);

            return () => clearTimeout(timer);
        }
    }, []);
    if (showSplash) {
        return <SplashScreen />;
    }

    return (
        <div className={dark ? "app active" : "app"}>

            {/* NAVBAR */}
            <div className="navbar">
                <div className="navbar-container">

                    {/* LEFT */}
                    <div className="navbar-left">
                        <h1 className="logo">G-MAX</h1>
                    </div>

                    {/* CENTER (DESKTOP MENU) */}
                    <ul className="menu-list">
                        <li
                            className={activePage === "home" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => setActivePage("home")}
                        >
                            Home
                        </li>

                        <li
                            className={activePage === "movies" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => setActivePage("movies")}
                        >
                            Movies
                        </li>

                        <li
                            className={activePage === "series" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => setActivePage("series")}
                        >
                            Series
                        </li>

                        <li className="menu-list-item">Popular</li>
                        <li className="menu-list-item">Trends</li>
                    </ul>

                    {/* RIGHT */}
                    <div className="navbar-right">
                        <div className="profile-wrapper">
                            <div
                                className="profile-container"
                                onClick={() => setShowProfileMenu(!showProfileMenu)}
                                style={{ cursor: "pointer" }}
                            >
                                <img src={profile} className="profile-picture" alt="profile" />
                                <span className="profile-text">Profile</span>

                                <FontAwesomeIcon
                                    icon={faChevronRight}
                                    className={`profile-arrow ${showProfileMenu ? "open" : ""}`}
                                />

                                <div
                                    className="toggle"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDark(!dark);
                                    }}
                                >
                                    <div className={dark ? "toggle-ball active" : "toggle-ball"}></div>
                                </div>
                            </div>

                            {showProfileMenu && (
                                <div className="profile-dropdown">
                                    <div
                                        className="profile-dropdown-item"
                                        onClick={() => {
                                            setActivePage("upload-series");
                                            setShowProfileMenu(false);
                                        }}
                                    >
                                        Upload Series
                                    </div>

                                    <div
                                        className="profile-dropdown-item"
                                        onClick={() => {
                                            setActivePage("upload-movie");
                                            setShowProfileMenu(false);
                                        }}
                                    >
                                        Upload Movie
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                </div>
                {/* MOBILE MENU */}
                <div className={`mobile-menu ${showMobileMenu ? "active" : ""}`}>
                    <ul>
                        <li onClick={() => { setActivePage("home"); setShowMobileMenu(false); }}>Home</li>
                        <li onClick={() => { setActivePage("movies"); setShowMobileMenu(false); }}>Movies</li>
                        <li onClick={() => { setActivePage("series"); setShowMobileMenu(false); }}>Series</li>
                        <li onClick={() => { setActivePage("popular"); setShowMobileMenu(false); }}>Popular</li>
                        <li onClick={() => { setActivePage("trends"); setShowMobileMenu(false); }}>Trends</li>
                    </ul>
                </div>
                <button className="menu-button" onClick={() => setShowMobileMenu(!showMobileMenu)}>
                    <FontAwesomeIcon icon={faBars} />
                </button>

            </div>


            {/* CONTENT */}
            <div className="container">
                <div className="content-container">

                    {activePage === "home" && (
                        <>

                            {/* FEATURED: dynamic featured trailer */}
                            {featuredTrailers.length > 0 && (
                                <Featured
                                    series={featuredTrailers[currentFeaturedIndex]}
                                    onWatch={(item) => {
                                        setSelectedSeries({
                                            poster: item.poster,
                                            episodes: item.episodes,
                                            title: item.title,
                                            description: item.description,
                                        });
                                        setCurrentEpisode(item.episodes[0]);
                                    }}
                                />
                            )}

                            {/* NEW RELEASES */}
                            <div className="movie-list-container">
                                <div className="movie-list-header">
                                    <h1 className="movie-list-title">LATEST SERIES</h1>
                                    <button className="see-all-button" onClick={() => setActivePage("series")}>
                                        See All
                                    </button>
                                </div>

                                <div className="movie-list-wrapper">
                                    {loadingSeries ? (
                                        <div className="movie-list">
                                            {Array.from({ length: 7 }).map((_, i) => (
                                                <SkeletonCard key={i} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="movie-list" ref={row1Ref}>
                                            {combinedNewReleases.map((item, i) => (
                                                <div className="movie-list-item" key={
                                                    item.season
                                                        ? `series-${item.season}`
                                                        : `new releases-static-${i}`
                                                }
                                                >
                                                    <img src={item.poster} className="movie-list-item-img" alt={item.title} />
                                                    <span className="movie-list-item-title">{item.title}</span>
                                                    <p className="movie-list-item-desc">{item.description}</p>

                                                    {item.episodes && item.episodes.length > 0 ? (
                                                        <button
                                                            className="movie-list-item-button"
                                                            onClick={() => {
                                                                setSelectedSeries(item);
                                                                setCurrentEpisode(item.episodes[0]);
                                                            }}
                                                        >
                                                            Watch
                                                        </button>
                                                    ) : (
                                                        <button
                                                            className="movie-list-item-button"
                                                            onClick={() => {
                                                                if (item.trailer) {
                                                                    setSelectedSeries({
                                                                        poster: item.poster,
                                                                        episodes: [item.trailer],
                                                                        title: item.title,
                                                                        description: item.description,
                                                                    });
                                                                    setCurrentEpisode(item.trailer);
                                                                }
                                                            }}
                                                        >
                                                            Watch
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {!loadingSeries && (
                                        <FontAwesomeIcon
                                            icon={faChevronRight}
                                            className="arrow"
                                            onClick={() => slideRow(row1Ref, slide1, setSlide1, combinedNewReleases.length)}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* LATEST MOVIES */}
                            <div className="movie-list-container latest-movies">
                                <div className="movie-list-header">
                                    <h1 className="movie-list-title">LATEST MOVIES</h1>
                                    <button
                                        className="see-all-button"
                                        onClick={() => setActivePage("movies")}
                                    >
                                        See All
                                    </button>
                                </div>

                                <div className="movie-list-wrapper">
                                    {loading ? (
                                        <div className="movie-list">
                                            {Array.from({ length: 6 }).map((_, i) => (
                                                <SkeletonCard key={i} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="movie-list">
                                            {combinedLatestMovies.map((movie, index) => (
                                                <div className="movie-list-item"
                                                     key={movie.isStatic ? `latest-movie-static-${index}` : movie.id}>
                                                    <img
                                                        src={movie.poster}
                                                        className="movie-list-item-img"
                                                        alt={movie.title}
                                                    />

                                                    <span className="movie-list-item-title">
                            {movie.title}
                        </span>

                                                    <p className="movie-list-item-desc">
                                                        {movie.description}
                                                    </p>

                                                    {/* WATCH BUTTON ONLY FOR REAL MOVIES */}
                                                    {!movie.isStatic && (
                                                        <button
                                                            className="movie-list-item-button"
                                                            onClick={() => {
                                                                setSelectedSeries({
                                                                    poster: movie.poster,
                                                                    episodes: [movie.videoUrl],
                                                                    title: movie.title,
                                                                    description: movie.description,
                                                                });
                                                                setCurrentEpisode(movie.videoUrl);
                                                            }}
                                                        >
                                                            Watch
                                                        </button>
                                                    )}

                                                    {/* STATIC MOVIES LABEL */}
                                                    {movie.isStatic && (
                                                        <button
                                                            className="movie-list-item-button"
                                                            disabled
                                                        >
                                                            Coming Soon
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>


                            {/* POPULAR TRAILERS */}
                            <div className="movie-list-container">
                                <h1 className="movie-list-title">TRAILERS</h1>
                                <div className="movie-list-wrapper">
                                    {loadingPopular ? (
                                        <div className="movie-list">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <SkeletonCard key={i} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="movie-list" ref={row2Ref}>
                                            {popularMovies.map((movie) => {
                                                let youtubeKey = null;
                                                if (movie.trailerUrl) {
                                                    try {
                                                        const urlParams = new URLSearchParams(new URL(movie.trailerUrl).search);
                                                        youtubeKey = urlParams.get("v");
                                                    } catch (err) {
                                                        console.warn("Invalid trailer URL:", movie.trailerUrl);
                                                    }
                                                }
                                                const embedUrl = youtubeKey
                                                    ? `https://www.youtube.com/embed/${youtubeKey}?autoplay=1`
                                                    : null;

                                                return (
                                                    <div className="movie-list-item"
                                                         key={movie._id || movie.trailerUrl}
                                                    >
                                                        <img src={movie.poster} className="movie-list-item-img" alt={movie.title} />
                                                        <span className="movie-list-item-title">{movie.title}</span>
                                                        <p className="movie-list-item-desc">{movie.description}</p>

                                                        {embedUrl && (
                                                            <>
                                                                <button
                                                                    className="movie-list-item-button"
                                                                    onClick={() => setPlayingTrailer(embedUrl)}
                                                                >
                                                                    {playingTrailer === embedUrl ? "Playing…" : "Watch Trailer"}
                                                                </button>

                                                                {playingTrailer === embedUrl && (
                                                                    <div className="trailer-iframe-container">
                                                                        <iframe
                                                                            width="100%"
                                                                            height="200px"
                                                                            src={embedUrl}
                                                                            title={movie.title}
                                                                            frameBorder="0"
                                                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                                                            allowFullScreen
                                                                        ></iframe>
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}

                                                        {!embedUrl && (
                                                            <button className="movie-list-item-button" disabled>
                                                                Trailer Not Available
                                                            </button>
                                                        )}
                                                    </div>
                                                );
                                            })}

                                        </div>
                                    )}

                                    {!loadingPopular && (
                                        <FontAwesomeIcon
                                            icon={faChevronRight}
                                            className="arrow"
                                            onClick={() => slideRow(row2Ref, slide2, setSlide2, popularMovies.length)}
                                        />
                                    )}
                                </div>
                            </div>

                        </>
                    )}

                    {activePage === "movies" && <Movies />}
                    {activePage === "series" && <Series />}

                    {activePage === "upload-series" && <SeriesUpload />}
                    {activePage === "upload-movie" && <MovieUpload />}

                </div>
            </div>


            {/* FOOTER */}
            <div className="footer-bar">
                <FontAwesomeIcon
                    icon={faSearch}
                    className="footer-icon"
                    onClick={() => setShowSearch(!showSearch)} // toggle
                />

                <FontAwesomeIcon icon={faHome} className="footer-icon" />
                <FontAwesomeIcon icon={faUsers} className="footer-icon" />
                <FontAwesomeIcon icon={faBookmark} className="footer-icon" />
                <FontAwesomeIcon icon={faTv} className="footer-icon" />
                <FontAwesomeIcon icon={faHourglassStart} className="footer-icon" />
                <FontAwesomeIcon icon={faShoppingCart} className="footer-icon" />
            </div>


            {/* FULLSCREEN PLAYER */}
            {selectedSeries && currentEpisode && (
                <FullScreenPlayer
                    episodes={selectedSeries.episodes}
                    currentEpisode={currentEpisode}
                    onEpisodeChange={setCurrentEpisode}
                    onClose={() => {
                        setSelectedSeries(null);
                        setCurrentEpisode(null);
                    }}
                />
            )}
        </div>
    );
}



export default App;
