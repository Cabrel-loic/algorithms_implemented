// ── YouTube Music Engine ─────────────────────────────────────────────────────
//
//  Uses the YouTube IFrame Player API (hidden player, no visible UI).
//  Play/Pause  → player.playVideo() / player.pauseVideo()
//  Mute/Unmute → player.mute()      / player.unMute()
//
//  To swap the track, change YOUTUBE_VIDEO_ID to any YouTube video ID
//  (the part after ?v= in the URL). The video must allow embedding.
//
//  Good embeddable ambient picks:
//    jfKfPfyJRdk  — lofi hip hop radio – beats to relax/study (ChilledCow)
//    5qap5aO4i9A  — lofi hip hop radio 2 (ChilledCow)
//    DWcJFNfaw9c  — dark ambient / deep focus music
//    b3tL3Kd6tAo  — cyberpunk synthwave ambient
//
const Music = (() => {

  const YOUTUBE_VIDEO_ID = 'jfKfPfyJRdk'; // ← swap this to change the track

  let player      = null;   // YT.Player instance
  let ready       = false;  // true once onReady fires
  let muted       = false;  // current mute state
  let pendingPlay = false;  // play was requested before player finished loading

  // ── Inject the YouTube IFrame API script (once) ───────────────────────────
  function loadAPI() {
    if (window.YT || document.getElementById('yt-api-script')) return;
    const tag = document.createElement('script');
    tag.id  = 'yt-api-script';
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

  // ── Called automatically by the YouTube API when it finishes loading ───────
  window.onYouTubeIframeAPIReady = function () {
    // Hidden container — positioned way off-screen
    const wrap = document.createElement('div');
    wrap.style.cssText = [
      'position:fixed', 'bottom:-9999px', 'left:-9999px',
      'width:1px', 'height:1px', 'opacity:0', 'pointer-events:none'
    ].join(';');
    document.body.appendChild(wrap);

    const el = document.createElement('div');
    el.id = 'yt-player';
    wrap.appendChild(el);

    player = new YT.Player('yt-player', {
      videoId: YOUTUBE_VIDEO_ID,
      playerVars: {
        autoplay:       0,
        controls:       0,
        disablekb:      1,
        loop:           1,
        playlist:       YOUTUBE_VIDEO_ID, // needed for loop:1 to work
        rel:            0,
        modestbranding: 1,
        origin:         window.location.origin,
      },
      events: {
        onReady() {
          ready = true;
          player.setVolume(65);
          if (pendingPlay) {
            player.playVideo();
            pendingPlay = false;
          }
        },
        onError() {
          // Most likely: embedding disabled by the video owner
          const msg = document.getElementById('msgText');
          if (msg) {
            msg.innerHTML =
              '<span class="msg-amber">⚠ YouTube blocked this video\'s embedding.' +
              ' Change YOUTUBE_VIDEO_ID in script.js to a different track.</span>';
          }
        },
      },
    });
  };

  // ── Public API ─────────────────────────────────────────────────────────────

  function resume() {
    loadAPI();            // no-op if already injected
    if (!ready) {
      pendingPlay = true; // will fire once onReady resolves
      return;
    }
    player.playVideo();
  }

  function pause() {
    if (!ready || !player) return;
    player.pauseVideo();
  }

  function toggleMute() {
    if (!ready || !player) return;
    muted = !muted;
    muted ? player.mute() : player.unMute();
    syncMuteBtn();
  }

  function syncMuteBtn() {
    const btn  = document.getElementById('btnMute');
    const icon = document.getElementById('muteIcon');
    if (!btn) return;

    if (muted) {
      btn.classList.add('muted');
      btn.title = 'Unmute music';
      icon.innerHTML =
        '<line x1="1" y1="1" x2="23" y2="23"/>' +
        '<path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V4a3 3 0 0 0-5.94-.6"/>' +
        '<path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23"/>' +
        '<line x1="12" y1="19" x2="12" y2="23"/>' +
        '<line x1="8" y1="23" x2="16" y2="23"/>';
    } else {
      btn.classList.remove('muted');
      btn.title = 'Mute music';
      icon.innerHTML =
        '<path d="M9 18V5l12-2v13"/>' +
        '<circle cx="6" cy="18" r="3"/>' +
        '<circle cx="18" cy="16" r="3"/>';
    }
  }

  return { resume, pause, toggleMute };
})();
