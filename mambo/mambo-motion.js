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
    const scrub = desktop ? 0.16 : true;
    const distance = desktop ? 1 : 0.74;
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
      .to(openingLine, { y: -15 * distance, duration: 1 }, "leave")
      .to(closingLine, { y: -8 * distance, duration: 0.85 }, "leave+=0.15");

    document.querySelectorAll(".collection").forEach((chapter) => {
      const intro = chapter.querySelector(".collection-intro");
      const lines = chapter.querySelectorAll(".type-line");
      const scene = chapter.querySelector(".scene");
      const image = scene.querySelector("img");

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
        .fromTo(lines[0], { y: 8 * distance }, { y: 0, duration: 0.82 }, "typeset")
        .fromTo(lines[1], { y: 18 * distance }, { y: 0, duration: 0.85 }, "typeset+=0.15");

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: `mambo-${chapter.id}`,
          trigger: scene,
          start: "top 92%",
          end: "bottom 10%",
          scrub,
        },
      })
        .addLabel("approach", 0)
        .addLabel("depart", 0.62)
        .fromTo(image, {
          scale: 1 - 0.10 * distance,
          y: 25 * distance,
        }, { scale: 1, y: 0, duration: 0.47 }, "approach")
        .to(image, { scale: 1 - 0.018 * distance, y: -12 * distance, duration: 0.38 }, "depart");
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
