
/* ========================================
   Template Catalog
   ======================================== */

const ALLOWED_PLATFORMS = new Set([
    "instagram",
    "youtube",
    "presentation"
]);

const ALLOWED_FORMATS = new Set([
    "portrait",
    "square"
]);

const DEFAULT_FORMAT = "portrait";


/* ========================================
   DOM 참조
   ======================================== */

const platformView = document.querySelector(
    "[data-platform-view]"
);

const detailView = document.querySelector(
    "[data-detail-view]"
);

const platformButtons = Array.from(
    document.querySelectorAll("[data-platform]")
);

const platformDetails = Array.from(
    document.querySelectorAll("[data-platform-detail]")
);

const backButton = document.querySelector(
    "[data-platform-back]"
);

const formatTabs = Array.from(
    document.querySelectorAll("[data-format]")
);

const formatPanels = Array.from(
    document.querySelectorAll("[data-format-panel]")
);


/* ========================================
   목록 페이지 상태
   ======================================== */

let currentPlatform = null;
let currentFormat = DEFAULT_FORMAT;


/* ========================================
   입력 검증
   ======================================== */

function isValidPlatform(platform) {
    return (
        typeof platform === "string" &&
        ALLOWED_PLATFORMS.has(platform)
    );
}

function isValidFormat(format) {
    return (
        typeof format === "string" &&
        ALLOWED_FORMATS.has(format)
    );
}


/* ========================================
   URL 및 History
   ======================================== */

function getPlatformFromUrl() {
    const url = new URL(window.location.href);

    const values = url.searchParams.getAll("platform");

    if (values.length !== 1) {
        return null;
    }

    const platform = values[0];

    return isValidPlatform(platform)
        ? platform
        : null;
}

function createPlatformUrl(platform) {
    const url = new URL(window.location.href);

    if (platform === null) {
        url.searchParams.delete("platform");
    } else if (isValidPlatform(platform)) {
        url.searchParams.set("platform", platform);
    }

    return url;
}

function replaceCatalogHistory(platform) {
    window.history.replaceState(
        {
            templateCatalog: true,
            platform,
            openedFromList: false
        },
        "",
        createPlatformUrl(platform)
    );
}


/* ========================================
   인스타그램 규격 탭
   ======================================== */

function selectFormat(format, { focus = false } = {}) {
    if (!isValidFormat(format)) {
        return false;
    }

    currentFormat = format;

    formatTabs.forEach((tab) => {
        const isSelected = tab.dataset.format === format;

        tab.setAttribute(
            "aria-selected",
            String(isSelected)
        );

        tab.tabIndex = isSelected ? 0 : -1;

        if (isSelected && focus) {
            tab.focus();
        }
    });

    formatPanels.forEach((panel) => {
        panel.hidden =
            panel.dataset.formatPanel !== format;
    });

    return true;
}


/* ========================================
   플랫폼 목록 표시
   ======================================== */

function showPlatformList({ focus = false } = {}) {
    const previousPlatform = currentPlatform;

    currentPlatform = null;

    detailView.hidden = true;

    platformDetails.forEach((section) => {
        section.hidden = true;
    });

    platformView.hidden = false;

    selectFormat(DEFAULT_FORMAT);

    if (focus) {
        const previousButton = platformButtons.find(
            (button) => {
                return (
                    button.dataset.platform === previousPlatform
                );
            }
        );

        if (previousButton) {
            previousButton.focus({
                preventScroll: true
            });
        } else {
            platformView.querySelector("h1")?.focus({
                preventScroll: true
            });
        }
    }

    window.scrollTo(0, 0);
}


/* ========================================
   플랫폼 상세 표시
   ======================================== */

