(() => {
  if (window.__emdbCollectionFloatingPlayerInit) return;
  window.__emdbCollectionFloatingPlayerInit = true;

  const cards = Array.from(document.querySelectorAll('.track-card'));
  const isOptedInSongPage = Boolean(document.currentScript?.hasAttribute('data-song-player'));
  const isSongPage = window.location.pathname.startsWith('/beatles-project/songs/') || isOptedInSongPage;
  const isCollectionPage = window.location.pathname.startsWith('/collections/');
  const usesAutoCollapse = isOptedInSongPage || isCollectionPage;
  if (!cards.length && !isSongPage) return;
  const inlineRatingsEnabled = !document.querySelector('[data-ratings-disabled]');
  const editableRatingsEnabled = inlineRatingsEnabled;

  const styleId = 'collection-floating-player-style';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
.track-media-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  flex-shrink: 0;
}

.track-play-btn {
  display: block !important;
  width: 72px;
  margin-top: 2px;
  border: 1px solid #333;
  background: #101010;
  color: #cfcfcf;
  border-radius: 8px;
  padding: 5px 6px;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
  transition: border-color 120ms ease, color 120ms ease, background-color 120ms ease;
}

.track-play-btn:hover,
.track-play-btn:focus-visible,
.track-play-btn.is-active {
  border-color: #E21C21;
  color: #fff;
  background: #1a1a1a;
  outline: none;
}

.track-play-btn:disabled {
  opacity: 0.45;
  cursor: default;
}

.track-card.is-current-track {
  border-color: #E21C21;
}

.track-inline-ratings {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-top: 2px;
  min-height: 24px;
}

.track-inline-rating {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  line-height: 1;
  color: #fff;
}

.track-inline-rating .star {
  font-size: 14px;
  line-height: 1;
}

.track-inline-rating.overall .star {
  color: #f5c518;
}

.track-inline-rating.user .star {
  color: #E21C21;
}

.track-inline-rating .rate-track-btn {
  border: 1px solid #333;
  border-radius: 8px;
  background: #101010;
  color: #cfcfcf;
  padding: 5px 6px;
  font: inherit;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  cursor: pointer;
}

.track-inline-rating .rate-track-btn:hover,
.track-inline-rating .rate-track-btn:focus-visible {
  border-color: #E21C21;
  color: #fff;
  background: #1a1a1a;
  outline: none;
}

.track-inline-rating .rate-track-btn .star { color: #E21C21; }
.track-inline-rating.user.is-awaiting-rating > .star,
.track-inline-rating.user.is-awaiting-rating > .value { display: none; }
.track-inline-rating.user.is-editable { cursor: pointer; }
.track-inline-rating.user.is-editable:focus-visible { outline: 2px solid rgba(226,28,33,0.35); outline-offset: 2px; }

.track-inline-rating.is-hidden {
  display: none;
}

.track-inline-rating .value {
  color: #fff;
  font-variant-numeric: tabular-nums;
}

.collection-rating-popup.rating-popup {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.75);
  display: none;
  align-items: center;
  justify-content: center;
  z-index: 999;
}
.collection-rating-popup.rating-popup.open { display: flex; }
.collection-rating-popup .popup-content {
  background: #111;
  padding: 1rem 0.9rem;
  border-radius: 6px;
  background: #111;
  text-align: center;
  max-width: 92vw;
  width: auto;
  box-sizing: border-box;
  z-index: 1000;
}
.collection-rating-popup .popup-title { margin-bottom: 10px; font-size: 16px; }
.collection-rating-popup .popup-stars { display: flex; gap: 6px; justify-content: center; margin-bottom: 12px; flex-wrap: nowrap; }
.collection-rating-popup .star-item { display: flex; flex-direction: column; align-items: center; width: auto; margin: 2px; flex: 0 0 auto; }
.collection-rating-popup .star {
  color: #666;
  font-size: clamp(18px, 6vw, 30px);
  line-height: 1;
  cursor: pointer;
  display: block;
  pointer-events: auto;
}
.collection-rating-popup .star.preview,
.collection-rating-popup .star.active,
.collection-rating-popup .star:hover { color: #E21C21 !important; text-shadow: 0 0 8px rgba(226,28,33,0.6); }
.collection-rating-popup .star-number { font-size: 12px; color: #aaa; margin-top: 4px; }
.collection-rating-popup .popup-close { font-size: 13px; color: #aaa; cursor: pointer; }
@media (max-width: 420px) {
  .collection-rating-popup .star { font-size: clamp(16px, 7.5vw, 24px); }
  .collection-rating-popup .popup-stars { gap: 3px; }
  .collection-rating-popup .star-number { font-size: 11px; }
}

.playlist-panel { display: flex; flex-direction: column; gap: 12px; }
.playlist-player { width: 100%; }
.playlist-container {
  position: static;
  display: none;
}
.player-divider {
  width: 100%;
  height: 1px;
  background: rgba(255,255,255,0.08);
  margin: 6px 0 12px 0;
}
.playlist-container .section-heading {
  font-size: clamp(18px, 4.5vw, 22px);
  font-weight: 800;
}
.playlist-embed {
  width: 100%;
  height: 420px;
  border-radius: 4px;
  border: none;
  position: static;
  background: #000;
}
.now-playing-controls {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  border-top: 1px solid #222;
  padding-top: 10px;
  flex-wrap: nowrap;
}
.now-playing-btn {
  background: transparent;
  border: none;
  color: #E21C21;
  font-size: 22px;
  line-height: 1;
  width: 34px;
  height: 34px;
  border-radius: 4px;
  cursor: pointer;
}
.now-playing-btn:disabled { opacity: 0.4; cursor: default; }
.now-playing-title {
  font-size: 18px;
  font-weight: 800;
  color: #fff;
  text-align: center;
  flex: 1 1 auto;
  min-width: 0;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  cursor: pointer;
}
.now-playing-title.expanded {
  overflow-x: auto;
  text-overflow: clip;
  -webkit-overflow-scrolling: touch;
  scrollbar-width: none;
}
.now-playing-title.expanded::-webkit-scrollbar { display: none; }
.now-playing-center {
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1 1 auto;
  min-width: 0;
}
.now-playing-center .now-playing-title { flex: 0 1 auto; }
.player-expand-btn {
  display: none;
  border: none;
  background: transparent;
  color: #E21C21;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  padding: 0 4px;
  margin: 0 0 6px;
}
.player-collapse-btn {
  position: absolute;
  top: 8px;
  right: 8px;
  z-index: 2;
  border: 1px solid #333;
  background: #101010;
  color: #cfcfcf;
  border-radius: 6px;
  min-width: 44px;
  height: 24px;
  padding: 0 8px;
  line-height: 1;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
}
.player-expand-btn:hover,
.player-expand-btn:focus-visible {
  color: #ff3a3f;
  outline: none;
}
.player-collapse-btn:hover {
  color: #cfcfcf;
  border-color: #E21C21;
}
.player-collapse-btn:focus-visible {
  color: #fff;
  border-color: #E21C21;
  outline: none;
}
.playlist-container.is-collapsed .section-heading,
.playlist-container.is-collapsed .playlist-player,
.playlist-container.is-collapsed .player-collapse-btn { display: none; }
.playlist-container.is-collapsed .now-playing-controls {
  border-top: none;
  padding-top: 0;
}
.playlist-container.is-collapsed .player-expand-btn { display: inline-block; }
#collectionPlayer.player-auto-collapse.is-collapsed .playlist-panel { gap: 0; }
#collectionPlayer.player-auto-collapse.is-collapsed .now-playing-controls { padding-top: 0; }

#collectionPlayer.player-auto-collapse .player-reveal {
  display: grid;
  grid-template-rows: 1fr;
  transition: grid-template-rows 500ms cubic-bezier(.2,.9,.2,1);
}
#collectionPlayer.player-auto-collapse .playlist-player {
  position: relative;
  max-height: none;
  overflow: visible;
  opacity: 1;
  margin: 0;
}
#collectionPlayer.player-auto-collapse .playlist-embed {
  position: relative;
  inset: auto;
  display: block;
  height: 420px;
}
#collectionPlayer.player-auto-collapse.is-floating .playlist-embed {
  height: clamp(200px, 35vh, 260px);
}
@media (max-width: 720px) {
  #collectionPlayer.player-auto-collapse .playlist-embed { height: 320px; }
  #collectionPlayer.player-auto-collapse.is-floating .playlist-embed {
    height: clamp(120px, 22vh, 160px);
  }
}
#collectionPlayer.player-auto-collapse .player-reveal-content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-height: 0;
  overflow: hidden;
}
#collectionPlayer.player-auto-collapse.is-collapsed .player-reveal { grid-template-rows: 0fr; }
#collectionPlayer.player-auto-collapse.is-collapsed .section-heading,
#collectionPlayer.player-auto-collapse.is-collapsed .playlist-player { display: block; }
#collectionPlayer.player-auto-collapse.is-collapsed .player-collapse-btn {
  display: block;
  visibility: hidden;
}
@media (prefers-reduced-motion: reduce) {
  #collectionPlayer.player-auto-collapse .player-reveal { transition: none; }
}

