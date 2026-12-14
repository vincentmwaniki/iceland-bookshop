"use client";

import { useEffect, useRef, useState } from "react";

// Wraps a piece of the page. When it scrolls into view, it gets the
// class "is-shown", and the style rules in globals.css fade it in.
export default function Reveal({ children, className = "" }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Visitors who prefer less motion, and very old browsers: show at once
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      setShown(true);
      return;
    }

    // The observer is a watcher that tells us when the element is on screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={"reveal " + (shown ? "is-shown " : "") + className}
    >
      {children}
    </div>
  );
}