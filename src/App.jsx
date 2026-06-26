import { useState, useEffect, useRef } from "react";
import { Browser } from '@capacitor/browser';
import { App as CapacitorApp } from "@capacitor/app";
import { Toast } from '@capacitor/toast';
import { Capacitor } from "@capacitor/core";


import "./index.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faSearch,
    faChevronRight,
    faHome,
    faUsers,
    faBookmark,
    faTv,
    faBars,
    faHourglassStart,
    faShoppingCart,
    faFilm,
    faPlayCircle,
    faSliders,
    faFilter,
} from "@fortawesome/free-solid-svg-icons";

// PAGES
import SeriesUpload from "./pages/SeriesUpload.jsx";
import Series from "./pages/Series";
import FullScreenPlayer from "./pages/FullScreenPlayer";
import MovieFullScreenPlayer from "./pages/MovieFullScreenPlayer";
import SkeletonCard from "./pages/SkeletonCard";
import Featured from "./pages/Featured";
import MovieUpload from "./pages/MovieUpload";
import Movies from "./pages/Movies.jsx";
import GTVChannels from "./pages/GTVChannels";
import SearchBar from "./pages/SearchBar";
import useUniversalSearch from "./hooks/useUniversalSearch";
import FeaturedSkeleton from "./pages/FeaturedSkeleton";
import SearchPage from "./pages/SearchPage";
import VideoHub from "./pages/VideoHubScreen.jsx";
import VideoHubSkeleton from "./pages/VideoHubSkeleton";
import FilterPage from "./pages/FilterPage";

import SplashScreen from "./pages/SplashScreen";
import MovieScreen from "./pages/MovieScreen";
import SeriesScreen from "./pages/SeriesScreen.jsx";
import Shop from "./pages/Shop";
import LoginPage from "./pages/LoginPage";
import RegistrationSuite from "./pages/RegistrationSuite";

// ✅ USE RENDER DEPLOYED BACKEND
const API_BASE = import.meta.env.VITE_API_URL;




