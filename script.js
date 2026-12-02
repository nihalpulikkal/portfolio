const siteHeader = document.getElementById("site-header");
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");
const scrollPill = document.getElementById("scroll-pill");
const scrollPillText = document.getElementById("scroll-pill-text");
const scrollPillIcon = document.getElementById("scroll-pill-icon");

// Mobile menu toggle
menuToggle.addEventListener("click", () => {
  const open = navMenu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

navMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// Subtle hero starfield canvas (monochrome)
const starCanvas = document.getElementById("hero-stars");
if (starCanvas) {
  const sCtx = starCanvas.getContext("2d");
  const stars = Array.from({ length: 70 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random() * 1.3 + 0.3,
    a: Math.random() * 0.55 + 0.15,
    s: Math.random() * 0.008 + 0.002,
  }));

  function resizeStars() {
    starCanvas.width = starCanvas.offsetWidth * window.devicePixelRatio;
    starCanvas.height = starCanvas.offsetHeight * window.devicePixelRatio;
  }

  resizeStars();
  window.addEventListener("resize", resizeStars);

  let tick = 0;
  function drawStars() {
    tick += 1;
    const w = starCanvas.width;
    const h = starCanvas.height;
    sCtx.clearRect(0, 0, w, h);
    for (const star of stars) {
      const alpha = star.a + Math.sin(tick * star.s * 6) * 0.2;
      sCtx.fillStyle = `rgba(255, 255, 255, ${Math.max(0.08, alpha)})`;
      sCtx.beginPath();
      sCtx.arc(star.x * w, star.y * h, star.r * window.devicePixelRatio, 0, Math.PI * 2);
      sCtx.fill();
    }
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      requestAnimationFrame(drawStars);
    }
  }
  drawStars();
}

// Scroll-driven monochrome particle vortex & flowing ribbon canvas
const transitionStage = document.getElementById("transition-stage");
const motionCanvas = document.getElementById("motion-canvas");
const stageCaption = document.getElementById("stage-caption");
const stepNums = document.querySelectorAll(".step-num");
const stepFills = document.querySelectorAll(".step-line i");

