/** @jsxImportSource ./i18n */
import React, { useState, useRef, useEffect, useLayoutEffect } from "react";
import { ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import "./rail.css";

export default function ProjectRail({ children, auto, storageKey }) {
  const track = useRef(null),
    drag = useRef(null),
    suppress = useRef(false);
  const [running, run] = useState(
    () => auto && !matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  const [position, set] = useState({ index: 0, end: 0, visible: 1 });
  const [inView, observe] = useState(false);
  const [hover, hold] = useState(false);
  const count = children.length;
  function stride() {
    const el = track.current;
    return (
      el.children[1]?.offsetLeft - el.children[0]?.offsetLeft ||
      el.clientWidth ||
      1
    );
  }
  function measure() {
    const el = track.current,
      width = stride();
    const end = Math.ceil((el.scrollWidth - el.clientWidth) / width - 0.01);
    const index =
      el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
        ? end
        : Math.round(el.scrollLeft / width);
    set({
      index: Math.max(0, index),
      end,
      visible: Math.max(1, Math.floor((el.clientWidth + 8) / width)),
    });
  }
  function go(i, manual = true) {
    if (manual) run(false);
    track.current.scrollTo({
      left: i * stride(),
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  useLayoutEffect(() => {
    const el = track.current;
    try {
      const state = JSON.parse(sessionStorage.getItem("lemase:rail"));
      if (state?.key === storageKey) el.scrollLeft = state.offset * stride();
    } catch {}
    measure();
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    const visibility = new IntersectionObserver(
      ([e]) => observe(e.isIntersecting),
      { threshold: 0.25 },
    );
    visibility.observe(el);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, [count]);
  useEffect(() => {
    if (!inView || !running || hover || !position.end) return;
    const timer = setInterval(() => {
      if (document.hidden || document.querySelector("dialog[open]")) return;
      go(position.index >= position.end ? 0 : position.index + 1, false);
    }, 3600);
    return () => clearInterval(timer);
  }, [running, hover, inView, position.index, position.end]);
  const { index, end, visible } = position;
  return (
    <div
      className="project-rail"
      role="region"
      aria-label="Loyihalar"
      onMouseEnter={() => hold(true)}
      onMouseLeave={() => hold(false)}
    >
      <div
        ref={track}
        className="project-track"
        tabIndex={0}
        onFocus={(e) => {
          if (
            e.currentTarget.matches(":focus-visible") ||
            e.target.matches(":focus-visible")
          )
            run(false);
        }}
        onKeyDown={(e) => {
          const target = {
            ArrowRight: index + 1,
            ArrowLeft: index - 1,
            Home: 0,
            End: end,
          }[e.key];
          if (typeof target === "number") {
            e.preventDefault();
            go(target);
          }
        }}
        onScroll={() => {
          measure();
          try {
            sessionStorage.setItem(
              "lemase:rail",
              JSON.stringify({
                key: storageKey,
                offset: track.current.scrollLeft / stride(),
              }),
            );
          } catch {}
        }}
        onWheel={(e) => {
          if (e.deltaX) run(false);
        }}
        onPointerDown={(e) => {
          suppress.current = false;
          if (e.pointerType !== "mouse") {
            run(false);
            return;
          }
          if (e.button === 0)
            drag.current = { x: e.clientX, left: e.currentTarget.scrollLeft };
        }}
        onDragStart={(e) => e.preventDefault()}
        onPointerMove={(e) => {
          if (!drag.current || !e.buttons) return;
          const delta = e.clientX - drag.current.x;
          if (!suppress.current && Math.abs(delta) < 6) return;
          if (!suppress.current) {
            run(false);
            suppress.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            e.currentTarget.classList.add("dragging");
          }
          e.currentTarget.scrollLeft = drag.current.left - delta;
        }}
        onLostPointerCapture={(e) => {
          drag.current = null;
          e.currentTarget.classList.remove("dragging");
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
        onClickCapture={(e) => {
          if (suppress.current && e.detail) {
            e.preventDefault();
            e.stopPropagation();
            suppress.current = false;
          }
        }}
      >
        {children}
      </div>
      {end > 0 && (
        <div className="rail-nav">
          <button
            onClick={() => run(!running)}
            aria-label={running ? "Pauza" : "Avtomatik ko‘rish"}
          >
            {running ? <Pause /> : <Play />}
          </button>
          <span>
            {String(index + 1).padStart(2, "0")} <i>/</i> {count}
          </span>
          <input
            type="range"
            aria-label="Loyihalarni surish"
            min="0"
            max={end}
            value={index}
            onChange={(e) => {
              run(false);
              track.current.scrollLeft = Number(e.target.value) * stride();
            }}
            style={{
              "--portion": ((index + visible) / (end + visible)) * 100 + "%",
            }}
          />
          <button
            aria-label="Oldingi loyiha"
            onClick={() => go(index === 0 ? end : index - 1)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label="Keyingi loyiha"
            onClick={() => go(index >= end ? 0 : index + 1)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </div>
  );
}
