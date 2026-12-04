
(function () {
    "use strict";

    // ==========================================
    // IMAGE EDITOR PIXEL - COOKIE CONSENT SYSTEM
    // ==========================================

    const CONFIG = {
        measurementId: "G-Y4V50CDGWZ",
        storageKey: "iep_cookie_consent_v1",
        consentDays: 180,
        privacyUrl: "/privacy-policy"
    };

    let analyticsLoaded = false;
    let currentConsent = null;
    let banner = null;
    let settingsButton = null;

    const disableKey = "ga-disable-" + CONFIG.measurementId;

    // Disable analytics until permission is granted
    window[disableKey] = true;

    // ==========================================
    // CONSENT STORAGE
    // ==========================================

    function getConsent() {
        try {
            const raw = localStorage.getItem(CONFIG.storageKey);

            if (!raw) return null;

            const data = JSON.parse(raw);

            if (
                !data ||
                typeof data.analytics !== "boolean" ||
                !Number.isFinite(data.timestamp)
            ) {
                return null;
            }

            const maxAge =
                CONFIG.consentDays * 24 * 60 * 60 * 1000;

            if (
                Date.now() - data.timestamp > maxAge ||
                data.timestamp > Date.now()
            ) {
                localStorage.removeItem(CONFIG.storageKey);
                return null;
            }

            return data;

        } catch (error) {
            return null;
        }
    }

    function saveConsent(allowed) {

        currentConsent = {
            analytics: allowed === true,
            timestamp: Date.now()
        };

        try {
            localStorage.setItem(
                CONFIG.storageKey,
                JSON.stringify(currentConsent)
            );
        } catch (error) {
            // Continue without persistent storage
        }

        return currentConsent;
    }

    // ==========================================
    // GOOGLE ANALYTICS
    // ==========================================

    function loadAnalytics() {

        if (
            !currentConsent ||
            currentConsent.analytics !== true
        ) {
            return;
        }

        window[disableKey] = false;

        window.dataLayer = window.dataLayer || [];

        window.gtag = window.gtag || function () {
            window.dataLayer.push(arguments);
        };

        if (analyticsLoaded) {
            return;
        }

        analyticsLoaded = true;

        window.gtag("consent", "default", {
            analytics_storage: "granted",
            ad_storage: "denied",
            ad_user_data: "denied",
            ad_personalization: "denied"
        });

        window.gtag("js", new Date());

        window.gtag("config", CONFIG.measurementId, {
            allow_google_signals: false,
            allow_ad_personalization_signals: false
        });

        const script = document.createElement("script");

        script.id = "iep-google-analytics";
        script.async = true;

        script.src =
            "https://www.googletagmanager.com/gtag/js?id=" +
            encodeURIComponent(CONFIG.measurementId);

        script.onerror = function () {
            analyticsLoaded = false;
            script.remove();
        };

        document.head.appendChild(script);
    }

    // ==========================================
    // REMOVE ANALYTICS COOKIES
    // ==========================================

    function removeAnalyticsCookies() {

        const cookies = document.cookie.split(";");

        const hostname = window.location.hostname;

        const paths = ["/"];

        const segments = window.location.pathname.split("/");

        let path = "";

        for (const segment of segments) {

            if (!segment) continue;

            path += "/" + segment;

            paths.push(path);
            paths.push(path + "/");
        }

        cookies.forEach(function (cookie) {

            const name = cookie.split("=")[0].trim();

            if (
                name === "_ga" ||
                name.startsWith("_ga_") ||
                name === "_gid" ||
                name === "_gat" ||
                name.startsWith("_gat_")
            ) {

                paths.forEach(function (cookiePath) {

                    const expired =
                        name +
                        "=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=" +
                        cookiePath +
                        "; SameSite=Lax; Secure";

                    document.cookie = expired;

                    document.cookie =
                        expired + "; domain=" + hostname;

                    document.cookie =
                        expired + "; domain=." + hostname;
                });
            }
        });
    }

    function disableAnalytics() {

        window[disableKey] = true;

        if (analyticsLoaded && typeof window.gtag === "function") {

            window.gtag("consent", "update", {
                analytics_storage: "denied",
                ad_storage: "denied",
                ad_user_data: "denied",
                ad_personalization: "denied"
            });
        }

        removeAnalyticsCookies();
    }

    // ==========================================
    // COOKIE BANNER DESIGN
    // ==========================================

    function addStyles() {

        if (document.getElementById("iep-cookie-styles")) {
            return;
        }

        const style = document.createElement("style");

        style.id = "iep-cookie-styles";

        style.textContent = `

        #iep-cookie-banner,
        #iep-cookie-banner *,
        #iep-cookie-settings {
            box-sizing: border-box;
        }

        #iep-cookie-banner {
            position: fixed;
            bottom: 20px;
            left: 20px;
            width: 440px;
            max-width: calc(100% - 40px);
            max-height: calc(100vh - 40px);
            max-height: calc(100dvh - 40px);
            overflow-y: auto;
            background: #ffffff;
            color: #172033;
            border: 1px solid #e2e8f0;
            border-radius: 18px;
            padding: 24px;
            z-index: 2147483000;
            box-shadow: 0 10px 45px rgba(0,0,0,.18);
            font-family: Arial, sans-serif;
            text-align: left;
            line-height: 1.6;
        }

        #iep-cookie-banner[hidden],
        #iep-cookie-settings[hidden] {
            display: none !important;
        }

        .iep-cookie-heading {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 12px;
        }

        .iep-cookie-icon {
            font-size: 28px;
        }

        #iep-cookie-banner h2 {
            font-size: 20px;
            line-height: 1.4;
            color: #172033;
            margin: 0;
        }

        #iep-cookie-banner p {
            font-size: 14px;
            color: #475569;
            margin: 0 0 14px;
            line-height: 1.7;
        }

        #iep-cookie-banner a {
            color: #4338ca;
            font-size: 14px;
            text-decoration: underline;
        }

        .iep-cookie-actions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 10px;
            margin-top: 18px;
        }

        #iep-cookie-banner button {
            min-height: 44px;
            padding: 12px 10px;
            border-radius: 10px;
            font-family: inherit;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            line-height: 1.4;
            transition: background .15s;
        }

        #iep-cookie-accept,
        #iep-cookie-reject {
            background: #4f46e5;
            color: #ffffff;
            border: 1px solid #4f46e5;
        }

        #iep-cookie-accept:hover,
        #iep-cookie-reject:hover {
            background: #4338ca;
        }

        #iep-cookie-customize {
            grid-column: 1 / -1;
            background: #ffffff;
            border: 1px solid #cbd5e1;
            color: #334155;
        }

        #iep-cookie-customize:hover {
            background: #f1f5f9;
        }

        #iep-cookie-preferences {
            margin-top: 18px;
            padding: 15px;
            background: #f8fafc;
            border: 1px solid #e2e8f0;
            border-radius: 12px;
        }

        #iep-cookie-preferences[hidden] {
            display: none !important;
        }

        .iep-cookie-option {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 15px;
            margin-bottom: 10px;
            font-size: 14px;
        }

        .iep-cookie-required {
            color: #047857;
            font-size: 12px;
            font-weight: 600;
        }

        #iep-cookie-analytics {
            width: 21px;
            height: 21px;
            accent-color: #4f46e5;
            cursor: pointer;
            flex-shrink: 0;
        }

        #iep-cookie-save {
            width: 100%;
            background: #4f46e5;
            color: white;
            border: 1px solid #4f46e5;
        }

        #iep-cookie-save:hover {
            background: #4338ca;
        }

        #iep-cookie-settings {
            position: fixed;
            bottom: 12px;
            left: 12px;
            z-index: 2147482999;
            min-height: 36px;
            background: #ffffff;
            color: #334155;
            border: 1px solid #cbd5e1;
            border-radius: 20px;
            padding: 7px 13px;
            font-family: Arial, sans-serif;
            font-size: 12px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 3px 12px rgba(0,0,0,.10);
        }

        #iep-cookie-banner button:focus-visible,
        #iep-cookie-banner a:focus-visible,
        #iep-cookie-banner input:focus-visible,
        #iep-cookie-settings:focus-visible {
            outline: 3px solid #6366f1;
            outline-offset: 3px;
        }

        @media (max-width: 600px) {

            #iep-cookie-banner {
                left: 10px;
                bottom: 10px;
                width: calc(100% - 20px);
                max-width: none;
                max-height: calc(100vh - 20px);
                max-height: calc(100dvh - 20px);
                padding: 18px;
                border-radius: 15px;
            }

            #iep-cookie-banner h2 {
                font-size: 18px;
            }

            #iep-cookie-banner p {
                font-size: 13px;
            }

            #iep-cookie-settings {
                bottom: 8px;
                left: 8px;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #iep-cookie-banner button {
                transition: none;
            }
        }

        `;

        document.head.appendChild(style);
    }

    // ==========================================
    // CREATE COOKIE BANNER
    // ==========================================

    function createBanner() {

        if (banner) return;

        banner = document.createElement("section");

        banner.id = "iep-cookie-banner";

        banner.setAttribute(
            "aria-labelledby",
            "iep-cookie-title"
        );

        banner.hidden = true;

        banner.innerHTML = `

        <div class="iep-cookie-heading">

            <span class="iep-cookie-icon" aria-hidden="true">
                🍪
            </span>

            <h2 id="iep-cookie-title">
                Your Privacy Matters
            </h2>

        </div>

        <p>
            We use optional Google Analytics cookies
            to understand website traffic and improve
            our services.
        </p>

        <p>
            You can accept or reject analytics cookies.
            All image editing tools remain available
            regardless of your choice.
        </p>

        <a href="${CONFIG.privacyUrl}">
            Read our Privacy Policy
        </a>

        <div class="iep-cookie-actions">

            <button type="button" id="iep-cookie-accept">
                Accept All
            </button>

            <button type="button" id="iep-cookie-reject">
                Reject All
            </button>

            <button type="button"
                    id="iep-cookie-customize"
                    aria-expanded="false"
                    aria-controls="iep-cookie-preferences">
                Cookie Settings
            </button>

        </div>

        <div id="iep-cookie-preferences" hidden>

            <div class="iep-cookie-option">

                <strong>Essential Technologies</strong>

                <span class="iep-cookie-required">
                    Always Active
                </span>

            </div>

            <p>
                Required for basic website operation,
                security and remembering privacy choices.
            </p>

            <div class="iep-cookie-option">

                <label for="iep-cookie-analytics">
                    <strong>Analytics Cookies</strong>
                </label>

                <input type="checkbox"
                       id="iep-cookie-analytics">

            </div>

            <p>
                Optional cookies used to measure page
                visits and general website usage.
            </p>

            <button type="button" id="iep-cookie-save">
                Save Preferences
            </button>

        </div>

        `;

        document.body.appendChild(banner);

        document.getElementById(
            "iep-cookie-accept"
        ).addEventListener("click", function () {

            applyConsent(true);

        });

        document.getElementById(
            "iep-cookie-reject"
        ).addEventListener("click", function () {

            applyConsent(false);

        });

        document.getElementById(
            "iep-cookie-customize"
        ).addEventListener("click", function () {

            const preferences = document.getElementById(
                "iep-cookie-preferences"
            );

            preferences.hidden = !preferences.hidden;

            this.setAttribute(
                "aria-expanded",
                String(!preferences.hidden)
            );

        });

        document.getElementById(
            "iep-cookie-save"
        ).addEventListener("click", function () {

            const allowed = document.getElementById(
                "iep-cookie-analytics"
            ).checked;

            applyConsent(allowed);

        });
    }

    // ==========================================
    // COOKIE SETTINGS BUTTON
    // ==========================================

    function createSettingsButton() {

        if (settingsButton) return;

        settingsButton = document.createElement("button");

        settingsButton.id = "iep-cookie-settings";

        settingsButton.type = "button";

        settingsButton.textContent = "🍪 Cookie Settings";

        settingsButton.setAttribute(
            "aria-controls",
            "iep-cookie-banner"
        );

        settingsButton.setAttribute(
            "aria-expanded",
            "false"
        );

        settingsButton.hidden = true;

        settingsButton.addEventListener(
            "click",
            function () {

                showBanner(true);

            }
        );

        document.body.appendChild(settingsButton);
    }

    // ==========================================
    // SHOW AND HIDE BANNER
    // ==========================================

    function showBanner(moveFocus) {

        if (!banner) return;

        const checkbox = document.getElementById(
            "iep-cookie-analytics"
        );

        checkbox.checked = Boolean(
            currentConsent &&
            currentConsent.analytics
        );

        const preferences = document.getElementById(
            "iep-cookie-preferences"
        );

        preferences.hidden = true;

        document.getElementById(
            "iep-cookie-customize"
        ).setAttribute("aria-expanded", "false");

        banner.hidden = false;

        if (settingsButton) {

            settingsButton.hidden = true;

            settingsButton.setAttribute(
                "aria-expanded",
                "true"
            );
        }

        if (moveFocus) {

            document.getElementById(
                "iep-cookie-customize"
            ).focus();
        }
    }

    function hideBanner(moveFocus) {

        if (banner) {
            banner.hidden = true;
        }

        if (settingsButton) {

            settingsButton.hidden = false;

            settingsButton.setAttribute(
                "aria-expanded",
                "false"
            );

            if (moveFocus) {
                settingsButton.focus();
            }
        }
    }

    // ==========================================
    // APPLY USER CONSENT
    // ==========================================

    function applyConsent(allowed) {

        const wasLoaded = analyticsLoaded;

        saveConsent(allowed);

        if (allowed) {

            loadAnalytics();

        } else {

            disableAnalytics();

        }

        hideBanner(true);

        // Reload after withdrawal to unload analytics
        // and prevent continued use of the loaded tag.

        if (!allowed && wasLoaded) {

            let saved = false;

            try {
                const stored = getConsent();

                saved = Boolean(
                    stored && stored.analytics === false
                );

            } catch (error) {
                saved = false;
            }

            if (saved) {
                window.location.reload();
            }
        }
    }

    // ==========================================
    // PUBLIC COOKIE SETTINGS FUNCTION
    // ==========================================

    window.IEPCookieConsent = {

        open: function () {
            showBanner(true);
        },

        getConsent: function () {

            return currentConsent
                ? currentConsent.analytics
                : null;
        }

    };

    // ==========================================
    // SYNC CONSENT BETWEEN BROWSER TABS
    // ==========================================

    window.addEventListener("storage", function (event) {

        if (
            event.key !== CONFIG.storageKey &&
            event.key !== null
        ) {
            return;
        }

        currentConsent = getConsent();

        if (
            currentConsent &&
            currentConsent.analytics === true
        ) {

            loadAnalytics();
            hideBanner(false);

        } else {

            const wasLoaded = analyticsLoaded;

            disableAnalytics();

            if (wasLoaded) {

                window.location.reload();

            } else if (currentConsent) {

                hideBanner(false);

            } else {

                showBanner(false);
            }
        }
    });

    // ==========================================
    // INITIALIZE SYSTEM
    // ==========================================

    function initialize() {

        if (document.getElementById("iep-cookie-banner")) {
            return;
        }

        addStyles();

        createBanner();

        createSettingsButton();

        currentConsent = getConsent();

        if (!currentConsent) {

            disableAnalytics();

            showBanner(false);

            return;
        }

        if (currentConsent.analytics === true) {

            loadAnalytics();

        } else {

            disableAnalytics();
        }

        hideBanner(false);
    }

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initialize,
            { once: true }
        );

    } else {

        initialize();
    }

})();
