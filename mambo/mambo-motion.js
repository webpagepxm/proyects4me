const motionPreference = window.matchMedia("(prefers-reduced-motion: no-preference)");
let loading = false;

function loadMotion() {
  if (!motionPreference.matches || loading) return;

  loading = true;
  const library = document.createElement("script");
  library.src = new URL("./assets/vendor/gsap-scrolltrigger-3.15.1.min.js", import.meta.url);
  library.addEventListener("load", () => {
    motionPreference.removeEventListener("change", loadMotion);
    initializeMotion(window.gsap, window.ScrollTrigger);
  }, { once: true });
  library.addEventListener("error", () => {
    // The page stays usable in its static state if the optional library is unavailable.
    library.remove();
    loading = false;
  }, { once: true });
  document.head.append(library);
}

motionPreference.addEventListener("change", loadMotion);
loadMotion();

function initializeMotion(gsap, ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const media = gsap.matchMedia();

  media.add({
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: "(min-width: 761px)",
  }, ({ conditions }) => {
    if (!conditions.motion) return;

    const { desktop } = conditions;
    const scrub = desktop ? 0.24 : true;
    const [openingLine, closingLine] = document.querySelectorAll(".hero .type-line");

    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        id: "mambo-opening",
        trigger: ".hero",
        start: "clamp(top top+=100)",
        end: "bottom top+=68",
        scrub,
      },
    })
      .addLabel("leave")
      .to(openingLine, { yPercent: -8, duration: 1 }, "leave")
      .to(closingLine, { yPercent: -3, xPercent: desktop ? 3 : 0, duration: 0.85 }, "leave+=0.15");

    const camera = {
      business: { x: -3, y: 4, scale: 0.89, exitX: 1.5 },
      food: { x: 0, y: 7, scale: 0.84, exitX: 0 },
      weddings: { x: 3, y: 4, scale: 0.90, exitX: -1.5 },
    };

    document.querySelectorAll(".collection").forEach((chapter) => {
      const intro = chapter.querySelector(".collection-intro");
      const lines = chapter.querySelectorAll(".type-line");
      const scene = chapter.querySelector(".scene");
      const matte = chapter.querySelector(".scene-matte");
      const image = scene.querySelector("img");
      const pose = camera[chapter.id];

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: intro,
          start: "clamp(top 96%)",
          end: "top 49%",
          scrub,
        },
      })
        .addLabel("typeset")
        .fromTo(lines[0], { yPercent: 9 }, { yPercent: 0, duration: 0.8 }, "typeset")
        .fromTo(lines[1], { yPercent: 23 }, { yPercent: 0, duration: 0.83 }, "typeset+=0.17");

      const distance = desktop ? 1 : 0.72;
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: `mambo-${chapter.id}`,
          trigger: scene,
          start: "top 95%",
          end: "bottom 9%",
          scrub,
        },
      })
        .addLabel("approach", 0)
        .addLabel("depart", 0.61)
        .fromTo(matte, { scaleX: 0.91, scaleY: 0.93 }, { scaleX: 1, scaleY: 1, duration: 0.46 }, "approach")
        .fromTo(image, {
          scale: 1 - (1 - pose.scale) * distance,
          xPercent: pose.x * distance,
          yPercent: pose.y * distance,
        }, { scale: 1, xPercent: 0, yPercent: 0, duration: 0.48 }, "approach")
        .to(image, { scale: 0.95, xPercent: pose.exitX * distance, yPercent: -4 * distance, duration: 0.39 }, "depart")
        .to(matte, { scaleX: 0.97, scaleY: 0.96, duration: 0.35 }, "depart+=0.04");
    });

    // Text wrapping and expanding services move trigger positions.
    let refreshFrame;
    const layout = new ResizeObserver(() => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    layout.observe(document.querySelector("main"));

    return () => {
      layout.disconnect();
      cancelAnimationFrame(refreshFrame);
    };
  });
}
