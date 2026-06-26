import { useEffect, useRef } from "react";
import "./FloatingBannerAd.css";

export default function WebBannerAd({ adClient, adSlot, className = "" }) {
    const adRef = useRef(null);
    const pushedRef = useRef(false);

    useEffect(() => {
        if (pushedRef.current) return; // ⛔ prevent double push

        try {
            if (!window.adsbygoogleScriptLoaded) {
                const script = document.createElement("script");
                script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";
                script.async = true;
                script.crossOrigin = "anonymous";
                document.body.appendChild(script);
                window.adsbygoogleScriptLoaded = true;

                script.onload = () => {
                    if (!pushedRef.current && adRef.current) {
                        (window.adsbygoogle = window.adsbygoogle || []).push({});
                        pushedRef.current = true;
                    }
                };
            } else {
                if (adRef.current) {
                    (window.adsbygoogle = window.adsbygoogle || []).push({});
                    pushedRef.current = true;
                }
            }
        } catch (e) {
            console.warn("AdSense init skipped:", e);
        }
    }, []);

    return (
        <ins
            ref={adRef}
            className={`adsbygoogle ${className}`}
            style={{ display: "block" }}
            data-ad-client={adClient}
            data-ad-slot={adSlot}
            data-ad-format="auto"
            data-full-width-responsive="true"
        />
    );
}