function showPlatformDetail(
    platform,
    { focus = false } = {}
) {
    if (!isValidPlatform(platform)) {
        return false;
    }

    const selectedSection = platformDetails.find(
        (section) => {
            return (
                section.dataset.platformDetail === platform
            );
        }
    );

    if (!selectedSection) {
        return false;
    }

    currentPlatform = platform;

    platformView.hidden = true;

    platformDetails.forEach((section) => {
        section.hidden = section !== selectedSection;
    });

    if (platform === "instagram") {
        selectFormat(DEFAULT_FORMAT);
    }

    detailView.hidden = false;

    if (focus) {
        selectedSection.querySelector("h1")?.focus({
            preventScroll: true
        });
    }

    window.scrollTo(0, 0);

    return true;
}


/* ========================================
   플랫폼 선택
   ======================================== */

function openPlatform(platform) {
    if (!isValidPlatform(platform)) {
        return;
    }

    if (currentPlatform !== null) {
        return;
    }

    if (!showPlatformDetail(platform, { focus: true })) {
        return;
    }

    window.history.pushState(
        {
            templateCatalog: true,
            platform,
            openedFromList: true
        },
        "",
        createPlatformUrl(platform)
    );
}


/* ========================================
   목록으로 돌아가기
   ======================================== */

function closePlatform() {
    if (currentPlatform === null) {
        return;
    }

    const state = window.history.state;

    const openedFromList =
        state?.templateCatalog === true &&
        state?.openedFromList === true &&
        state?.platform === currentPlatform;

    if (openedFromList) {
        window.history.back();
        return;
    }

    replaceCatalogHistory(null);

    showPlatformList({
        focus: true
    });
}


/* ========================================
   브라우저 History 변경 처리
   ======================================== */

function restoreCatalogView() {
    const platform = getPlatformFromUrl();

    if (
        platform !== null &&
        showPlatformDetail(platform, { focus: true })
    ) {
        return;
    }

    const url = new URL(window.location.href);

    if (url.searchParams.has("platform")) {
        replaceCatalogHistory(null);
    }

    showPlatformList({
        focus: true
    });
}


/* ========================================
   플랫폼 카드 이벤트
   ======================================== */

platformButtons.forEach((button) => {
    button.addEventListener("click", () => {
        openPlatform(button.dataset.platform);
    });
});


/* 목록 복귀 버튼 */

backButton.addEventListener("click", closePlatform);


/* ========================================
   인스타그램 탭 이벤트
   ======================================== */

formatTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
        if (currentPlatform !== "instagram") {
            return;
        }

        selectFormat(tab.dataset.format);
    });

    tab.addEventListener("keydown", (event) => {
        if (currentPlatform !== "instagram") {
            return;
        }

        const formats = Array.from(ALLOWED_FORMATS);

        const currentIndex = formats.indexOf(currentFormat);

        let nextIndex = currentIndex;

        switch (event.key) {
            case "ArrowLeft":
                nextIndex =
                    (currentIndex - 1 + formats.length) %
                    formats.length;
                break;

            case "ArrowRight":
                nextIndex =
                    (currentIndex + 1) % formats.length;
                break;

            case "Home":
                nextIndex = 0;
                break;

            case "End":
                nextIndex = formats.length - 1;
                break;

            default:
                return;
        }

        event.preventDefault();

        selectFormat(
            formats[nextIndex],
            { focus: true }
        );
    });
});


/* 브라우저 뒤로가기 및 앞으로가기 */

window.addEventListener(
    "popstate",
    restoreCatalogView
);


/* ========================================
   초기화
   ======================================== */

function initializeCatalog() {
    const platform = getPlatformFromUrl();

    const state = window.history.state;

    const hasMatchingHistory =
        state?.templateCatalog === true &&
        state?.platform === platform;

    if (!hasMatchingHistory) {
        replaceCatalogHistory(platform);
    }

    if (
        platform !== null &&
        showPlatformDetail(platform)
    ) {
        return;
    }

    const url = new URL(window.location.href);

    if (url.searchParams.has("platform")) {
        replaceCatalogHistory(null);
    }

    showPlatformList();
}

initializeCatalog();
