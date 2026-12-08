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

    function revealOnEntry(trigger, id) {
      // An anchor or a restored scroll position may put a section on screen at startup.
      if (trigger.getBoundingClientRect().top < window.innerHeight) return null;

      return gsap.timeline({
        defaults: { duration: 0.6, ease: "power2.out", immediateRender: false },
        scrollTrigger: { id, trigger, start: "top 94%", once: true },
      });
    }

    const overview = document.querySelector(".collection-overview");
    revealOnEntry(overview, "mambo-collections-entry")
      ?.from(overview, { y: 18 * distance, opacity: 0.74 });

    document.querySelectorAll(".collection").forEach((chapter) => {
      const intro = chapter.querySelector(".collection-intro");
      const lines = intro.querySelectorAll(".type-line");
      const label = intro.querySelector(".collection-name");
      const tilt = chapter.id === "food" ? -2 : 2;
      const description = intro.querySelector(".collection-copy p");
      const scene = chapter.querySelector(".scene");
      const image = scene.querySelector("img");

      revealOnEntry(intro, `mambo-${chapter.id}-heading`)
        ?.addLabel("heading")
        .from(label, { x: -14 * distance, duration: 0.48 }, "heading")
        .from(lines, { y: 20 * distance, opacity: 0.74, stagger: 0.075 }, "heading+=0.08")
        .from(description, { y: 14 * distance, opacity: 0.86 }, "heading+=0.16");

      // Entry supplies the brief stagger while the image position follows the scroll.
      revealOnEntry(scene, `mambo-${chapter.id}-entry`)
        ?.from(image, { opacity: 0.24, duration: 0.68 });

      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: `mambo-${chapter.id}`,
          trigger: scene,
          start: "clamp(top 92%)",
          end: "bottom 10%",
          scrub,
        },
      })
        .addLabel("approach", 0)
        .addLabel("depart", 0.62)
        .fromTo(image, {
          scale: 1 - 0.10 * distance,
          y: 25 * distance,
          rotation: tilt * distance,
        }, { scale: 1, y: 0, rotation: 0, duration: 0.47 }, "approach")
        .to(image, { scale: 1 - 0.018 * distance, y: -12 * distance, duration: 0.38 }, "depart");
    });

    const servicesTitle = document.getElementById("services-title");
    revealOnEntry(servicesTitle, "mambo-services-entry")
      ?.from(servicesTitle, { y: 18 * distance, opacity: 0.74 });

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
