"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Moon, Sun, Tag, RotateCw, Pause, Footprints, Map as MapIcon, Maximize2, Minimize2, Glasses, X } from "lucide-react";
import { FARM_GROUPS, type FarmFeature } from "@/lib/bucket-list";
import { BucketIconView } from "./icons";
import FarmCycle from "./FarmCycle";
import { PLACES } from "./farm/places";
import type { FarmApi, FarmMode, FarmRequest } from "./Farm3D";

const Farm3D = dynamic(() => import("./Farm3D"), {
  ssr: false,
  loading: () => <div className="farm3d farm3d--loading">Building the farm…</div>,
});

const FEATURE_BY_PIN = new Map<number, FarmFeature>(
  FARM_GROUPS.flatMap((g) => g.features).flatMap((f) => (f.pin ? [[f.pin, f] as [number, FarmFeature]] : [])),
);

export default function Farmhouse() {
  const [night, setNight] = useState(false);
  const [labels, setLabels] = useState(true);
  const [rotate, setRotate] = useState(true);
  const [mode, setMode] = useState<FarmMode>("overview");
  const [request, setRequest] = useState<FarmRequest | null>(null);
  const [activePin, setActivePin] = useState<number | null>(null);
  const [place, setPlace] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const [vr, setVr] = useState(false);
  const [inView, setInView] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<FarmApi | null>(null);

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

  // Offer "Enter VR" only where a headset can actually be used.
  useEffect(() => {
    navigator.xr
      ?.isSessionSupported("immersive-vr")
      .then((ok) => setVr(ok))
      .catch(() => {});
  }, []);

  // Full screen is a fixed overlay (works on phones too); Esc leaves it.
  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    document.addEventListener("keydown", onKey);
    document.documentElement.classList.add("bl-noscroll");
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("bl-noscroll");
    };
  }, [full]);

  const focusPin = (pin: number) => {
    setActivePin(pin);
    setRequest((r) => ({ kind: "pin", pin, key: (r?.key ?? 0) + 1 }));
  };
  // From the list below: bring the 3D view back on screen, then fly there.
  const focusPinFromList = (pin: number) => {
    stageRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    focusPin(pin);
  };
  const goPlace = (id: string) => setRequest((r) => ({ kind: "place", id, key: (r?.key ?? 0) + 1 }));
  const switchMode = (m: FarmMode) => {
    setMode(m);
    if (m === "walk") {
      setRotate(false);
      if (activePin) setRequest((r) => ({ kind: "pin", pin: activePin, key: (r?.key ?? 0) + 1 }));
    }
  };

  const active = activePin ? FEATURE_BY_PIN.get(activePin) : undefined;
  const hereLabel = PLACES.find((p) => p.id === place)?.label;

  return (
    <section id="farmhouse" className="bl-farm" aria-labelledby="bl-farm-heading">
      <div className="bl-wrap">
        <header className="bl-section-head">
          <p className="bl-eyebrow">The big build</p>
          <h2 id="bl-farm-heading">My dream farmhouse</h2>
          <p>
            A home in my own village that mostly runs itself: sun for power, rain for water, a 4-in-1 farm where every
            animal&apos;s waste feeds another, and green fields from the balcony. Tap a number to fly to it, or switch to <strong>Walk inside</strong>{" "}
            to roam the garden and every room, street-view style.
          </p>
        </header>

        <div className={`bl-farm-stage${full ? " is-full" : ""}${mode === "walk" ? " is-walk" : ""}`} ref={stageRef}>
          {inView ? (
            <Farm3D
              night={night}
              labels={labels}
              rotate={rotate}
              mode={mode}
              request={request}
              activePin={activePin}
              onPin={focusPin}
              onPlace={setPlace}
              onSpinStop={() => setRotate(false)}
              onReady={(api) => (apiRef.current = api)}
            />
          ) : (
            <div className="farm3d farm3d--loading">Building the farm…</div>
          )}

          <div className="bl-farm-controls" role="toolbar" aria-label="3D view controls">
            <div className="bl-farm-modes" role="group" aria-label="View">
              <button type="button" onClick={() => switchMode("overview")} aria-pressed={mode === "overview"}>
                <MapIcon size={15} aria-hidden />
                Overview
              </button>
              <button type="button" onClick={() => switchMode("walk")} aria-pressed={mode === "walk"}>
                <Footprints size={15} aria-hidden />
                Walk inside
              </button>
            </div>
            <button type="button" onClick={() => setNight((n) => !n)} aria-pressed={night}>
              {night ? <Sun size={15} aria-hidden /> : <Moon size={15} aria-hidden />}
              {night ? "Day" : "Night"}
            </button>
            {mode === "overview" && (
              <>
                <button type="button" onClick={() => setLabels((l) => !l)} aria-pressed={labels}>
                  <Tag size={15} aria-hidden />
                  {labels ? "Hide pins" : "Show pins"}
                </button>
                <button type="button" onClick={() => setRotate((r) => !r)} aria-pressed={rotate}>
                  {rotate ? <Pause size={15} aria-hidden /> : <RotateCw size={15} aria-hidden />}
                  {rotate ? "Stop spin" : "Spin"}
                </button>
              </>
            )}
            <button type="button" onClick={() => setFull((f) => !f)} aria-pressed={full} aria-label={full ? "Exit full screen" : "Full screen"}>
              {full ? <Minimize2 size={15} aria-hidden /> : <Maximize2 size={15} aria-hidden />}
              <span className="bl-farm-optional">{full ? "Exit" : "Full screen"}</span>
            </button>
            {vr && (
              <button type="button" onClick={() => apiRef.current?.enterVR()}>
                <Glasses size={15} aria-hidden />
                Enter VR
              </button>
            )}
          </div>

          {mode === "overview" && active && activePin && (
            <div className="bl-farm-card" role="status">
              <span className="bl-pin" aria-hidden>
                {activePin}
              </span>
              <div>
                <strong>{active.title}</strong>
                <span>{active.detail}</span>
                {active.telugu && <em className="bl-telugu-line">&ldquo;{active.telugu}&rdquo;</em>}
              </div>
              <button type="button" className="bl-farm-card-close" onClick={() => setActivePin(null)} aria-label="Close">
                <X size={14} aria-hidden />
              </button>
            </div>
          )}

          {mode === "walk" && (
            <div className="bl-farm-places">
              <p className="bl-farm-here">{hereLabel ? `You're at: ${hereLabel}` : "Exploring"}</p>
              <div className="bl-farm-place-list" role="group" aria-label="Go to">
                {PLACES.map((p) => (
                  <button key={p.id} type="button" className={p.id === place ? "is-here" : undefined} onClick={() => goPlace(p.id)}>
                    {p.inside && <span aria-hidden>⌂</span>}
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="bl-farm-hint">
            {mode === "walk"
              ? "Drag to look · click the ground or a circle to walk there · W A S D / arrow keys · scroll to zoom"
              : "Drag to rotate · scroll or pinch to zoom · tap a number"}
          </p>
        </div>

        <blockquote className="bl-farm-quote">
          <p>Birds in the morning, tea on the balcony looking at green fields, evening talks with family.</p>
          <p className="bl-telugu">
            &ldquo;Aanandame veru kadaa!&rdquo;
            <span>Isn&apos;t that a different kind of happiness!</span>
          </p>
          <footer>Real peace of mind is in your own village.</footer>
        </blockquote>

        <FarmCycle onPin={focusPinFromList} />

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
                      <button type="button" className="bl-pin" onClick={() => focusPinFromList(f.pin!)} aria-label={`Show ${f.title} in 3D`}>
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