if (transitionStage && motionCanvas) {
  const ctx = motionCanvas.getContext("2d");
  const particles = Array.from({ length: 160 }, (_, idx) => ({
    angle: (idx / 160) * Math.PI * 2,
    radiusOffset: (Math.random() - 0.5) * 90,
    size: Math.random() * 2 + 0.7,
    speed: (Math.random() * 0.4 + 0.25) * (idx % 2 === 0 ? 1 : -1),
  }));

  function resizeMotion() {
    motionCanvas.width = motionCanvas.offsetWidth * window.devicePixelRatio;
    motionCanvas.height = motionCanvas.offsetHeight * window.devicePixelRatio;
  }
  resizeMotion();
  window.addEventListener("resize", resizeMotion);

  function renderTransitionFrame() {
    const rect = transitionStage.getBoundingClientRect();
    const total = Math.max(1, transitionStage.offsetHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / total));

    const w = motionCanvas.width;
    const h = motionCanvas.height;
    const dpr = window.devicePixelRatio || 1;

    // Smooth dark -> off-white background crossfade
    const bgPhase = Math.min(1, Math.max(0, (progress - 0.35) / 0.45));
    const lum = Math.round(9 + bgPhase * 237);
    ctx.fillStyle = `rgb(${lum}, ${lum}, ${lum + (bgPhase > 0.5 ? -1 : 2)})`;
    ctx.fillRect(0, 0, w, h);

    // Update overlay text color & steps
    const isLightBg = bgPhase > 0.55;
    stageCaption.style.color = isLightBg ? "#09090b" : "#fafafa";
    transitionStage.querySelector(".transition-overlay").style.color = isLightBg ? "#09090b" : "#fafafa";

    stepNums.forEach((n, i) => n.classList.toggle("active", progress >= i * 0.38));
    if (stepFills[0]) stepFills[0].style.width = `${Math.min(100, (progress / 0.45) * 100)}%`;
    if (stepFills[1]) stepFills[1].style.width = `${Math.min(100, Math.max(0, ((progress - 0.45) / 0.45) * 100))}%`;

    const cx = w * 0.5;
    const cy = h * 0.46;
    const baseR = Math.min(w, h) * 0.22;

    // Phase 1: Tilted monochrome ring + swirling particles
    if (progress < 0.72) {
      const ringAlpha = 1 - Math.max(0, (progress - 0.45) / 0.27);
      ctx.save();
      ctx.translate(cx - progress * w * 0.08, cy);
      ctx.rotate(-0.35 + progress * 1.4);
      ctx.scale(1, 0.78 + progress * 0.2);

      const grad = ctx.createLinearGradient(-baseR, -baseR, baseR, baseR);
      grad.addColorStop(0, `rgba(255,255,255,${0.9 * ringAlpha})`);
      grad.addColorStop(0.5, `rgba(161,161,170,${0.65 * ringAlpha})`);
      grad.addColorStop(1, `rgba(39,39,42,${0.8 * ringAlpha})`);

      ctx.strokeStyle = grad;
      ctx.lineWidth = 18 * dpr;
      ctx.beginPath();
      ctx.arc(0, 0, baseR, 0.2, Math.PI * 1.85);
      ctx.stroke();

      for (const p of particles) {
        const a = p.angle + progress * 4.5 * p.speed;
        const r = baseR + p.radiusOffset * dpr * (0.6 + progress);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        ctx.fillStyle = isLightBg
          ? `rgba(24,24,27,${0.35 * ringAlpha})`
          : `rgba(255,255,255,${0.65 * ringAlpha})`;
        ctx.beginPath();
        ctx.arc(px, py, p.size * dpr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Phase 2: Flowing monochrome ribbon wave sweeping across
    if (progress > 0.28) {
      const waveAlpha = Math.min(1, (progress - 0.28) / 0.35);
      ctx.save();
      const ribbonGrad = ctx.createLinearGradient(w * 0.1, h * 0.7, w * 0.9, h * 0.25);
      ribbonGrad.addColorStop(0, `rgba(113,113,122,${0.35 * waveAlpha})`);
      ribbonGrad.addColorStop(0.5, `rgba(24,24,27,${0.85 * waveAlpha})`);
      ribbonGrad.addColorStop(1, `rgba(212,212,216,${0.9 * waveAlpha})`);

      ctx.strokeStyle = isLightBg ? ribbonGrad : `rgba(255,255,255,${0.45 * waveAlpha})`;
      ctx.lineWidth = 22 * dpr;
      ctx.lineCap = "round";
      ctx.beginPath();
      const startX = w * 0.12;
      const endX = startX + w * 0.76 * Math.min(1, (progress - 0.25) / 0.65);
      for (let x = startX; x <= endX; x += 8 * dpr) {
        const norm = (x - startX) / (w * 0.76);
        const y =
          h * 0.62 -
          norm * h * 0.26 +
          Math.sin(norm * Math.PI * 2.4 - progress * 4) * (42 * dpr);
        if (x === startX) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  window.addEventListener("scroll", () => requestAnimationFrame(renderTransitionFrame), { passive: true });
  window.addEventListener("resize", renderTransitionFrame);
  renderTransitionFrame();
}

// Header theme switch when scrolling into light sections + floating pill state
const workSection = document.getElementById("work");
function updateChromeOnScroll() {
  const y = window.scrollY;
  siteHeader.classList.toggle("scrolled", y > 20);
  if (workSection) {
    const workTop = workSection.getBoundingClientRect().top;
    siteHeader.classList.toggle("over-light", workTop <= 80);
  }
  if (y < window.innerHeight * 0.65) {
    scrollPillText.textContent = "SCROLL TO";
    scrollPillIcon.innerHTML = "&darr;";
    scrollPill.setAttribute("href", "#work");
  } else if (y + window.innerHeight >= document.documentElement.scrollHeight - 120) {
    scrollPillText.textContent = "BACK TO TOP";
    scrollPillIcon.innerHTML = "&uarr;";
    scrollPill.setAttribute("href", "#hero");
  } else {
    scrollPillText.textContent = "EXPLORING WORK";
    scrollPillIcon.innerHTML = "&bull;";
    scrollPill.setAttribute("href", "#contact");
  }
}

window.addEventListener("scroll", updateChromeOnScroll, { passive: true });
updateChromeOnScroll();

// Scroll reveal animations
const reveals = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add("in-view"));
}

// Selected Work Infinite Left-to-Right Auto-Scroll Carousel
const carouselShell = document.querySelector(".carousel-shell");
const track = document.getElementById("work-track");
const rail = document.getElementById("work-rail");
const dots = Array.from(document.querySelectorAll(".c-dot"));
const prevBtn = document.getElementById("prev-card");
const nextBtn = document.getElementById("next-card");

if (track && rail) {
  const originalCards = Array.from(rail.querySelectorAll(".work-card"));
  const cardCount = originalCards.length;

  // Duplicate once for seamless infinite wrap
  originalCards.forEach((card) => {
    const clone = card.cloneNode(true);
    clone.setAttribute("aria-hidden", "true");
    clone.querySelectorAll("a").forEach((a) => a.setAttribute("tabindex", "-1"));
    rail.appendChild(clone);
  });

  const allCards = Array.from(rail.querySelectorAll(".work-card"));
  const firstClone = allCards[cardCount];

  let setWidth = 0;
  let offsetX = 0;
  let targetOffsetX = null;
  let isPaused = false;
  let activeSlide = 1;
  let lastTime = performance.now();
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const speedPxPerSec = 52;

  function measure() {
    if (originalCards[0] && firstClone) {
      setWidth = firstClone.offsetLeft - originalCards[0].offsetLeft;
      if (offsetX === 0 && setWidth > 0) {
        offsetX = -setWidth;
      }
    }
  }

  function wrapOffset(val) {
    if (setWidth <= 0) return val;
    while (val >= 0) val -= setWidth;
    while (val < -setWidth) val += setWidth;
    return val;
  }

  function updateActiveCard() {
    const viewCenter = track.clientWidth / 2;
    let closestIdx = 0;
    let minDist = Infinity;
    allCards.forEach((card, i) => {
      const cardCenter = card.offsetLeft + card.clientWidth / 2 + offsetX;
      const dist = Math.abs(viewCenter - cardCenter);
      if (dist < minDist) {
        minDist = dist;
        closestIdx = i;
      }
    });
    activeSlide = closestIdx % cardCount;
    allCards.forEach((c, i) => c.classList.toggle("is-active", i === closestIdx));
    dots.forEach((d, i) => d.classList.toggle("active", i === activeSlide));
  }

  function goToSlide(index) {
    measure();
    if (setWidth <= 0) return;
    const wrappedIndex = ((index % cardCount) + cardCount) % cardCount;
    const card = originalCards[wrappedIndex];
    const centered = track.clientWidth / 2 - (card.offsetLeft + card.clientWidth / 2);
    targetOffsetX = wrapOffset(centered);
    activeSlide = wrappedIndex;
    dots.forEach((d, i) => d.classList.toggle("active", i === activeSlide));
  }

  function tick(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    if (setWidth <= 0) measure();

    if (targetOffsetX !== null) {
      let diff = targetOffsetX - offsetX;
      if (diff > setWidth / 2) diff -= setWidth;
      if (diff < -setWidth / 2) diff += setWidth;
      if (Math.abs(diff) < 0.8) {
        offsetX = targetOffsetX;
        targetOffsetX = null;
      } else {
        offsetX += diff * 0.12;
      }
      offsetX = wrapOffset(offsetX);
    } else if (!isPaused && !prefersReducedMotion && setWidth > 0) {
      // Auto-scroll smoothly from left to right (increasing translateX)
      offsetX = wrapOffset(offsetX + speedPxPerSec * dt);
    }

    rail.style.transform = `translate3d(${offsetX}px, 0, 0)`;
    updateActiveCard();
    requestAnimationFrame(tick);
  }

  if (carouselShell) {
    carouselShell.addEventListener("mouseenter", () => { isPaused = true; });
    carouselShell.addEventListener("mouseleave", () => { isPaused = false; });
    carouselShell.addEventListener("focusin", () => { isPaused = true; });
    carouselShell.addEventListener("focusout", () => { isPaused = false; });
  }

  if (prevBtn && nextBtn) {
    prevBtn.addEventListener("click", () => goToSlide(activeSlide - 1));
    nextBtn.addEventListener("click", () => goToSlide(activeSlide + 1));
  }

  dots.forEach((dot) => {
    dot.addEventListener("click", () => goToSlide(Number(dot.dataset.slide)));
  });

  window.addEventListener("resize", measure);
  measure();
  if (prefersReducedMotion) {
    goToSlide(1);
    if (targetOffsetX !== null) offsetX = targetOffsetX;
    rail.style.transform = `translate3d(${offsetX}px, 0, 0)`;
    updateActiveCard();
  } else {
    requestAnimationFrame(tick);
  }
}

// FAQ Accordion
document.querySelectorAll(".acc-trigger").forEach((trigger) => {
  trigger.addEventListener("click", () => {
    const item = trigger.closest(".acc-item");
    const wasOpen = item.classList.contains("open");
    document.querySelectorAll(".acc-item").forEach((el) => {
      el.classList.remove("open");
      el.querySelector(".acc-trigger").setAttribute("aria-expanded", "false");
    });
    if (!wasOpen) {
      item.classList.add("open");
      trigger.setAttribute("aria-expanded", "true");
    }
  });
});

// Copy email
const copyEmailBtn = document.getElementById("copy-email-btn");
const copyStatus = document.getElementById("copy-status");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", async () => {
    const email = "nihalpulikkal82@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
      copyStatus.textContent = "Copied!";
    } catch {
      copyStatus.textContent = email;
    }
    setTimeout(() => {
      copyStatus.textContent = "";
    }, 2200);
  });
}
