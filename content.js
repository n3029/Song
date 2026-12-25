// Keywords to detect song/music videos (case-insensitive)
const MUSIC_PATTERNS = [
  /\bofficial\s*(music\s*)?video\b/i,
  /\bofficial\s*audio\b/i,
  /\blyric(s|al)?\s*(video)?\b/i,
  /\bfull\s*(video\s*)?song\b/i,
  /\bvideo\s*song\b/i,
  /\b(ft\.|feat\.)\b/i,
  /\bjukebox\b/i,
  /\bmashup\b/i,
  /\bremix\b/i,
  /\blofi\b/i,
  /\bmusic\s*video\b/i,
  /\bsongs?\b/i,
  /^mix\s*[-–]/i
];

// Selectors for YouTube homepage and sidebar recommendation cards
const CARD_SELECTORS = [
  "ytd-rich-item-renderer",      // Homepage feed
  "ytd-compact-video-renderer",  // Watch page sidebar (classic)
  "ytd-compact-radio-renderer",  // YouTube Mixes in sidebar
  "yt-lockup-view-model"         // Newer YouTube sidebar/mix cards
].join(", ");

function isMusicRecommendation(card) {
  // 1. Always hide YouTube Mixes
  if (card.tagName.toLowerCase() === "ytd-compact-radio-renderer") {
    return true;
  }

  // 2. Hide Official Artist Channels (music note badge)
  if (card.querySelector('[aria-label="Official Artist Channel"]')) {
    return true;
  }

  // 3. Check title and channel text
  const text = card.innerText || "";

  // Auto-generated YouTube Music channels ("Artist - Topic") or VEVO
  if (/-\s*Topic\b/i.test(text) || /\bVEVO\b/i.test(text)) {
    return true;
  }

  // Match against music keywords
  return MUSIC_PATTERNS.some((pattern) => pattern.test(text));
}

function hideMusicRecommendations() {
  const cards = document.querySelectorAll(CARD_SELECTORS);
  cards.forEach((card) => {
    if (card.dataset.ytMusicChecked) return;
    card.dataset.ytMusicChecked = "true";

    if (isMusicRecommendation(card)) {
      card.style.display = "none";
    }
  });
}

// Run initially and watch for dynamically loaded recommendations
hideMusicRecommendations();

const observer = new MutationObserver(() => {
  hideMusicRecommendations();
});

observer.observe(document.body, {
  childList: true,
  subtree: true
});
