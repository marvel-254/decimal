"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SELECTOR = "main section, main article, main .card";

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const seen = new WeakSet<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.04 },
    );

    const register = (el: Element) => {
      if (seen.has(el)) return;
      const rect = el.getBoundingClientRect();
      // Leave above-the-fold content visible immediately so there is no flash.
      if (rect.top <= window.innerHeight * 0.94 && rect.bottom >= 0) return;
      seen.add(el);
      el.classList.add("reveal-item");

      const parent = el.parentElement;
      let index = 0;
      if (parent) {
        const siblings = Array.from(parent.children).filter((child) => child.matches(SELECTOR));
        index = Math.min(Math.max(siblings.indexOf(el as Element), 0), 5);
      }
      (el as HTMLElement).style.setProperty("--reveal-index", String(index));
      observer.observe(el);
    };

    const scan = () => {
      document.querySelectorAll(SELECTOR).forEach(register);
    };

    const frame = window.requestAnimationFrame(scan);
    const mutation = new MutationObserver(scan);
    mutation.observe(document.body, { childList: true, subtree: true });

    return () => {
      window.cancelAnimationFrame(frame);
      mutation.disconnect();
      observer.disconnect();
      document.querySelectorAll(".reveal-item").forEach((el) => {
        el.classList.remove("reveal-item", "is-visible");
        (el as HTMLElement).style.removeProperty("--reveal-index");
      });
    };
  }, [pathname]);

  return null;
}