#collectionPlayer.player-with-collapsed-bar.is-collapsed {
  border-top: 0;
  border-radius: 0 0 10px 10px;
}
#collectionPlayer.player-with-collapsed-bar .player-collapsed-bar { display: none; }
#collectionPlayer.player-with-collapsed-bar.is-collapsed .player-collapsed-bar {
  position: absolute;
  bottom: 100%;
  left: -1px;
  right: -1px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 28px;
  border: 1px solid #333;
  border-bottom: 0;
  border-radius: 6px 6px 0 0;
  background: #101010;
  cursor: pointer;
  touch-action: manipulation;
}
.player-collapsed-action {
  border: 0;
  background: transparent;
  color: #cfcfcf;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  padding: 3px 6px;
}
.player-collapsed-action:hover,
.player-collapsed-action:focus-visible {
  color: #E21C21;
  outline: none;
}
#collectionPlayer.player-with-collapsed-bar .player-collapsed-bar:hover:not(:has(.player-collapsed-action:last-child:hover)) .player-collapsed-action:first-child {
  color: #E21C21;
}

.playlist-container.is-floating {
  display: block;
  position: fixed;
  right: 16px;
  bottom: 16px;
  width: min(420px, calc(100vw - 24px));
  margin: 0;
  padding: 10px;
  border: 1px solid #2b2b2b;
  border-radius: 10px;
  background: rgba(11, 11, 11, 0.95);
  box-shadow: 0 14px 34px rgba(0, 0, 0, 0.55);
  z-index: 999;
  backdrop-filter: blur(3px);
}

.playlist-container.is-floating .player-divider {
  display: none;
}

.playlist-container.is-floating .section-heading {
  cursor: grab;
  user-select: none;
  touch-action: none;
}

.playlist-container.is-floating.is-dragging .section-heading {
  cursor: grabbing;
}

.playlist-container.is-floating .playlist-embed {
  height: clamp(200px, 35vh, 260px);
}

@media (max-width: 520px) {
  .track-play-btn {
    width: 64px;
    font-size: 9px;
  }

  .track-inline-ratings {
    gap: 8px;
  }

  .track-inline-rating {
    font-size: 12px;
  }
}