function App() {

    const [activePage, setActivePage] = useState("home");


    const [dark, setDark] = useState(false);


    const [seriesList, setSeriesList] = useState([]);
    const [loadingSeries, setLoadingSeries] = useState(true);

    const [selectedMovie, setSelectedMovie] = useState(null);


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

    const [searchActive, setSearchActive] = useState(false);
    const [showSearch, setShowSearch] = useState(false); // new state
    const [searchQuery, setSearchQuery] = useState("");  // store search input
    const searchRef = useRef(null);

    const { results: searchResults, loading: searchLoading } = useUniversalSearch(searchQuery);


    const [showMobileMenu, setShowMobileMenu] = useState(false);

    const [backPressedOnce, setBackPressedOnce] = useState(false);

    const [pageHistory, setPageHistory] = useState([]);


    const [episodeSwitchCount, setEpisodeSwitchCount] = useState(0);

    const [loadingEpisodes, setLoadingEpisodes] = useState(false); // fetching episodes for clicked series

    const [stack, setStack] = useState([{ name: "home", params: {} }]);

    const [allFilters, setAllFilters] = useState({});
    const [globalFilter, setGlobalFilter] = useState("");
    const [showFilters, setShowFilters] = useState(true);

    const [shopPopular, setShopPopular] = useState([]);
    const [loadingShopPopular, setLoadingShopPopular] = useState(true);

    const [isLoggedIn, setIsLoggedIn] = useState(false);

    const [screen, setScreen] = useState("login");
// "login" | "register"

    const backPressedOnceRef = useRef(false);

    const [videoPreview, setVideoPreview] = useState({
        football: [],
        comedy: [],
        news: []
    });


    useEffect(() => {
        activePageRef.current = activePage;
    }, [activePage]);


    useEffect(() => {
        document.documentElement.style.height = "100%";
        document.body.style.height = "100%";
        document.body.style.overflowY = "auto";
    }, []);

    // =====================
// NAV STACK REFS (IMPORTANT)
// =====================
    const stackRef = useRef(stack);
    const activePageRef = useRef(activePage);

// keep refs synced
    useEffect(() => {
        stackRef.current = stack;
    }, [stack]);

    useEffect(() => {
        activePageRef.current = activePage;
    }, [activePage]);


    // =====================
// NAVIGATION FUNCTIONS
// =====================
    const navigate = (name, params = {}) => {
        setStack(prev => {
            const newStack = [...prev, { name, params }];
            setActivePage(name);
            return newStack;
        });
    };

    const goBack = () => {
        const currentStack = stackRef.current;
        const currentPage = activePageRef.current;

        // 1️⃣ CLOSE FULLSCREEN FIRST (highest priority)
        if (playingTrailer) {
            setPlayingTrailer(null);
            return;
        }

        if (currentPage === "filters") {
            setActivePage("home");

            setStack(prev =>
                prev.filter(page => page.name !== "filters")
            );

            return;
        }

        if (selectedMovie) {
            setSelectedMovie(null);
            return;
        }

        if (selectedSeries || currentEpisode) {
            setSelectedSeries(null);
            setCurrentEpisode(null);
            return;
        }

        // 2️⃣ NORMAL NAVIGATION STACK
        if (currentStack.length > 1) {
            const newStack = currentStack.slice(0, -1);
            const prev = newStack[newStack.length - 1];

            setStack(newStack);
            setActivePage(prev.name);
            return;
        }

        if (currentPage === "filters" || currentPage === "shop") {
            setActivePage("home");

            setStack(prev =>
                prev.filter(
                    page =>
                        page.name !== "filters" &&
                        page.name !== "shop"
                )
            );

            return;
        }

        // 3️⃣ FORCE HOME if not already
        if (currentPage !== "home") {
            setActivePage("home");
            setStack([{ name: "home", params: {} }]);
            return;
        }

        // 4️⃣ EXIT LOGIC (HOME ONLY)
        if (backPressedOnceRef.current) {
            CapacitorApp.exitApp();
        } else {
            backPressedOnceRef.current = true;

            Toast.show({
                text: "Press back again to exit",
                duration: "short",
            });

            setTimeout(() => {
                backPressedOnceRef.current = false;
            }, 2000);
        }
    };
// =====================
// ANDROID BACK BUTTON (PRO)
// =====================
    useEffect(() => {
        let handler;

        CapacitorApp.addListener("backButton", () => {
            goBack();
        }).then(h => {
            handler = h;
        });

        return () => {
            if (handler) {
                handler.remove();
            }
        };
    }, []);


    //USE EFFECT FOR SHOP POPULAR SECTION
    useEffect(() => {
        if (showSplash) return;

        const fetchShopPopular = async () => {
            setLoadingShopPopular(true);

            try {
                const res = await fetch(`${API_BASE}/api/shop`);
                const data = await res.json();

                const first20 = Array.isArray(data)
                    ? data.slice(0, 20)
                    : [];

                setShopPopular(first20);

            } catch (err) {
                console.error("Failed to fetch shop popular:", err);
                setShopPopular([]);
            } finally {
                setLoadingShopPopular(false);
            }
        };

        fetchShopPopular();
    }, [showSplash]);



    //COMBINED HELPER FOR SHOP POPULAR
    const combinedShopPopular = !loadingShopPopular
        ? (() => {

            const movies = shopPopular.filter(
                item => item.type === "movie"
            );

            const series = shopPopular.filter(
                item => item.type === "series"
            );

            const combined = [];

            const maxLength = Math.max(
                movies.length,
                series.length
            );

            for (let i = 0; i < maxLength; i++) {

                if (movies[i]) combined.push(movies[i]);

                if (series[i]) combined.push(series[i]);
            }

            return combined;

        })()
        : Array.from({ length: 8 }).map((_, i) => ({
            title: `loading-${i}`,
            poster: "/placeholder.jpg",
            type: "",
        }));



//USE EFFECT FOR VIDEO HUB CATEGORY
    useEffect(() => {
        if (showSplash) return;

        const fetchPreview = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/trending/external`);
                const data = await res.json();

                setVideoPreview({
                    football: data.football?.slice(0, 3) || [],
                    comedy: data.comedy?.slice(0, 3) || [],
                    news: data.news?.slice(0, 3) || []
                });
            } catch (err) {
                console.error("Preview fetch failed:", err);
            }
        };

        fetchPreview();
    }, [showSplash]);


// =====================
// FETCH LATEST SERIES FOR HOME
// =====================
    useEffect(() => {
        if (showSplash) return;

        const fetchHomeSeries = async () => {
            setLoadingSeries(true);
            try {
                const res = await fetch(`${API_BASE}/api/series?page=1&limit=15`);
                const result = await res.json();

                // ✅ Correct field
                const seriesArray = Array.isArray(result.series) ? result.series : [];

                const basicSeries = seriesArray.map(item => ({
                    season: item.season,
                    poster: item.poster ? encodeURI(item.poster) : "/placeholder.jpg",
                    title: "Loading...",
                    description: "",
                    episodes: [],
                    genre: "",
                    hasMeta: false,

                    uploadedAt: item.uploadedAt,
                    lastModified: item.lastModified
                }));

                setSeriesList(basicSeries);

                // Optional: merge metadata if needed
                const resMeta = await fetch(`${API_BASE}/api/sql/series`);
                const metaDataRaw = await resMeta.json();
                const metaData = Array.isArray(metaDataRaw) ? metaDataRaw : [];

                const mergedSeries = basicSeries.map(item => {
                    const meta = metaData.find(m => m.seriesName === item.season);
                    return {
                        ...item,
                        title: meta?.seriesName || item.season,
                        description: meta?.description || "",
                        genre: meta?.genre || "",
                        hasMeta: Boolean(meta)
                    };
                });

                const sortedSeries = [...mergedSeries].sort(
                    (a, b) =>
                        new Date(b.uploadedAt || b.lastModified || 0) -
                        new Date(a.uploadedAt || a.lastModified || 0)
                );

                setSeriesList(sortedSeries);
            } catch (err) {
                console.error("Failed to fetch home series:", err);
                setSeriesList([]);
            } finally {
                setLoadingSeries(false);
            }
        };

        fetchHomeSeries();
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

        // ⏳ Delay trailers on 3G
        const timer = setTimeout(() => {
            fetchPopular();
        }, 4000); // wait 4 seconds

        return () => clearTimeout(timer);

    }, [showSplash]);



    const combinedNewReleases = !loadingSeries
        ? seriesList.map((s) => ({
            ...s,
            poster: s.poster || "/placeholder.jpg",
            episodes: s.episodes || [],
        }))
        : Array.from({ length: 7 }).map((_, i) => ({
            season: `loading-${i}`,
            poster: "/placeholder.jpg",
            episodes: [],
            title: "Loading...",
            description: "",
        }));


// =====================
// FETCH LATEST MOVIES FOR HOME (SAFE + METADATA MERGE)
// =====================
    useEffect(() => {
        if (showSplash) return;

        const fetchLatestMovies = async () => {
            setLoading(true);
            const moviesPerPage = 15;
            const currentPage = 1;

            try {
                // 1️⃣ Fetch movies only first
                const resMovies = await fetch(`${API_BASE}/api/movies?limit=${moviesPerPage}&page=${currentPage}`);
                const moviesData = await resMovies.json();

                const moviesArray = Array.isArray(moviesData.movies)
                    ? moviesData.movies
                    : [];

                // 2️⃣ Show movies immediately with placeholders
                const placeholderMovies = moviesArray.map(movieItem => ({
                    ...movieItem,

                    poster: movieItem.posterUrl
                        ? encodeURI(movieItem.posterUrl)
                        : "/placeholder.jpg",

                    videoUrl: null, // ✅ DO NOT fetch video yet

                    title: "Loading...",
                    description: "",
                    isStatic: false,
                }));

                setMovies(placeholderMovies);

                // 3️⃣ Fetch metadata in background
                fetch(`${API_BASE}/api/sql/movies`)
                    .then(res => res.json())
                    .then(metaDataRaw => {
                        const metaData = Array.isArray(metaDataRaw) ? metaDataRaw : [];
                        const metaMap = {};
                        metaData.forEach(m => {
                            const key = m.movieName?.trim().toLowerCase();
                            if (key) metaMap[key] = m;
                        });

                        // 4️⃣ Update movies incrementally
                        setMovies(prevMovies => {
                            const updated = prevMovies.map(item => {
                                const key = item.movieName?.trim().toLowerCase();
                                const meta = metaMap[key];

                                return {
                                    ...item,
                                    title: meta?.movieName || item.title,
                                    description: meta?.description || item.description,
                                    poster: item.poster || "/placeholder.jpg",
                                };
                            });

                            // 🔥 SORT LATEST FIRST (IMPORTANT)
                            return updated.sort((a, b) => {
                                const aTime = new Date(a.createdAt || a.updatedAt || 0).getTime();
                                const bTime = new Date(b.createdAt || b.updatedAt || 0).getTime();
                                return bTime - aTime;
                            });
                        });
                    })
                    .catch(err => console.error("Failed to fetch metadata", err));

                setLoading(false); // stop skeletons
            } catch (err) {
                console.error("Failed to fetch latest movies:", err);
            }
        };

        fetchLatestMovies();
    }, [showSplash]);


    const combinedLatestMovies = !loading
        ? movies.map((m) => ({
            ...m,
            poster: m.poster || "/placeholder.jpg",
            videoUrl: m.videoUrl || null,
        }))
        : Array.from({ length: 6 }).map((_, i) => ({
            id: `loading-${i}`,
            poster: "/placeholder.jpg",
            title: "Loading...",
            description: "",
            videoUrl: null,
        }));
    //tracking navigation option of the button
    const navigateToPage = (page) => {
        setPageHistory((prev) => [...prev, activePage]); // push current page
        setActivePage(page);
    };




//HANDLE PLAY OPTION NOW FOR ADS BEFORE PLAY OPTION
    const handlePlayMovie = async (movie) => {
            try {
                if (movie.videoUrl) {
                    setSelectedMovie(movie);
                    return;
                }

                const res = await fetch(
                    `${API_BASE}/api/movies/video/${encodeURIComponent(movie.movieName)}`
                );

                const data = await res.json();

                const updatedMovie = {
                    ...movie,
                    videoUrl: encodeURI(data.videoUrl)
                };

                setMovies(prev =>
                    prev.map(m =>
                        m.movieName === movie.movieName ? updatedMovie : m
                    )
                );

                setSelectedMovie(updatedMovie);

            } catch (err) {
                console.error("Failed to load movie video:", err);
            }
    };

    // NEW: handle episode change with lazy load
    const handleEpisodeChange = async (_, epNumber) => {
        if (!selectedSeries) return;

        const url = await fetchEpisodeUrl(
            selectedSeries.season,
            epNumber
        );

        if (!url) return;

        setCurrentEpisode(url);

        setSelectedSeries(prev => {
            const newEpisodes = [...prev.episodes];
            newEpisodes[epNumber - 1] = url;

            return {
                ...prev,
                episodes: newEpisodes
            };
        });

        setEpisodeSwitchCount(prev => prev + 1);
    };

    //adding another helper

    //new single episode helper
    const fetchEpisodeUrl = async (seriesName, episodeNumber) => {
        try {
            const res = await fetch(`${API_BASE}/api/series/${seriesName}/episode/${episodeNumber}`);
            if (!res.ok) throw new Error("Failed to fetch episode");
            const data = await res.json();
            return encodeURI(data.episode);
        } catch (err) {
            console.error("Failed to fetch episode URL:", err);
            return null;
        }
    };


//HELPER FUNCTION FOR SERIES NOW
    const handlePlaySeries = async (series) => {
        try {
            setLoadingEpisodes(true);

            // Fetch init data from backend
            const res = await fetch(`${API_BASE}/api/series/${series.season}/init`);
            const data = await res.json();

            // Check if the series has at least one episode
            if (!data.firstEpisode) {
                console.warn("No episodes found for series", series.season);
                return;
            }

            // Initialize episodes array: first episode URL + null placeholders
            const episodesArray = Array.from(
                { length: data.totalEpisodes },
                (_, i) => (i === 0 ? data.firstEpisode : null)
            );

            // Set selectedSeries with episodes array
            setSelectedSeries({
                ...series,
                episodes: episodesArray,
            });

            // Set current playing episode
            setCurrentEpisode(data.firstEpisode);

            // Optional: update seriesList so next click is instant
            setSeriesList(prev =>
                prev.map(s =>
                    s.season === series.season
                        ? { ...s, episodes: episodesArray }
                        : s
                )
            );

        } catch (err) {
            console.error("Failed to fetch series init:", err);
        } finally {
            setLoadingEpisodes(false);
        }
    };

    //THIS DOWNLOAD LOGIC IS TO PRaEVENT MULTIPLE ADS TRIGGERS BOSS NOW
    const handleDownload = async (url) => {
        if (!url) return;

        try {
            await Browser.open({ url });
        } catch (err) {
            console.log("Download error:", err);
        }
    };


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

    console.log("showSplash =", showSplash);
    console.log("isLoggedIn =", isLoggedIn);

    // auth gate
// auth gate
    if (!isLoggedIn) {
        return (
            <div className="auth-wrapper">
                {screen === "login" ? (
                    <LoginPage
                        onLogin={() => setIsLoggedIn(true)}
                        onGoRegister={() => setScreen("register")}
                    />
                ) : (
                    <RegistrationSuite
                        onGoLogin={() => setScreen("login")}
                    />
                )}
            </div>
        );
    }

    // ✅ HELPER: get random related series from seriesList
    const getRandomSeries = (currentSeries) => {
        if (!seriesList || seriesList.length === 0) return [];

        // remove current series from list
        const filtered = seriesList.filter(
            s => s.season !== currentSeries.season
        );

        // shuffle
        const shuffled = [...filtered].sort(() => 0.5 - Math.random());

        // return max 6 related series
        return shuffled.slice(0, 6);
    };

    {/*VIDEO HUB CATEGORY*/}
    const handleVideoHubCategory = (cat) => {

            navigateToPage("videohub");

            setTimeout(() => {
                window.dispatchEvent(
                    new CustomEvent("setVideoCategory", { detail: cat })
                );
            }, 100);
    };

    const safeKey = (prefix, value, index) => {
        if (!value) return `${prefix}-fallback-${index}`;
        return `${prefix}-${String(value)}`;
    };


    //trigers adds in the gtv channel
    const handleGTVChannelOpen = (channel) => {
            navigateToPage("gtv-channels");

            window.dispatchEvent(
                new CustomEvent("setGTVChannel", { detail: channel })
            );

    };


    return (
        <div className={dark ? "app active" : "app"}>

            {/* NAVBAR */}
            <div className="navbar">
                <div className="navbar-container">

                    {/* LOGO (desktop & mobile, same element) */}
                    <div className="navbar-left">
                        <h1 className="logo">G-MAX</h1>
                        <button
                            className="filter-button"
                            onClick={() => navigateToPage("filters")}
                        >
                            <FontAwesomeIcon icon={faSliders} />
                        </button>
                    </div>

                    {/* DESKTOP CENTER MENU */}
                    <ul className="menu-list">
                        <li
                            className={activePage === "home" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => navigateToPage("home")}
                        >
                            Home
                        </li>
                        <li
                            className={activePage === "movies" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => navigateToPage("movies")}
                        >
                            Movies
                        </li>
                        <li
                            className={activePage === "series" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => navigateToPage("series")}
                        >
                            Series
                        </li>
                        <li className="menu-list-item">Popular</li>
                        <li className="menu-list-item">Trends</li>

                        <li
                            className={activePage === "gtv-channels" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => navigateToPage("gtv-channels")}
                        >
                            GTV Channels
                        </li>


                        <li
                            className={activePage === "videohub" ? "menu-list-item active" : "menu-list-item"}
                            onClick={() => navigateToPage("videohub")}
                        >
                            VideoHub
                        </li>
                    </ul>

                    {/* DESKTOP RIGHT */}
                    <div className="navbar-right">

                        {isLoggedIn && (

                            <button
                                onClick={() => {

                                    localStorage.removeItem(
                                        "gmax_logged_in"
                                    );

                                    setIsLoggedIn(false);
                                }}
                            >
                                Logout
                            </button>

                        )}

                    </div>

                    {/* MOBILE HAMBURGER */}
                    <button
                        className="menu-button"
                        onClick={() => setShowMobileMenu(!showMobileMenu)}
                    >
                        <FontAwesomeIcon icon={faBars} />
                    </button>

                </div>

                {/* MOBILE MENU */}
                {/* MOBILE MENU OVERLAY */}
                {showMobileMenu && (
                    <div
                        className="mobile-menu-overlay"
                        onClick={() => setShowMobileMenu(false)}
                    >
                        <div
                            className="mobile-menu active"
                            onClick={(e) => e.stopPropagation()} // prevents closing when clicking inside menu
                        >
                            <ul>
                                <li onClick={() => { navigateToPage("home"); setShowMobileMenu(false); }}>Home</li>
                                <li onClick={() => { navigateToPage("movies"); setShowMobileMenu(false); }}>Movies</li>
                                <li onClick={() => { navigateToPage("series"); setShowMobileMenu(false); }}>Series</li>
                                <li onClick={() => { navigateToPage("gtv-channels"); setShowMobileMenu(false); }}>GTV Channels</li>
                                <li onClick={() => { navigateToPage("shop"); setShowMobileMenu(false); }}>
                                    Shop
                                </li>
                                <li onClick={() => { navigateToPage("videohub"); setShowMobileMenu(false); }}>Video Hub</li>

                            </ul>
                        </div>
                    </div>
                )}
            </div>


            {/* CONTENT */}
            <div
                className="container">

                <div className="content-container">

                    {activePage === "home" && (
                        <>
                            {/* FEATURED */}
                            {featuredTrailers.length === 0 ? (
                                <FeaturedSkeleton />
                            ) : (
                                <Featured
                                    series={featuredTrailers[currentFeaturedIndex]}
                                    onWatch={(item) => {
                                        if (item.episodes?.length > 0) {
                                            setPlayingTrailer(item.episodes[0]);
                                        }
                                    }}
                                />

                            )}

                            {/* VIDEO HUB CATEGORIES */}
                            <div className="videohub-preview">
                                <h1 className="section-title">TRENDING </h1>

                                {loading ? (
                                    <VideoHubSkeleton />
                                ) : (
                                    <div className="videohub-boxes">
                                        <div
                                            className="videohub-box sports"
                                            onClick={() => handleVideoHubCategory("football")}
                                        >
                                            <img
                                                src={videoPreview.football[0]?.thumbnail || "/placeholder.jpg"}
                                                alt="sports"
                                                className="main-preview"
                                            />
                                            <span>SPORTS</span>
                                        </div>

                                        <div
                                            className="videohub-box comedy"
                                            onClick={() => handleVideoHubCategory("comedy")}
                                        >
                                            <img
                                                src={videoPreview.comedy[0]?.thumbnail || "/placeholder.jpg"}
                                                alt="comedy"
                                                className="main-preview"
                                            />
                                            <span>COMEDY</span>
                                        </div>

                                        <div
                                            className="videohub-box news"
                                            onClick={() => handleVideoHubCategory("news")}
                                        >
                                            <img
                                                src={videoPreview.news[0]?.thumbnail || "/placeholder.jpg"}
                                                alt="news"
                                                className="main-preview"
                                            />
                                            <span>NEWS</span>
                                        </div>

                                    </div>
                                )}
                            </div>
                            {/* POPULAR SHOP */}
                            <div className="movie-list-container">
                                <div className="movie-list-header">
                                    <h1 className="movie-list-title">POPULAR</h1>

                                    <button
                                        className="see-all-button"
                                        onClick={() => setActivePage("shop")}
                                    >
                                        See All
                                    </button>
                                </div>

                                <div className="movie-list-wrapper">
                                    {loadingShopPopular ? (
                                        <div className="movie-list">
                                            {Array.from({ length: 8 }).map((_, i) => (
                                                <SkeletonCard key={i} />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="movie-list">
                                            {combinedShopPopular.map((item, i) => {

                                                const handleClick = () => {

                                                    console.log("POPULAR CLICK:", item);

                                                    if (item.type === "movie") {
                                                        handlePlayMovie(item);
                                                    }

                                                    if (item.type === "series") {
                                                        handlePlaySeries({
                                                            ...item,
                                                            season: item.season || item.id || item._id || item.title
                                                        });
                                                    }
                                                };
                                                return (
                                                    <div className="movie-list-item" key={i}>

                                                        {/* POSTER */}
                                                        <div className="poster-wrapper">
                                                            <img
                                                                src={item.poster}
                                                                className="movie-list-item-img"
                                                                alt={item.title}
                                                                style={{ cursor: "pointer" }}
                                                                onClick={handleClick}
                                                            />

                                                            <div className={`content-badge ${item.type}`}>
                                                                {item.type === "movie" ? "Movie" : "Series"}
                                                            </div>
                                                        </div>

                                                        {/* TITLE */}
                                                        <div className="movie-title-static">
                                                            {item.title}
                                                        </div>

                                                        <span className="movie-list-item-title">
                                {item.title}
                            </span>

                                                        <p className="movie-list-item-desc">
                                                            {item.type}
                                                        </p>

                                                        {/* BUTTON */}
                                                        <button
                                                            className="movie-list-item-button"
                                                            onClick={handleClick}
                                                        >
                                                            Watch
                                                        </button>

                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* NEW RELEASES */}
                            <div className="movie-list-container">
                                <div className="movie-list-header">
                                    <h1 className="movie-list-title">LATEST SERIES</h1>
                                    <button className="see-all-button"    onClick={() => setActivePage("series")}>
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
                                                <div
                                                    className="movie-list-item"
                                                    key={safeKey("series", item.season, i)}
                                                >
                                                    <div className="poster-wrapper">
                                                        <img
                                                            src={item.poster}
                                                            className="movie-list-item-img"
                                                            alt={item.title}
                                                            style={{ cursor: "pointer" }}
                                                            onClick={() => handlePlaySeries(item)}
                                                        />

                                                        <div className="content-badge series">
                                                            <FontAwesomeIcon icon={faTv} /> Series
                                                        </div>
                                                    </div>

                                                    {/* ✅ NEW STATIC TITLE BELOW POSTER */}
                                                    <div className="movie-title-static">{item.title}</div>

                                                    <span className="movie-list-item-title">{item.title}</span>
                                                    <p className="movie-list-item-desc">{item.description}</p>

                                                    {/* WATCH BUTTON */}
                                                    <button
                                                        className="movie-list-item-button"
                                                        onClick={() => handlePlaySeries(item)}
                                                    >
                                                        Watch
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {!loadingSeries && (
                                        <FontAwesomeIcon
                                            icon={faChevronRight}
                                            className="arrow"
                                            onClick={() =>
                                                slideRow(row1Ref, slide1, setSlide1, combinedNewReleases.length)
                                            }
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
                                                     key={safeKey("movie", movie.id || movie._id || movie.movieName, index)}>
                                                    <div className="poster-wrapper">
                                                        <img src={movie.poster} className="movie-list-item-img" alt={movie.title} />

                                                        <div className="content-badge movie">
                                                            <FontAwesomeIcon icon={faFilm} /> Movie
                                                        </div>
                                                    </div>

                                                    {/* ✅ NEW STATIC TITLE */}
                                                    <div className="movie-title-static">
                                                        {movie.title}
                                                    </div>


                                                    <span className="movie-list-item-title">
                            {movie.title}
                        </span>

                                                    <p className="movie-list-item-desc">
                                                        {movie.description}
                                                    </p>

                                                    {!movie.isStatic && (
                                                        <button
                                                            className="movie-list-item-button"
                                                            onClick={() => handlePlayMovie(movie)} // 🔹 USE THIS INSTEAD
                                                        >
                                                            Watch
                                                        </button>

                                                    )}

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
                                            {popularMovies.map((movie, index) => {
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
                                                         key={
                                                             movie._id ||
                                                             `trailer-${movie.trailerUrl?.split("v=")[1] || movie.title}`
                                                         }
                                                    >
                                                        <div className="poster-wrapper">
                                                            <img src={movie.poster} className="movie-list-item-img" alt={movie.title} />

                                                            <div className="content-badge trailer">
                                                                <FontAwesomeIcon icon={faPlayCircle} /> Trailer
                                                            </div>
                                                        </div>

                                                        {/* ✅ NEW STATIC TITLE */}
                                                        <div className="movie-title-static">
                                                            {movie.title}
                                                        </div>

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
                                                                    <div className="fullscreen-trailer-overlay">
                                                                        <button
                                                                            className="close-button"
                                                                            onClick={() => setPlayingTrailer(null)}
                                                                        >
                                                                            ✕
                                                                        </button>
                                                                        <iframe
                                                                            src={playingTrailer}
                                                                            title="Trailer"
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

                    {activePage === "movies" && (
                        <Movies
                            globalFilter={globalFilter}
                            showFilters={showFilters}
                            searchQuery={searchQuery}
                            onPlayMovie={handlePlayMovie}
                            setAllFilters={setAllFilters}
                            showSearch={showSearch}

                            onDownload={handleDownload}
                        />
                    )}

                    {activePage === "series" && (
                        <Series
                            globalFilter={globalFilter}
                            showFilters={showFilters}
                            searchQuery={searchQuery}   // <-- pass universal search
                            showSearch={showSearch}  // 🔹 pass this
                            setAllFilters={setAllFilters}
                            onSeriesChange={handlePlaySeries}                    />
                    )}

                    {activePage === "gtv-channels" && (
                        <GTVChannels onOpenChannel={handleGTVChannelOpen} />
                    )}

                    {activePage === "videohub" && (
                        <VideoHub
                            onPlayVideo={(video) =>
                                window.dispatchEvent(
                                    new CustomEvent("playVideoHubItem", {
                                        detail: video
                                    })
                                )
                            }
                        />
                    )}

                    {activePage === "search" && (
                        <SearchPage
                            searchQuery={searchQuery}
                            setSearchQuery={setSearchQuery}
                            searchResults={searchResults}
                            searchLoading={searchLoading}
                            onSelect={(item) => {

                                // switch page
                                navigateToPage(item.type === "movie" ? "movies" : "series");

                                if (item.type === "movie") {
                                    // ✅ USE SEARCH RESULT DIRECTLY
                                    setSelectedMovie(item);
                                } else {
                                    // you can keep this for now
                                    const series = seriesList.find(s => s.title === item.title);
                                    if (series) {
                                        setSelectedSeries(series);
                                        setCurrentEpisode(series.episodes[0]);
                                    }
                                }
                            }}
                        />
                    )}

                    {activePage === "filters" && (
                        <FilterPage
                            API_BASE={API_BASE}

                            onPlayMovie={handlePlayMovie}

                            onSeriesChange={handlePlaySeries}

                            onClose={() => {
                                if (pageHistory.length > 0) {
                                    const prev = pageHistory[pageHistory.length - 1];
                                    setPageHistory((p) => p.slice(0, -1));
                                    setActivePage(prev);
                                } else {
                                    setActivePage("home");
                                }
                            }}
                        />
                    )}

                    {activePage === "shop" && (
                        <Shop
                            onPlayMovie={handlePlayMovie}
                            onSeriesChange={handlePlaySeries}
                        />
                    )}

                    {activePage === "upload-series" && <SeriesUpload />}
                    {activePage === "upload-movie" && <MovieUpload />}



                </div>
            </div>

            {/* FOOTER */}
            <div className="footer-bar">

                <FontAwesomeIcon
                    icon={faSearch}
                    className={`footer-icon ${activePage === "search" ? "active" : ""}`}
                    onClick={() => {
                        if (activePage === "search") {
                            // 🔁 If already on search → go back
                            if (pageHistory.length > 0) {
                                const prevPage = pageHistory[pageHistory.length - 1];
                                setPageHistory((prev) => prev.slice(0, -1));
                                setActivePage(prevPage);
                            } else {
                                setActivePage("home");
                            }
                        } else {
                            // 🔎 If not on search → open search
                            navigateToPage("search");
                        }

                        setShowSearch(false);
                    }}
                />



                <FontAwesomeIcon
                    icon={faHome}
                    className={`footer-icon ${activePage === "home" ? "active" : ""}`}
                    onClick={() => {
                        if (activePage !== "home") {
                            navigateToPage("home");
                        }
                        setShowSearch(false);
                    }}
                />


                <FontAwesomeIcon icon={faUsers} className="footer-icon" />
                <FontAwesomeIcon icon={faBookmark} className="footer-icon" />
                <FontAwesomeIcon icon={faTv}
                                 className={`footer-icon ${activePage === "gtv-channels" ? "active" : ""}`}
                                 onClick={() => {
                                     navigateToPage("gtv-channels");
                                     setShowSearch(false); // optional, hides search if open
                                 }}


                />

                <FontAwesomeIcon
                    icon={faPlayCircle}
                    className={`footer-icon ${activePage === "videohub" ? "active" : ""}`}
                    onClick={() => {
                        if (activePage !== "videohub") {
                            navigateToPage("videohub");
                        }
                        setShowSearch(false);
                    }}
                />

                <FontAwesomeIcon icon={faHourglassStart} className="footer-icon" />

                <FontAwesomeIcon
                    icon={faShoppingCart}
                    className={`footer-icon ${activePage === "shop" ? "active" : ""}`}
                    onClick={() => {
                        navigateToPage("shop");
                        setShowSearch(false);
                    }}
                />

            </div>

            {/* FULLSCREEN MOVIE PLAYER*/}
            {selectedMovie && (
                <MovieScreen
                    videoUrl={selectedMovie.videoUrl}
                    currentMovie={selectedMovie}
                    allMovies={movies}
                    currentMovieId={selectedMovie.id}
                    relatedMovies={movies.filter(m => m.id !== selectedMovie.id).slice(0, 6)} // show up to 6 others
                    onSelectMovie={(movie) => setSelectedMovie(movie)}
                    onClose={() => {
                        setSelectedMovie(null);
                    }}
                    onDownload={handleDownload}


                />

            )}



            {/* FULLSCREEN PLAYER */}
            {selectedSeries && currentEpisode && (
                <SeriesScreen
                    videoUrl={currentEpisode}
                    series={selectedSeries}
                    episodes={selectedSeries.episodes}
                    currentEpisode={currentEpisode}
                    currentEpisodeNumber={
                        selectedSeries.episodes.findIndex(
                            ep => ep === currentEpisode
                        ) + 1
                    }
                    onEpisodeChange={handleEpisodeChange}

                    // ✅ THIS FIXES THE ERROR
                    relatedSeries={getRandomSeries(selectedSeries)}


                    onSeriesChange={async (series) => {
                        if (Capacitor.isNativePlatform()) {



                        }

                        await handlePlaySeries(series);
                    }}

                    onClose={() => {
                        setSelectedSeries(null);
                        setCurrentEpisode(null);
                    }}

                    onDownload={handleDownload}
                />
            )}


            {/* UNIVERSAL FULLSCREEN TRAILER OVERLAY */}
            {playingTrailer && (
                <div className="fullscreen-trailer-overlay">
                    <button className="close-button" onClick={() => setPlayingTrailer(null)}>✕</button>
                    <iframe
                        src={playingTrailer}
                        title="Trailer"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    ></iframe>
                </div>
            )}

        </div>
    );
}

export default App;
