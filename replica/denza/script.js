/* Denza brand world replica — video controls and scroll reveal */
(function () {
  "use strict";

  const video = document.getElementById("heroVideo");
  const playBtn = document.getElementById("playToggle");
  const muteBtn = document.getElementById("muteToggle");

  function syncPlayState() {
    const paused = video.paused;
    playBtn.classList.toggle("is-paused", paused);
    playBtn.setAttribute("aria-pressed", String(paused));
    playBtn.setAttribute("aria-label", paused ? "播放视频" : "暂停视频");
  }

  function syncMuteState() {
    const unmuted = !video.muted;
    muteBtn.classList.toggle("is-unmuted", unmuted);
    muteBtn.setAttribute("aria-pressed", String(video.muted));
    muteBtn.setAttribute("aria-label", video.muted ? "取消静音" : "静音");
  }

  playBtn.addEventListener("click", () => {
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    syncPlayState();
  });

  muteBtn.addEventListener("click", () => {
    video.muted = !video.muted;
    syncMuteState();
  });

  video.addEventListener("play", syncPlayState);
  video.addEventListener("pause", syncPlayState);
  syncPlayState();
  syncMuteState();

  /* scroll reveal for brand story */
  const story = document.getElementById("story");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          story.classList.add("is-revealed");
          io.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(story);
  } else {
    story.classList.add("is-revealed");
  }

  /* toast for static info buttons */
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2000);
  }

  document.querySelector(".js-license").addEventListener("click", () => {
    showToast("腾势汽车销售服务有限公司 · 营业执照信息展示入口");
  });
  document.querySelector(".js-lang").addEventListener("click", () => {
    showToast("当前区域：中国 / 中文");
  });
})();