@media (max-width: 720px){
  .playlist-embed { height: 320px; }
  .now-playing-controls { gap: 8px; }
  .now-playing-btn { font-size: 18px; width: 28px; height: 28px; }
  .playlist-container .section-heading { font-size: clamp(18px, 5vw, 20px); }
  .now-playing-title { max-width: 100%; font-size: 16px; font-weight: 800; }
  .playlist-container.is-floating {
    width: min(320px, calc(100vw - 28px));
    left: 50%;
    right: auto;
    bottom: 22px;
    transform: translateX(-50%);
    padding: 8px;
    border-radius: 8px;
  }
  .playlist-container.is-floating .section-heading {
    font-size: 15px;
    touch-action: auto;
  }
  .playlist-container.is-floating .playlist-panel {
    gap: 8px;
  }
  .playlist-container.is-floating .playlist-embed {
    height: clamp(120px, 22vh, 160px);
  }
  .playlist-container.is-floating .now-playing-controls {
    padding-top: 8px;
  }
}
`;
    document.head.appendChild(style);
  }

  let playerWrapper = document.getElementById('collectionPlayer');
  if (!playerWrapper) {
    const host = document.querySelector('main.non-album-page') || document.querySelector('main') || document.body;
    playerWrapper = document.createElement('div');
    playerWrapper.className = 'singles-container playlist-container';
    playerWrapper.id = 'collectionPlayer';
    playerWrapper.setAttribute('aria-label', 'Main collection player');
    playerWrapper.innerHTML = `
      <div class="player-divider" aria-hidden="true"></div>
      <div class="section-heading" id="collectionPlayerHeading">Music Player</div>
      <div class="playlist-panel">
        <div class="video-player open playlist-player">
          <iframe class="playlist-embed" id="collectionPlaylistPlayer" src="about:blank" title="Now Playing" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
        </div>
        <div class="now-playing-controls">
          <button class="now-playing-btn" id="collectionPrevBtn" type="button" aria-label="Previous track">⏮</button>
          <div class="now-playing-title" id="collectionNowPlayingTitle">Choose a track</div>
          <button class="now-playing-btn" id="collectionNextBtn" type="button" aria-label="Next track">⏭</button>
        </div>
      </div>
    `;
    host.appendChild(playerWrapper);
  }

  const playerSection = document.getElementById('collectionPlayer');
  const playerFrame = document.getElementById('collectionPlaylistPlayer');
  const playerTitle = document.getElementById('collectionNowPlayingTitle');
  const playerHeading = document.getElementById('collectionPlayerHeading');
  const prevBtn = document.getElementById('collectionPrevBtn');
  const nextBtn = document.getElementById('collectionNextBtn');
  if (!playerSection || !playerFrame || !playerTitle || !playerHeading || !prevBtn || !nextBtn) return;

  document.addEventListener('collection-player-play', () => {
    if (songVideo && songVideoButton && songVideo.classList.contains('open')) {
      songVideoButton.click();
    }
  });

  const playerPanel = playerSection.querySelector('.playlist-panel');
  const controls = playerSection.querySelector('.now-playing-controls');
  if (!playerPanel || !controls) return;
  if (isCollectionPage) playerSection.classList.add('collection-page-player');
  if (isSongPage || isCollectionPage) playerSection.classList.add('player-with-collapsed-bar');
  const songVideo = document.getElementById('songVideo');
  const songVideoButton = document.getElementById('playBtn');
  if (isOptedInSongPage && songVideoButton) songVideoButton.setAttribute('aria-controls', 'collectionPlayer');

  let collapseBtn = playerSection.querySelector('.player-collapse-btn');
  if (!collapseBtn) {
    collapseBtn = document.createElement('button');
    collapseBtn.className = 'player-collapse-btn';
    collapseBtn.type = 'button';
    collapseBtn.textContent = 'Hide';
    collapseBtn.setAttribute('aria-label', 'Hide player');
    playerPanel.before(collapseBtn);
  }

  let collapsedBar = playerSection.querySelector('.player-collapsed-bar');
  if ((isSongPage || isCollectionPage) && !collapsedBar) {
    collapsedBar = document.createElement('div');
    collapsedBar.className = 'player-collapsed-bar';
    collapsedBar.setAttribute('aria-label', 'Collapsed player controls');
    collapsedBar.innerHTML = `
      <button class="player-collapsed-action" type="button" aria-label="Open full player" aria-expanded="false">o</button>
      <button class="player-collapsed-action" type="button" aria-label="Close player">×</button>
    `;
    playerPanel.before(collapsedBar);
  }

  let playerReveal = null;
  if (usesAutoCollapse) {
    const playlistPlayer = playerPanel.querySelector('.playlist-player');
    if (!playlistPlayer) return;
    playerSection.classList.add('player-auto-collapse');
    // Song pages use .video-player for their separate music-video embeds.
    if (isOptedInSongPage) playlistPlayer.classList.remove('video-player');
    playerReveal = document.createElement('div');
    playerReveal.className = 'player-reveal';
    const revealContent = document.createElement('div');
    revealContent.className = 'player-reveal-content';
    playerReveal.appendChild(revealContent);
    controls.before(playerReveal);
    revealContent.append(playerHeading, collapseBtn, playlistPlayer);
  }

  let expandBtn = controls.querySelector('.player-expand-btn');
  if (!expandBtn) {
    const center = document.createElement('div');
    center.className = 'now-playing-center';
    expandBtn = document.createElement('button');
    expandBtn.className = 'player-expand-btn';
    expandBtn.type = 'button';
    expandBtn.textContent = '▶';
    expandBtn.setAttribute('aria-label', 'Play or pause');
    playerTitle.before(center);
    center.append(expandBtn, playerTitle);
  }

  const tracks = [];
  let headerTrack = null;
  let currentTrack = null;
  let isPlaying = false;
  let playerFrameLoaded = false;
  let playerFrameHasVideo = Boolean(playerFrame.src && playerFrame.src !== 'about:blank');
  let playbackRequestId = 0;
  let activePointerId = null;
  let dragOffsetX = 0;
  let dragOffsetY = 0;
  let isCollapsed = false;
  let autoCollapseTimer = null;

  const isMobileViewport = () => window.matchMedia('(max-width: 720px)').matches;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const clampFloatingPosition = (left, top) => {
    const rect = playerSection.getBoundingClientRect();
    const maxLeft = Math.max(8, window.innerWidth - rect.width - 8);
    const maxTop = Math.max(8, window.innerHeight - rect.height - 8);
    return {
      left: clamp(left, 8, maxLeft),
      top: clamp(top, 8, maxTop),
    };
  };

  const resetFloatingPosition = () => {
    playerSection.classList.remove('is-dragging', 'was-dragged');
    playerSection.style.left = '';
    playerSection.style.top = '';
    playerSection.style.right = '';
    playerSection.style.bottom = '';
  };

  const setCollapsed = (collapsed) => {
    window.clearTimeout(autoCollapseTimer);
    autoCollapseTimer = null;
    isCollapsed = collapsed;
    playerSection.classList.toggle('is-collapsed', collapsed);
    if (playerReveal) {
      playerReveal.inert = collapsed;
      playerReveal.setAttribute('aria-hidden', String(collapsed));
    }
    collapseBtn.setAttribute('aria-expanded', String(!collapsed));
    playerTitle.setAttribute('aria-expanded', String(!collapsed));
    const restoreButton = collapsedBar?.querySelector('[aria-label="Open full player"]');
    if (restoreButton) restoreButton.setAttribute('aria-expanded', String(!collapsed));
  };

  const keepFloatingInViewport = () => {
    if (!playerSection.classList.contains('is-floating') || !playerSection.classList.contains('was-dragged')) return;
    const left = parseFloat(playerSection.style.left || '0');
    const top = parseFloat(playerSection.style.top || '0');
    if (!Number.isFinite(left) || !Number.isFinite(top)) return;
    const clamped = clampFloatingPosition(left, top);
    playerSection.style.left = `${clamped.left}px`;
    playerSection.style.top = `${clamped.top}px`;
  };

  const startPlayerDrag = (event) => {
    if (!playerSection.classList.contains('is-floating')) return;
    if (isMobileViewport()) return;
    if (event.button !== undefined && event.button !== 0) return;

    const rect = playerSection.getBoundingClientRect();
    activePointerId = event.pointerId;
    dragOffsetX = event.clientX - rect.left;
    dragOffsetY = event.clientY - rect.top;

    playerSection.classList.add('is-dragging', 'was-dragged');
    playerSection.style.right = 'auto';
    playerSection.style.bottom = 'auto';
    playerHeading.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  };

  const movePlayerDrag = (event) => {
    if (activePointerId !== event.pointerId) return;
    const nextLeft = event.clientX - dragOffsetX;
    const nextTop = event.clientY - dragOffsetY;
    const clamped = clampFloatingPosition(nextLeft, nextTop);
    playerSection.style.left = `${clamped.left}px`;
    playerSection.style.top = `${clamped.top}px`;
  };

  const endPlayerDrag = (event) => {
    if (activePointerId !== event.pointerId) return;
    activePointerId = null;
    playerSection.classList.remove('is-dragging');
    playerHeading.releasePointerCapture?.(event.pointerId);
  };

  playerHeading.addEventListener('pointerdown', startPlayerDrag);
  playerHeading.addEventListener('pointermove', movePlayerDrag);
  playerHeading.addEventListener('pointerup', endPlayerDrag);
  playerHeading.addEventListener('pointercancel', endPlayerDrag);
  window.addEventListener('resize', keepFloatingInViewport);

  const makeAutoplaySrc = (src, autoplay, startSeconds = null) => {
    if (!src) return '';
    const cleaned = src
      .replace(/([?&])autoplay=1(&|$)/, '$1')
      .replace(/([?&])enablejsapi=1(&|$)/, '$1')
      .replace(/([?&])origin=[^&]+(&|$)/, '$1')
      .replace(/[?&]$/, '');
    const params = [];
    if (autoplay) params.push('autoplay=1');
    if (startSeconds !== null) params.push(`start=${startSeconds}`);
    params.push('enablejsapi=1');
    if (window.location && window.location.origin && window.location.origin !== 'null') {
      params.push(`origin=${encodeURIComponent(window.location.origin)}`);
    }
    return `${cleaned}${cleaned.includes('?') ? '&' : '?'}${params.join('&')}`;
  };

  const navigatePlayerFrame = (src) => {
    if (isCollectionPage && playerFrame.parentNode) {
      // Reinserting the iframe loads the new src without adding a Back-button entry.
      const parent = playerFrame.parentNode;
      const next = playerFrame.nextSibling;
      parent.removeChild(playerFrame);
      playerFrame.src = src;
      parent.insertBefore(playerFrame, next);
    } else {
      playerFrame.src = src;
    }
    playerFrameHasVideo = src !== 'about:blank';
  };

  const postPlayerCommand = (funcName, args = []) => {
    try {
      playerFrame.contentWindow?.postMessage(JSON.stringify({
        event: 'command',
        func: funcName,
        args,
      }), '*');
    } catch (error) {
      /* best effort */
    }
  };

  const getVideoIdFromSrc = (src) => {
    if (!src) return '';
    const match = String(src).match(/\/embed\/([^?&/]+)/i);
    return match ? match[1] : '';
  };

  const bindPlayerStateListener = () => {
    postPlayerCommand('addEventListener', ['onStateChange']);
  };

  let ratingClient = null;
  let currentUserId = null;
  let activeRatingTrack = null;
  const ratingPopup = inlineRatingsEnabled ? document.createElement('div') : null;
  if (ratingPopup) {
    ratingPopup.className = 'collection-rating-popup rating-popup';
    ratingPopup.innerHTML = `
      <div class="popup-content" role="dialog" aria-modal="true" aria-labelledby="collectionRatingTitle">
        <div class="popup-title" id="collectionRatingTitle">Rate this song</div>
        <div class="popup-stars" aria-label="Choose a rating"></div>
        <div class="popup-close" role="button" tabindex="0">Remove rating</div>
      </div>
    `;
    document.body.appendChild(ratingPopup);
  }

  const SUPABASE_URL = 'https://lbxpucsgwgtamolvjuep.supabase.co';
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxieHB1Y3Nnd2d0YW1vbHZqdWVwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE0OTM1MjcsImV4cCI6MjA4NzA2OTUyN30.KvC6zRMZtE8owQiXleNqlQvaoKoYL-NQQJr0928K3iY';

  const parseSongPath = (href) => {
    if (!href) return null;
    try {
      const url = new URL(href, window.location.href);
      const match = url.pathname.match(/^\/songs\/([^/]+)\/([^/.]+)\.html$/i);
      if (!match) return null;
      return {
        albumSlug: match[1].toLowerCase(),
        songSlug: match[2].toLowerCase(),
      };
    } catch (error) {
      return null;
    }
  };

  const positionRatingRow = (track) => {
    if (!track || !track.ratingRow || !track.meta) return;
    const details = track.meta.querySelector(':scope > .track-details');
    if (track.card.classList.contains('show-details') && details) {
      const chartLine = details.querySelector(':scope > .track-chart-performance');
      if (chartLine) {
        if (track.ratingRow.parentElement !== details || track.ratingRow.nextElementSibling !== chartLine) {
          details.insertBefore(track.ratingRow, chartLine);
        }
      } else if (track.ratingRow.parentElement !== details || track.ratingRow !== details.lastElementChild) {
        details.appendChild(track.ratingRow);
      }
      return;
    }

    const anchor = track.meta.querySelector(':scope > .track-album')
      || track.meta.querySelector(':scope > .track-artist')
      || track.meta.querySelector(':scope > .track-title-row')
      || track.meta.firstElementChild;
    if (!anchor) return;

    if (track.ratingRow.parentElement !== track.meta) {
      track.meta.insertBefore(track.ratingRow, anchor.nextSibling);
      return;
    }

    if (track.ratingRow.previousElementSibling !== anchor) {
      track.meta.insertBefore(track.ratingRow, anchor.nextSibling);
    }
  };

  const updateRatingDisplay = (track, overallValue, userValue, showUser = true) => {
    if (!track || !track.ratingRow) return;
    const overallEl = track.ratingRow.querySelector('.track-inline-rating.overall .value');
    const userBlock = track.ratingRow.querySelector('.track-inline-rating.user');
    const userEl = track.ratingRow.querySelector('.track-inline-rating.user .value');
    if (overallEl) overallEl.textContent = overallValue;
    if (userEl) userEl.textContent = userValue;
    if (!userBlock) return;
    userBlock.classList.toggle('is-hidden', !inlineRatingsEnabled && !showUser);
    if (!inlineRatingsEnabled) return;
    const rateButton = userBlock.querySelector('.rate-track-btn');
    userBlock.classList.toggle('is-awaiting-rating', !showUser);
    userBlock.classList.toggle('is-editable', editableRatingsEnabled && showUser);
    if (showUser) {
      rateButton?.remove();
      if (editableRatingsEnabled) {
        userBlock.setAttribute('role', 'button');
        userBlock.setAttribute('tabindex', '0');
        userBlock.setAttribute('aria-label', `Edit your rating for ${track.title}`);
        userBlock.onclick = () => void openRatingPopup(track);
        userBlock.onkeydown = (event) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            void openRatingPopup(track);
          }
        };
      }
      return;
    }
    userBlock.removeAttribute('role');
    userBlock.removeAttribute('tabindex');
    userBlock.removeAttribute('aria-label');
    userBlock.onclick = null;
    userBlock.onkeydown = null;
    if (!rateButton) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'rate-track-btn';
      button.innerHTML = '<span class="star" aria-hidden="true">★</span> Rate';
      button.addEventListener('click', () => void openRatingPopup(track));
      userBlock.appendChild(button);
    }
  };

  const loadRatings = async () => {
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return;

    const keyedTracks = tracks.filter((track) => track.pathInfo && track.pathInfo.albumSlug && track.pathInfo.songSlug);
    if (!keyedTracks.length) return;

    const client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    ratingClient = client;
    const readClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });

    const albumSlugs = Array.from(new Set(keyedTracks.map((track) => track.pathInfo.albumSlug)));
    const songSlugs = Array.from(new Set(keyedTracks.map((track) => track.pathInfo.songSlug)));

    const { data: albumRows, error: albumError } = await readClient
      .from('albums')
      .select('id,slug')
      .in('slug', albumSlugs);
    if (albumError || !albumRows || !albumRows.length) return;

    const albumIdBySlug = new Map(albumRows.map((row) => [String(row.slug || '').toLowerCase(), row.id]));
    const albumIds = Array.from(new Set(albumRows.map((row) => row.id))).filter(Boolean);
    if (!albumIds.length) return;

    const { data: songRows, error: songError } = await readClient
      .from('songs')
      .select('id,slug,album_id')
      .in('slug', songSlugs)
      .in('album_id', albumIds);
    if (songError || !songRows || !songRows.length) return;

    const songIdByKey = new Map();
    songRows.forEach((row) => {
      const rowSlug = String(row.slug || '').toLowerCase();
      const albumSlug = albumRows.find((a) => a.id === row.album_id)?.slug;
      const albumSlugLower = String(albumSlug || '').toLowerCase();
      if (!rowSlug || !albumSlugLower) return;
      songIdByKey.set(`${albumSlugLower}/${rowSlug}`, row.id);
    });

    const songIds = [];
    keyedTracks.forEach((track) => {
      const key = `${track.pathInfo.albumSlug}/${track.pathInfo.songSlug}`;
      const songId = songIdByKey.get(key);
      if (songId) {
        track.songId = songId;
        songIds.push(songId);
      }
    });

    const uniqueSongIds = Array.from(new Set(songIds));
    if (!uniqueSongIds.length) return;

    const ratingRows = [];
    for (let from = 0; ; from += 1000) {
      const { data, error } = await readClient
        .from('song_ratings')
        .select('song_id,rating,vote_weight')
        .in('song_id', uniqueSongIds)
        .order('song_id').order('user_id')
        .range(from, from + 999);
      if (error || !data) break;
      ratingRows.push(...data);
      if (data.length < 1000) break;
    }

    const overallMap = new Map();
    (ratingRows || []).forEach((row) => {
      const songId = row.song_id;
      const rating = Number(row.rating);
      if (!songId || !Number.isFinite(rating)) return;
      const weight = Number(row.vote_weight ?? 1);
      const current = overallMap.get(songId) || { total: 0, count: 0 };
      current.total += rating * weight;
      current.count += weight;
      overallMap.set(songId, current);
    });

    let userMap = new Map();
    try {
      const { data: sessionData } = await client.auth.getSession();
      const userId = sessionData?.session?.user?.id;
      currentUserId = userId || null;
      if (userId) {
        const { data: userRows } = await client
          .from('song_ratings')
          .select('song_id,rating')
          .eq('user_id', userId)
          .in('song_id', uniqueSongIds);
        userMap = new Map((userRows || []).map((row) => [row.song_id, Number(row.rating)]));
      }
    } catch (error) {
      /* no session/user rating available */
    }

    tracks.forEach((track) => {
      if (!track.songId) {
        updateRatingDisplay(track, '-', '-', false);
        return;
      }
      const overall = overallMap.get(track.songId);
      const overallText = overall && overall.count ? (overall.total / overall.count).toFixed(1) : '-';
      track.overallRating = overallText;
      const userRating = userMap.get(track.songId);
      const hasUserRating = Number.isFinite(userRating) && userRating > 0;
      const userText = hasUserRating ? String(userRating) : '-';
      updateRatingDisplay(track, overallText, userText, hasUserRating);
    });
  };

  const closeRatingPopup = () => {
    ratingPopup?.classList.remove('open');
    activeRatingTrack = null;
  };

  const saveCollectionRating = async (value) => {
    if (!activeRatingTrack || !ratingClient || !currentUserId) return;
    const { error } = await ratingClient.from('song_ratings').upsert({
      song_id: activeRatingTrack.songId,
      user_id: currentUserId,
      rating: value,
    }, { onConflict: 'song_id,user_id' });
    if (error) return;
    updateRatingDisplay(activeRatingTrack, activeRatingTrack.overallRating || '-', String(value), true);
    closeRatingPopup();
    void loadRatings();
  };

  const removeCollectionRating = async () => {
    if (!activeRatingTrack || !ratingClient || !currentUserId) return;
    const { error } = await ratingClient
      .from('song_ratings')
      .delete()
      .eq('song_id', activeRatingTrack.songId)
      .eq('user_id', currentUserId);
    if (error) return;
    updateRatingDisplay(activeRatingTrack, activeRatingTrack.overallRating || '-', '-', false);
    closeRatingPopup();
    void loadRatings();
  };

  const openRatingPopup = async (track) => {
    if (!ratingPopup || !track?.songId) return;
    if (!ratingClient) {
      window.location.href = '/sign-in.html';
      return;
    }
    if (!currentUserId) {
      const { data } = await ratingClient.auth.getSession();
      currentUserId = data?.session?.user?.id || null;
    }
    if (!currentUserId) {
      window.location.href = '/sign-in.html';
      return;
    }
    activeRatingTrack = track;
    ratingPopup.querySelector('.popup-title').textContent = `Rate ${track.title}`;
    const currentRating = Number(track.ratingRow.querySelector('.track-inline-rating.user .value')?.textContent || 0);
    ratingPopup.querySelectorAll('.star').forEach((star, index) => {
      star.classList.toggle('active', index < currentRating);
    });
    ratingPopup.querySelector('.popup-close').style.display = currentRating > 0 ? '' : 'none';
    ratingPopup.classList.add('open');
  };

  if (ratingPopup) {
    const stars = ratingPopup.querySelector('.popup-stars');
    for (let value = 1; value <= 10; value += 1) {
      const item = document.createElement('div');
      item.className = 'star-item';
      const star = document.createElement('span');
      star.className = 'star';
      star.textContent = '★';
      star.addEventListener('click', () => void saveCollectionRating(value));
      star.addEventListener('mouseenter', () => {
        stars.querySelectorAll('.star').forEach((s, i) => s.classList.toggle('preview', i < value));
      });
      const label = document.createElement('div');
      label.className = 'star-number';
      label.textContent = String(value);
      item.append(star, label);
      stars.appendChild(item);
    }
    stars.addEventListener('mouseleave', () => {
      stars.querySelectorAll('.star').forEach((s) => s.classList.remove('preview'));
    });
    ratingPopup.addEventListener('click', (event) => {
      if (event.target === ratingPopup) closeRatingPopup();
    });
    const removeButton = ratingPopup.querySelector('.popup-close');
    removeButton.addEventListener('click', () => void removeCollectionRating());
    removeButton.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        void removeCollectionRating();
      }
    });
  }

  const hasTrackSource = (track) => Boolean(track?.songHref || track?.card.dataset.video?.trim());
  const getVisibleTracks = () => tracks.filter((track) => !track.card.hidden && hasTrackSource(track));

  const extractVideoSrcFromSongPage = (html, pageUrl) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    const songVideo = doc.querySelector('#songVideo[data-video], .song-video[data-video]');
    if (songVideo && songVideo.dataset.video) {
      return `https://www.youtube.com/embed/${songVideo.dataset.video}`;
    }

    const iframe = doc.querySelector('.song-video iframe, .video-player iframe, iframe[src*="youtube.com/embed/"], iframe[src*="youtube-nocookie.com/embed/"]');
    const src = iframe ? iframe.getAttribute('src') || '' : '';
    if (!src) return '';

    const videoId = getVideoIdFromSrc(src);
    if (videoId) {
      return `https://www.youtube.com/embed/${videoId}`;
    }

    try {
      return new URL(src, pageUrl).toString();
    } catch (error) {
      return src;
    }
  };

  const loadTrackVideoSrc = async (track) => {
    if (!hasTrackSource(track)) return '';
    if (track.src) return track.src;
    if (track.loadingPromise) return track.loadingPromise;

    const directVideoId = String(track.card.dataset.video || '').trim();
    if (directVideoId) {
      if (!/^[A-Za-z0-9_-]{11}$/.test(directVideoId)) {
        throw new Error('Invalid direct video ID');
      }
      track.src = `https://www.youtube.com/embed/${directVideoId}`;
      return track.src;
    }

    const pageUrl = new URL(track.songHref, window.location.href).toString();
    track.loadingPromise = fetch(pageUrl, { credentials: 'same-origin' })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Failed to fetch song page (${response.status})`);
        }
        return response.text();
      })
      .then((html) => {
        const src = extractVideoSrcFromSongPage(html, pageUrl);
        if (!src) {
          throw new Error('No header video found on song page');
        }
        track.src = src;
        return src;
      })
      .finally(() => {
        track.loadingPromise = null;
      });

    return track.loadingPromise;
  };

  const setPlaybackUi = () => {
    tracks.forEach((track) => {
      const isCurrent = currentTrack && track.card === currentTrack.card;
      const button = track.playButton;

      track.card.classList.toggle('is-playing', isCurrent && isPlaying);
      track.card.classList.toggle('is-current-track', isCurrent);

      if (!button) return;
      button.classList.toggle('is-active', isCurrent);
      if (isCurrent && isPlaying) {
        button.textContent = 'Pause';
      } else {
        button.textContent = 'Play';
      }
      button.setAttribute('aria-label', `${button.textContent} ${track.title}`);
    });

    if (songVideoButton && headerTrack) {
      const isHeaderTrack = currentTrack && currentTrack.card === headerTrack.card;
      songVideoButton.textContent = isHeaderTrack && isPlaying ? 'Pause' : '▶︎ Play';
      songVideoButton.setAttribute('aria-expanded', String(Boolean(isHeaderTrack && isPlaying)));
    }

    playerHeading.textContent = isPlaying ? 'Now Playing' : 'Music Player';
    expandBtn.textContent = isPlaying ? '❚❚' : '▶';
    expandBtn.setAttribute('aria-label', isPlaying ? 'Pause' : 'Play');
    playerSection.classList.toggle('is-floating', Boolean(currentTrack));
    if (!currentTrack) {
      resetFloatingPosition();
    } else {
      keepFloatingInViewport();
    }
  };

  const syncControls = () => {
    const visibleTracks = getVisibleTracks();
    if (!visibleTracks.length && !currentTrack) {
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      playerHeading.textContent = 'Music Player';
      return;
    }

    if (!currentTrack) {
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      return;
    }

    if (currentTrack.card.hidden) {
      prevBtn.disabled = true;
      nextBtn.disabled = true;
      return;
    }

    const currentIndex = visibleTracks.findIndex((track) => track.card === currentTrack.card);
    prevBtn.disabled = currentIndex <= 0;
    nextBtn.disabled = currentIndex >= visibleTracks.length - 1;
  };

  const openTrack = async (track, autoplay = true, startSeconds = null) => {
    if (!hasTrackSource(track)) return;

    const requestId = ++playbackRequestId;
    const button = track.playButton;
    const previousLabel = button ? button.textContent : '';
    if (button) {
      button.disabled = true;
      button.textContent = 'Loading';
    }

    let src = '';
    try {
      src = await loadTrackVideoSrc(track);
    } catch (error) {
      if (requestId !== playbackRequestId) {
        if (button) button.disabled = false;
        setPlaybackUi();
        syncControls();
        return;
      }
      if (button) {
        button.disabled = false;
        button.textContent = previousLabel || 'Play';
      }
      if (currentTrack === track) {
        isPlaying = false;
      }
      setPlaybackUi();
      syncControls();
      return;
    }

    if (button) {
      button.disabled = false;
    }

    if (requestId !== playbackRequestId) {
      setPlaybackUi();
      syncControls();
      return;
    }

    if (autoplay) document.dispatchEvent(new Event('collection-player-play'));
    const videoId = getVideoIdFromSrc(src);
    const frameReadyForApi = playerFrameHasVideo;

    if (startSeconds === null && track.songHref && frameReadyForApi && videoId) {
      postPlayerCommand(autoplay ? 'loadVideoById' : 'cueVideoById', [videoId]);
    } else {
      playerFrameLoaded = false;
      navigatePlayerFrame(makeAutoplaySrc(src, autoplay, startSeconds));
    }

    currentTrack = track;
    playerFrame.title = track.playerTitle || track.title;
    playerTitle.textContent = track.playerTitle || track.title;
    isPlaying = autoplay;
    const showPlayer = usesAutoCollapse && !playerSection.classList.contains('is-floating');
    if (showPlayer) {
      setCollapsed(false);
    } else if (isSongPage && !isOptedInSongPage && (!playerSection.classList.contains('is-floating') || isCollapsed)) {
      setCollapsed(true);
    }
    setPlaybackUi();
    if (showPlayer) {
      autoCollapseTimer = window.setTimeout(() => setCollapsed(true), 5000);
    }
    syncControls();
  };

  const pauseCurrentTrack = () => {
    if (!currentTrack) return;
    postPlayerCommand('pauseVideo');
    isPlaying = false;
    if (!currentTrack.card.closest('[data-player-keep-open-on-pause]')) {
      setCollapsed(true);
    }
    setPlaybackUi();
    syncControls();
  };

  const resumeCurrentTrack = () => {
    if (!currentTrack) return;
    document.dispatchEvent(new Event('collection-player-play'));
    postPlayerCommand('playVideo');
    isPlaying = true;
    setPlaybackUi();
    syncControls();
  };

  document.addEventListener('collection-player-pause', () => {
    playbackRequestId += 1;
    if (isPlaying) pauseCurrentTrack();
    if (currentTrack) setCollapsed(true);
  });

  if (isOptedInSongPage) {
    document.addEventListener('click', (event) => {
      const row = event.target.closest('.single-section-video');
      const videoPlayer = row?.closest('.video-item')?.querySelector('.video-player');
      if (videoPlayer && !videoPlayer.classList.contains('open')) {
        document.dispatchEvent(new Event('collection-player-pause'));
      }
    }, true);

    document.addEventListener('collection-player-play', () => {
      document.querySelectorAll('.single-section-video').forEach((row) => {
        const videoPlayer = row.closest('.video-item')?.querySelector('.video-player');
        if (videoPlayer?.classList.contains('open')) row.click();
      });
    });
  }

  if (songVideo && songVideoButton) {
    songVideoButton.addEventListener('click', () => {
      if (!songVideo.classList.contains('open')) return;
      document.dispatchEvent(new Event('collection-player-pause'));
      document.dispatchEvent(new Event('song-header-video-play'));
    });
  }

  const getNextTrackForAutoplay = () => {
    if (!currentTrack) return null;

    const visibleTracks = getVisibleTracks();
    const visibleIndex = visibleTracks.findIndex((track) => track.card === currentTrack.card);
    if (visibleIndex >= 0) {
      return visibleTracks[visibleIndex + 1] || null;
    }

    const allIndex = tracks.indexOf(currentTrack);
    return allIndex >= 0 ? (tracks[allIndex + 1] || null) : null;
  };

  const handlePlayerMessage = (event) => {
    if (event.source !== playerFrame.contentWindow) return;

    let payload = event.data;
    if (typeof payload === 'string') {
      try {
        payload = JSON.parse(payload);
      } catch (error) {
        return;
      }
    }

    if (!payload || payload.event !== 'onStateChange') return;
    const state = Number(payload.info);
    if ((state === 1 || state === 2) && currentTrack) {
      isPlaying = state === 1;
      setPlaybackUi();
      syncControls();
      return;
    }
    if (state !== 0) return;

    isPlaying = false;
    const nextTrack = getNextTrackForAutoplay();
    if (nextTrack) {
      void openTrack(nextTrack, true);
      return;
    }

    setPlaybackUi();
    syncControls();
  };

  playerFrame.addEventListener('load', () => {
    playerFrameLoaded = true;
    bindPlayerStateListener();
  });
  window.addEventListener('message', handlePlayerMessage);

  cards.forEach((card) => {
    const titleText = card.querySelector('.track-title')?.textContent?.trim() || 'Track';
    const titleLink = card.querySelector('.track-title a');
    const thumbLink = card.querySelector('.track-link, .track-thumb-link');
    const songHref = titleLink?.getAttribute('href')
      || thumbLink?.getAttribute('href')
      || card.dataset.gallery
      || '';
    const pathInfo = parseSongPath(songHref);

    const thumbNode = thumbLink || card.querySelector('.track-thumb');
    if (thumbNode && !card.querySelector('.track-media-col')) {
      const mediaCol = document.createElement('div');
      mediaCol.className = 'track-media-col';
      card.insertBefore(mediaCol, card.firstChild);
      mediaCol.appendChild(thumbNode);
    }

    const mediaCol = card.querySelector('.track-media-col');
    const playButton = document.createElement('button');
    playButton.type = 'button';
    playButton.className = 'track-play-btn';
    playButton.textContent = 'Play';
    playButton.setAttribute('aria-label', `Play ${titleText}`);
    if (!hasTrackSource({ card, songHref })) {
      playButton.disabled = true;
    }
    if (mediaCol) {
      mediaCol.appendChild(playButton);
    }

    const meta = card.querySelector('.track-meta');
    let ratingRow = null;
    if (inlineRatingsEnabled) {
      ratingRow = document.createElement('div');
      ratingRow.className = 'track-inline-ratings';
      ratingRow.innerHTML = `
        <span class="track-inline-rating overall" aria-label="Overall rating">
          <span class="star">★</span>
          <span class="value">-</span>
        </span>
        <span class="track-inline-rating user" aria-label="Your rating">
          <span class="star">★</span>
          <span class="value">-</span>
        </span>
      `;
      if (meta) {
        meta.appendChild(ratingRow);
      }
    }

    const track = {
      card,
      title: titleText,
      songHref,
      pathInfo,
      src: '',
      loadingPromise: null,
      playButton,
      meta,
      ratingRow,
      songId: null,
    };
    tracks.push(track);

    positionRatingRow(track);

    const cardObserver = new MutationObserver((mutations) => {
      const classMutation = mutations.some((m) => m.attributeName === 'class');
      if (classMutation) {
        positionRatingRow(track);
      }
      syncControls();
    });
    cardObserver.observe(card, { attributes: true, attributeFilter: ['hidden', 'class'] });

    playButton.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (!hasTrackSource(track)) return;

      if (currentTrack && currentTrack.card === track.card && isPlaying) {
        pauseCurrentTrack();
        return;
      }

      if (currentTrack && currentTrack.card === track.card) {
        resumeCurrentTrack();
        return;
      }

      void openTrack(track, true);
    });

    playButton.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.stopPropagation();
      }
    });

    card.querySelectorAll('[data-player-start]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const value = link.dataset.playerStart;
        if (!/^\d+$/.test(value) || !hasTrackSource(track)) return;
        const startSeconds = Number(value);
        if (!Number.isSafeInteger(startSeconds)) return;
        event.preventDefault();
        event.stopPropagation();
        setCollapsed(false);

        if (currentTrack && currentTrack.card === track.card && isPlaying && playerFrameLoaded) {
          playbackRequestId += 1;
          postPlayerCommand('seekTo', [startSeconds, true]);
        } else {
          void openTrack(track, true, startSeconds);
        }
      });
    });
  });

  if (isSongPage && songVideo && songVideoButton && songVideo.dataset.video) {
    const headerVideoId = songVideo.dataset.video.trim();
    const albumName = document.querySelector('.album-name-text');
    const albumNav = document.querySelector('.album-name.nav-trigger');
    const headerTitle = albumName?.textContent?.trim()
      || Array.from(albumNav?.childNodes || [])
        .filter((node) => node.nodeType === Node.TEXT_NODE)
        .map((node) => node.textContent)
        .join('')
        .trim()
      || document.title.split(' | ')[0].replace(/\s+-\s+The Beatles$/, '');
    const matchingTrack = tracks.find((track) => track.card.dataset.video === headerVideoId);
    headerTrack = matchingTrack
      ? {
          ...matchingTrack,
          title: headerTitle,
          playerTitle: matchingTrack.title,
          src: `https://www.youtube.com/embed/${headerVideoId}`,
        }
      : {
          card: songVideo,
          title: headerTitle,
          playerTitle: headerTitle,
          songHref: window.location.pathname,
          pathInfo: parseSongPath(window.location.pathname),
          src: `https://www.youtube.com/embed/${headerVideoId}`,
          loadingPromise: null,
          playButton: null,
          meta: null,
          ratingRow: null,
          songId: null,
        };

    songVideoButton.addEventListener('click', (event) => {
      if (songVideo.classList.contains('open')) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      if (currentTrack && currentTrack.card === headerTrack.card) {
        if (isPlaying) pauseCurrentTrack();
        else resumeCurrentTrack();
        return;
      }
      void openTrack(headerTrack, true);
    }, true);
  }

  prevBtn.addEventListener('click', () => {
    const visibleTracks = getVisibleTracks();
    if (!visibleTracks.length || !currentTrack) return;
    const currentIndex = visibleTracks.findIndex((track) => track.card === currentTrack.card);
    const index = Math.max(0, currentIndex - 1);
    void openTrack(visibleTracks[index], true);
  });

  nextBtn.addEventListener('click', () => {
    const visibleTracks = getVisibleTracks();
    if (!visibleTracks.length || !currentTrack) return;
    const currentIndex = visibleTracks.findIndex((track) => track.card === currentTrack.card);
    const index = Math.min(visibleTracks.length - 1, currentIndex + 1);
    void openTrack(visibleTracks[index], true);
  });

  collapseBtn.addEventListener('click', () => setCollapsed(true));
  if (collapsedBar) {
    const restoreButton = collapsedBar.querySelector('[aria-label="Open full player"]');
    const closeButton = collapsedBar.querySelector('[aria-label="Close player"]');
    restoreButton?.addEventListener('click', () => setCollapsed(false));
    const expandCollapsedBar = (event) => {
      if (closeButton?.contains(event.target)) return;
      setCollapsed(false);
    };
    collapsedBar.addEventListener('click', expandCollapsedBar);
    collapsedBar.addEventListener('pointerup', (event) => {
      if (event.pointerType === 'touch') expandCollapsedBar(event);
    });
    closeButton?.addEventListener('click', () => {
      playbackRequestId += 1;
      playerFrameLoaded = false;
      navigatePlayerFrame('about:blank');
      currentTrack = null;
      isPlaying = false;
      playerTitle.textContent = 'Choose a track';
      setCollapsed(false);
      resetFloatingPosition();
      setPlaybackUi();
      syncControls();
    });
  }

  expandBtn.addEventListener('click', () => {
    if (isPlaying) pauseCurrentTrack();
    else resumeCurrentTrack();
  });

  playerTitle.setAttribute('role', 'button');
  playerTitle.setAttribute('tabindex', '0');
  playerTitle.addEventListener('click', () => {
    if (isCollapsed) setCollapsed(false);
  });
  playerTitle.addEventListener('keydown', (event) => {
    if ((event.key === 'Enter' || event.key === ' ') && isCollapsed) {
      event.preventDefault();
      setCollapsed(false);
    }
  });
  playerSection.addEventListener('click', (event) => {
    if (!isCollapsed || event.target.closest('button')) return;
    setCollapsed(false);
  });

  window.refreshCollectionPlayer = syncControls;
  syncControls();
  setPlaybackUi();

  tracks.forEach((track) => positionRatingRow(track));

  const loadSupabaseScript = () => {
    if (window.supabase && typeof window.supabase.createClient === 'function') {
      return Promise.resolve();
    }
    return new Promise((resolve) => {
      const existing = document.querySelector('script[data-emdb-supabase]');
      if (existing) {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => resolve(), { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.2/dist/umd/supabase.min.js';
      script.async = true;
      script.dataset.emdbSupabase = 'true';
      script.addEventListener('load', () => resolve(), { once: true });
      script.addEventListener('error', () => resolve(), { once: true });
      document.head.appendChild(script);
    });
  };

  void loadSupabaseScript().then(() => loadRatings());

  if (tracks[0]) {
    void loadTrackVideoSrc(tracks[0]).then((src) => {
      if (!src || currentTrack) return;
      playerFrameLoaded = false;
      navigatePlayerFrame(makeAutoplaySrc(src, false));
      playerFrame.title = tracks[0].title;
    }).catch(() => {
      /* best effort preload */
    });
  }
})();