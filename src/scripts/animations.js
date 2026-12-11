import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let motionContext;

function initAnimations() {
  motionContext?.revert();
  motionContext = gsap.matchMedia();

  const progressBar = document.querySelector("[data-scroll-progress]");
  if (progressBar) {
    gsap.set(progressBar, { scaleX: 0, transformOrigin: "left center" });
  }

  motionContext.add("(prefers-reduced-motion: no-preference)", () => {
    const hero = document.querySelector("[data-hero]");
    if (hero) {
      gsap.timeline({ defaults: { ease: "power2.out" } }).from(
        hero.querySelectorAll("[data-hero-item]"),
        {
          autoAlpha: 0,
          y: 22,
          duration: 0.65,
          stagger: 0.1,
          clearProps: "opacity,transform,visibility",
        }
      );
    }

    const pageHeader = document.querySelector("[data-page-header]");
    const pageHeaderContent = pageHeader?.querySelector("[data-page-header-content]");
    if (pageHeaderContent) {
      gsap.from(pageHeaderContent.children, {
        autoAlpha: 0,
        y: 18,
        duration: 0.6,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "opacity,transform,visibility",
      });
    }

    gsap.utils.toArray(".reveal").forEach((element) => {
      gsap.fromTo(
        element,
        { autoAlpha: 0, y: 20 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.55,
          ease: "power2.out",
          clearProps: "opacity,transform,visibility",
          scrollTrigger: {
            trigger: element,
            start: "top 88%",
            toggleActions: "play none none reverse",
          },
        }
      );
    });

    if (progressBar) {
      gsap.to(progressBar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: {
          trigger: document.documentElement,
          start: "top top",
          end: "max",
          scrub: true,
        },
      });
    }

    requestAnimationFrame(() => ScrollTrigger.refresh());
  });
}

document.addEventListener("astro:page-load", initAnimations);

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAnimations, { once: true });
} else {
  initAnimations();
}

window.addEventListener("load", () => ScrollTrigger.refresh(), { once: true });
