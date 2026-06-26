import React, { useState, useEffect } from "react";
import { App as CapacitorApp } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Browser } from "@capacitor/browser";
import "./GtvChannels.css";

import bukeddeImg from "../img/bukedde.jpeg";
import ntvImg from "../img/NTV.jpeg";
import sparkImg from "../img/spark.jpeg";
import luoImg from "../img/luo.jpeg";
import familyImg from "../img/family.jpeg";
import citizenImg from "../img/citizen.jpeg";
import ksImg from "../img/ks.jpeg";
import tv10Img from "../img/tv10.jpeg";
import talksportImg from "../img/talksport.jpeg"; // talkSPORT image
import capetownImg from "../img/capetown.jpeg";
import cnbcAfricaImg from "../img/cnbc.jpeg";
import tvcImg from "../img/tvc.jpeg";
import itvNgImg from "../img/itvng.jpeg";
import channelsTvImg from "../img/channelstv.jpeg";
import bricsImg from "../img/brics.jpeg";
import tv3Img from "../img/tv3.jpeg";


export default function GTVChannels({ onWatchLive }) {
    const [selectedChannel, setSelectedChannel] = useState(null);
    const [showWebView, setShowWebView] = useState(false);
    const [iframeBlocked, setIframeBlocked] = useState(false);
    const [loading, setLoading] = useState(true);


    const channels = [
        {
            name: "Bukedde TV",
            img: bukeddeImg,
            url: "https://www.bukedde.co.ug/tv/4",
            description:
                "Bukedde TV is an official Ugandan TV channel. Watch news, entertainment, music, and sports live from Uganda.",
        },
        {
            name: "NTV Uganda",
            img: ntvImg,
            url: "https://ntv.co.ug/live-tv",
            description:
                "NTV Uganda is a free-to-air TV station based in Kampala. Launched in 2006 by the Nation Media Group of Kenya, the channel broadcasts news, current affairs, TV dramas, entertainment shows, cultural programs, and more.",
        },
        {
            name: "Spark TV",
            img: sparkImg,
            url: "https://ntv.co.ug/spark-live-tv-2",
            description:
                "Spark TV is NTV Uganda’s sister channel offering entertainment especially for women.",
        },

        {
            name: "Luo TV",
            img: luoImg,
            url: "https://www.newvision.co.ug/tv/11Wan",
            description:
                "Luo TV is a Luo-language television channel covering Northern Uganda and parts of Kenya.",
        },
        {
            name: "CouFamily TV",
            img: familyImg,
            url: "https://coufamilytv.co.ug/live",
            description:
                "CouFamily TV is a Ugandan TV channel offering family-oriented content.",
        },
        {
            name: "Citizen TV",
            img: citizenImg,
            url: "https://www.citizen.digital/tv",
            description:
                "Citizen TV is a general news and entertainment television channel headquartered in Nairobi, Kenya. Launched in 1999 and owned by Royal Media Services.",
        },
        {
            name: "KSTV",
            img: ksImg,
            url: "https://www.kstvuganda.com/live",
            description:
                "KSTV is a Christian-based religious television channel headquartered in Kampala, Uganda. Launched in 2016 by King Solomon Broadcasting Network.",
        },
        {
            name: "TV10 Rwanda",
            img: tv10Img,
            url: "https://radiotv10.rw/tvpage/",
            description:
                "TV10 is a free-to-air television channel owned and operated by Tele10 Group (RADIOTV10), headquartered in Kigali, Rwanda. It delivers news, entertainment, sports updates, music programs, and more.",
        },
        {
            name: "talkSPORT UK",
            img: talksportImg,
            url: "https://talksport.com/eo",
            description:
                "talkSPORT is a UK-based sports radio station best known for its coverage of football, boxing, NFL, MMA, darts, golf, cricket, Formula 1, tennis, and major international sporting events. The station features live match commentary, studio discussions, and fan call-in shows.",
        },
        {
            name: "Cape Town TV",
            img: capetownImg,
            url: "https://freevisionplay.co.za/live/260/Cape-Town-TV",
            description:
                "Cape Town TV is a community television channel based in Cape Town, South Africa. It features local news, youth programs, cultural shows, documentaries, and community-driven content.",
        },
        {
            name: "CNBC Africa",
            img: cnbcAfricaImg,
            url: "https://www.cnbcafrica.com/live",
            description:
                "CNBC Africa is a leading business and financial news channel serving Africa. It provides live market updates, economic analysis, corporate news, and global business insights.",
        },
        {
            name: "TVC News",
            img: tvcImg,
            url: "https://www.tvcnews.tv/live-streaming/",
            description:
                "TVC News is a 24-hour Nigerian news channel based in Lagos. It delivers breaking news, politics, business updates, and current affairs from Nigeria and across Africa.",
        },
        {
            name: "ITV Nigeria",
            img: itvNgImg,
            url: "https://www.itvradiong.com/live/",
            description:
                "ITV Nigeria is a regional television channel offering news, talk shows, cultural programs, and entertainment focused on Nigerian communities.",
        },
        {
            name: "Channels TV",
            img: channelsTvImg,
            url: "https://www.channelstv.com/live/",
            description:
                "Channels Television is a Nigerian-based international news channel known for credible journalism, live news coverage, political analysis, and documentaries.",
        },
        {
            name: "BRICS Africa Channel",
            img: bricsImg,
            url: "https://www.bricsafricachannel.com/channel/inform",
            description:
                "BRICS Africa Channel focuses on development, politics, and economic cooperation between African nations and BRICS countries through documentaries and news programs.",
        },
        {
            name: "TV3 Ghana",
            img: tv3Img,
            url: "https://3news.com/live/tv3",
            description:
                "TV3 is one of Ghana’s leading television stations, broadcasting news, entertainment, talk shows, sports, and locally produced programs from Accra.",
        },


    ];

    useEffect(() => {
        if (selectedChannel) {
            document.body.style.overflow = "hidden";
            document.body.style.position = "fixed";
            document.body.style.width = "100%";
        } else {
            document.body.style.overflow = "auto";
            document.body.style.position = "static";
        }

        return () => {
            document.body.style.overflow = "auto";
            document.body.style.position = "static";
        };
    }, [selectedChannel]);

    useEffect(() => {
        const timer = setTimeout(() => {
            setLoading(false);
        }, 1500); // 1.5 seconds splash

        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        if (!Capacitor.isNativePlatform()) return;

        const sub = CapacitorApp.addListener("backButton", () => {
            if (selectedChannel) {
                // First press → close channel preview
                setSelectedChannel(null);
            } else {
                // Second press → go back to previous page (A.jsx)
                window.history.back();
            }
        });

        return () => sub.remove();
    }, [selectedChannel]);


    const handleOpenChannel = (channel) => {
        setSelectedChannel(channel);
        setShowWebView(false);
        setIframeBlocked(false);

        // 🔥 trigger Ad logic in App.jsx
        if (onWatchLive) {
            onWatchLive(channel);
        }
    };

    const handleGoLive = () => {
        // ✅ FIXED: Call the parent handler if it exists
        if (onWatchLive && selectedChannel) {
            onWatchLive(selectedChannel); // This is the key fix
        }

        setShowWebView(true);
        setIframeBlocked(false);
    };



    const openInAppBrowser = async (url) => {
        await Browser.open({
            url: url,
            presentationStyle: "fullscreen"
        });
    };


    return (

        <div className="gtv-page">
            <h1 className="gtv-title">Live TV Channels</h1>

            <div className="gtv-grid">
                {loading
                    ? Array.from({ length: 12 }).map((_, index) => (
                        <div className="gtv-card skeleton-card" key={index}>
                            <div className="skeleton-image"></div>
                            <div className="skeleton-text"></div>
                        </div>
                    ))
                    : channels.map((channel) => (
                        <div
                            className="gtv-card"
                            key={channel.name}
                            onClick={() => handleOpenChannel(channel)}
                        >
                            <img
                                src={channel.img}
                                alt={channel.name}
                                className="gtv-logo"
                            />
                            <div className="gtv-name">{channel.name}</div>
                        </div>
                    ))}
            </div>


            {selectedChannel && (
                <div className="full-preview-overlay">
                    <div className="full-preview-content">
                        <div className="preview-header-line">
                            <img
                                src={selectedChannel.img}
                                alt="Channel Logo"
                                className="header-logo"
                            />
                            <h2 className="full-preview-title">
                                {selectedChannel.name}
                            </h2>
                        </div>

                        <hr className="preview-separator" />

                        <p className="full-preview-desc">
                            {selectedChannel.description}
                        </p>

                        <hr className="preview-separator" />

                        {!showWebView && (
                            <div className="full-preview-live-row">
                                <img
                                    src={selectedChannel.img}
                                    alt="Channel Logo"
                                    className="live-row-icon"
                                />
                                <button
                                    className="live-row-button"
                                    onClick={handleGoLive}
                                >
                                    Watch Live
                                </button>
                            </div>
                        )}

                        {showWebView && !iframeBlocked && (
                            <iframe
                                src={selectedChannel.url}
                                title={selectedChannel.name}
                                className="full-webview"
                                onError={() => openInAppBrowser(selectedChannel.url)}
                            />


                        )}

                        {iframeBlocked && (
                            <div
                                style={{
                                    width: "100%",
                                    height: "500px",
                                    border: "2px dashed #ff3b3b",
                                    borderRadius: "8px",
                                    marginTop: "16px",
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    padding: "16px",
                                    color: "#fff",
                                    textAlign: "center",
                                }}
                            >
                                <p>This channel cannot be embedded directly.</p>
                                <p>Opening inside app browser instead.</p>

                                <button
                                    onClick={() => openInAppBrowser(selectedChannel.url)}
                                    style={{
                                        backgroundColor: "#ff3b3b",
                                        padding: "10px 16px",
                                        borderRadius: "6px",
                                        border: "none",
                                        color: "#fff",
                                        fontWeight: "600",
                                        marginTop: "8px",
                                        cursor: "pointer"
                                    }}
                                >
                                    Watch Live
                                </button>
                            </div>
                        )}


                        <button
                            className="full-preview-close"
                            onClick={() => setSelectedChannel(null)}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}