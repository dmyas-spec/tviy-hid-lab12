/* ЛР10: Swiper 11.2.10 + Fancybox 5.0.36. jQuery не потрібний. */
document.addEventListener("DOMContentLoaded", () => {
  const region = document.querySelector("#reviews");
  const container = region?.querySelector(".reviews-swiper");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const toggle = document.querySelector("#reviews-autoplay");
  const fallback = document.querySelector("#reviews-fallback");
  let swiper;
  let userPaused = motion.matches;

  if (container && typeof window.Swiper === "function") {
    swiper = new Swiper(container, {
      slidesPerView: 1,
      spaceBetween: 24,
      speed: motion.matches ? 0 : 550,
      loop: true,
      autoplay: { delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true },
      pagination: { el: region.querySelector(".swiper-pagination"), clickable: true },
      navigation: {
        nextEl: region.querySelector(".swiper-button-next"),
        prevEl: region.querySelector(".swiper-button-prev"),
      },
      keyboard: { enabled: true, onlyInViewport: true },
      a11y: {
        enabled: true,
        containerMessage: "Навчальні приклади відгуків",
        prevSlideMessage: "Попередній відгук",
        nextSlideMessage: "Наступний відгук",
        paginationBulletMessage: "Перейти до відгуку {{index}}",
        slideLabelMessage: "Відгук {{index}} із {{slidesLength}}",
      },
      breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } },
    });
    function syncAutoplay() {
      const paused = userPaused || motion.matches || region.contains(document.activeElement);
      if (paused) swiper.autoplay.stop();
      else swiper.autoplay.start();
      toggle.setAttribute("aria-pressed", String(userPaused || motion.matches));
      toggle.textContent = userPaused || motion.matches ? "Увімкнути автопрокрутку" : "Призупинити автопрокрутку";
    }
    region.querySelectorAll(".reviews-control").forEach((el) => { el.hidden = false; });
    toggle.hidden = false;
    toggle.addEventListener("click", () => { userPaused = !userPaused; syncAutoplay(); });
    region.addEventListener("focusin", syncAutoplay);
    region.addEventListener("focusout", () => requestAnimationFrame(syncAutoplay));
    motion.addEventListener("change", () => {
      swiper.params.speed = motion.matches ? 0 : 550;
      syncAutoplay();
    });
    if (fallback) fallback.hidden = true;
    syncAutoplay();
  } else if (container) {
    // При недоступності CDN шість карток лишаються звичайною CSS-сіткою.
    region.querySelectorAll(".reviews-control").forEach((el) => { el.hidden = true; });
  }

  if (typeof window.Fancybox !== "undefined") {
    Fancybox.bind("[data-fancybox='games-gallery']", {
      animated: !motion.matches,
      dragToClose: true,
      placeFocusBack: true,
      Carousel: { transition: "fade", infinite: true },
      Images: { zoom: true, Panzoom: { maxScale: 3 } },
      Thumbs: { autoStart: false },
      Toolbar: { display: { left: ["infobar"], middle: [], right: ["zoomIn", "zoomOut", "toggle1to1", "close"] } },
    });
  }
});
