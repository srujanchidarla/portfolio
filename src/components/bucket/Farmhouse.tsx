"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Moon, Sun, Tag, RotateCw, Pause } from "lucide-react";
import { FARM_GROUPS } from "@/lib/bucket-list";
import { BucketIconView } from "./icons";

const Farm3D = dynamic(() => import("./Farm3D"), {
  ssr: false,
  loading: () => <div className="farm3d farm3d--loading">Building the farm…</div>,
});

export default function Farmhouse() {
  const [night, setNight] = useState(false);
  const [labels, setLabels] = useState(true);
  const [rotate, setRotate] = useState(true);
  const [activePin, setActivePin] = useState<number | null>(null);
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  // Only load three.js when the farm scrolls near the viewport.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const selectPin = (pin: number) => {
    setActivePin(pin);
    document.getElementById(`farm-feature-${pin}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  return (
    <section id="farmhouse" className="bl-farm" aria-labelledby="bl-farm-heading">
      <div className="bl-wrap">
        <header className="bl-section-head">
          <p className="bl-eyebrow">The big build</p>
          <h2 id="bl-farm-heading">My dream farmhouse</h2>
          <p>
            A home in my own village that mostly runs itself: sun for power, rain for water, cows for milk and gas, hens
            and fish, and green fields from the balcony. Drag to look around, switch to night to see the solar lights
            come on, and tap a number to see what it is.
          </p>
        </header>

        <div className="bl-farm-stage" ref={stageRef}>
          {inView ? (
            <Farm3D night={night} labels={labels} rotate={rotate} activePin={activePin} onPin={selectPin} />
          ) : (
            <div className="farm3d farm3d--loading">Building the farm…</div>
          )}
          <div className="bl-farm-controls" role="toolbar" aria-label="3D view controls">
            <button type="button" onClick={() => setNight((n) => !n)} aria-pressed={night}>
              {night ? <Sun size={15} aria-hidden /> : <Moon size={15} aria-hidden />}
              {night ? "Day" : "Night"}
            </button>
            <button type="button" onClick={() => setLabels((l) => !l)} aria-pressed={labels}>
              <Tag size={15} aria-hidden />
              {labels ? "Hide pins" : "Show pins"}
            </button>
            <button type="button" onClick={() => setRotate((r) => !r)} aria-pressed={rotate}>
              {rotate ? <Pause size={15} aria-hidden /> : <RotateCw size={15} aria-hidden />}
              {rotate ? "Stop spin" : "Spin"}
            </button>
          </div>
          <p className="bl-farm-hint">Drag to rotate · scroll or pinch to zoom</p>
        </div>

        <blockquote className="bl-farm-quote">
          <p>Birds in the morning, tea on the balcony looking at green fields, evening talks with family.</p>
          <p className="bl-telugu">
            &ldquo;Aanandame veru kadaa!&rdquo;
            <span>Isn&apos;t that a different kind of happiness!</span>
          </p>
          <footer>Real peace of mind is in your own village.</footer>
        </blockquote>

        <div className="bl-farm-groups">
          {FARM_GROUPS.map((group) => (
            <div key={group.id} className={`bl-farm-group${group.id === "ideas" ? " bl-farm-group--ideas" : ""}`}>
              <h3>
                <BucketIconView name={group.icon} size={18} />
                {group.title}
                {group.id === "ideas" && <span className="bl-badge bl-badge--suggested">Suggested</span>}
              </h3>
              <ul>
                {group.features.map((f) => (
                  <li
                    key={f.title}
                    id={f.pin ? `farm-feature-${f.pin}` : undefined}
                    className={f.pin && f.pin === activePin ? "is-active" : undefined}
                  >
                    {f.pin ? (
                      <button type="button" className="bl-pin" onClick={() => setActivePin(f.pin!)} aria-label={`Show ${f.title} in 3D`}>
                        {f.pin}
                      </button>
                    ) : (
                      <span className="bl-pin bl-pin--idea" aria-hidden>
                        +
                      </span>
                    )}
                    <div>
                      <strong>{f.title}</strong>
                      <span>{f.detail}</span>
                      {f.telugu && (
                        <em className="bl-telugu-line">
                          &ldquo;{f.telugu}&rdquo; <small>({f.translation})</small>
                        </em>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
