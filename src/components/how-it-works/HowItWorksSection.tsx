"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  DoorOpen,
  Info,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
} from "lucide-react";
import { buildDemoCartItems, formatCurrency, JOURNEY_STEPS } from "./data";
import type { StepId, StoreProduct } from "./data";
import DigitalCartCard from "./DigitalCartCard";
import SmartStoreScene from "./SmartStoreScene";
import styles from "./HowItWorksSection.module.css";

type HowItWorksSectionProps = {
  products?: StoreProduct[];
};

const STEP_ICONS: Record<StepId, typeof DoorOpen> = {
  1: DoorOpen,
  2: ShoppingBag,
  3: Camera,
  4: ShoppingCart,
  5: Check,
};

export default function HowItWorksSection({ products }: HowItWorksSectionProps) {
  const [activeStep, setActiveStep] = useState<StepId>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [progressKey, setProgressKey] = useState(0);
  const hasInitializedMotion = useRef(false);

  // Respect user's prefers-reduced-motion setting
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setPrefersReducedMotion(mq.matches);
      if (!hasInitializedMotion.current && mq.matches) {
        setIsPlaying(false);
      }
      hasInitializedMotion.current = true;
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const currentStep = useMemo(
    () => JOURNEY_STEPS.find((s) => s.id === activeStep) ?? JOURNEY_STEPS[0],
    [activeStep]
  );

  const { items: cartItems, source: cartSource } = useMemo(
    () => buildDemoCartItems(products),
    [products]
  );

  const demoCartTotal = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cartItems]
  );

  const goToStep = useCallback((step: StepId) => {
    setActiveStep(step);
    setProgressKey((k) => k + 1);
    if (step === 4) {
      setReplayKey((k) => k + 1);
    }
  }, []);

  const handlePrev = useCallback(() => {
    setActiveStep((prev) => {
      const next = (prev === 1 ? 5 : prev - 1) as StepId;
      if (next === 4) setReplayKey((k) => k + 1);
      return next;
    });
    setProgressKey((k) => k + 1);
  }, []);

  const handleNext = useCallback(() => {
    setActiveStep((prev) => {
      const next = (prev === 5 ? 1 : prev + 1) as StepId;
      if (next === 4) setReplayKey((k) => k + 1);
      return next;
    });
    setProgressKey((k) => k + 1);
  }, []);

  const handleRestart = useCallback(() => {
    setActiveStep(1);
    setReplayKey((k) => k + 1);
    setProgressKey((k) => k + 1);
    if (!prefersReducedMotion) {
      setIsPlaying(true);
    }
  }, [prefersReducedMotion]);

  const handleTogglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
    setProgressKey((k) => k + 1);
  }, []);

  // Auto-advance through all 5 steps when playing
  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setActiveStep((prev) => {
        const next = (prev === 5 ? 1 : prev + 1) as StepId;
        if (next === 4) setReplayKey((k) => k + 1);
        return next;
      });
      setProgressKey((k) => k + 1);
    }, currentStep.durationMs);

    return () => window.clearTimeout(timer);
  }, [isPlaying, activeStep, currentStep.durationMs]);

  const StepIcon = STEP_ICONS[currentStep.id];

  return (
    <section
      id="how-it-works"
      className={styles.section}
      aria-labelledby="hiw-heading"
    >
      <div className={styles.inner}>
        {/* Section Header */}
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <div className={styles.badgeRow}>
              <span className={styles.sectionBadge}>
                <Sparkles size={12} strokeWidth={2} />
                HOW IT WORKS
              </span>
              <span className={styles.simPill}>
                <span className={styles.simDot} />
                Interactive Concept Simulation
              </span>
            </div>

            <h2 id="hiw-heading" className={styles.title}>
              Walk in. Pick up. <span>Walk out.</span>
            </h2>
            <p className={styles.subtitle}>
              Explore the complete five-step cashierless shopping journey below. Watch
              the simulation play automatically, or click any step to inspect how each
              part of the store concept fits together.
            </p>
          </div>

          {/* Concept Overview Flow Strip */}
          <nav className={styles.flowStrip} aria-label="Five step customer journey">
            {JOURNEY_STEPS.map((step, index) => {
              const active = step.id === activeStep;
              const completed = step.id < activeStep;
              return (
                <div key={step.id} className={styles.flowItemWrap}>
                  <button
                    type="button"
                    className={`${styles.flowStepBtn} ${active ? styles.flowStepActive : ""} ${completed ? styles.flowStepCompleted : ""}`}
                    onClick={() => goToStep(step.id)}
                    aria-current={active ? "step" : undefined}
                  >
                    <span className={styles.flowCode}>{step.code}</span>
                    <span className={styles.flowLabel}>{step.shortLabel}</span>
                  </button>
                  {index < JOURNEY_STEPS.length - 1 && (
                    <ChevronRight size={14} className={styles.flowArrow} aria-hidden="true" />
                  )}
                </div>
              );
            })}
          </nav>
        </header>

        {/* Main Showcase Grid: Isometric Store + Contextual Info Panel */}
        <div className={styles.showcaseGrid}>
          {/* Left: Isometric Interactive Store Visualization */}
          <div className={styles.stageCard}>
            <div className={styles.stageTopBar}>
              <div className={styles.stageMeta}>
                <span className={`${styles.liveIndicator} ${isPlaying ? styles.liveIndicatorOn : ""}`} />
                <span className={styles.stageMetaTitle}>
                  STEP {currentStep.code} / 05 — {currentStep.zoneLabel}
                </span>
              </div>

              <div className={styles.stageLegend} aria-hidden="true">
                <span className={styles.legendItem}>
                  <i className={styles.legendCam} />
                  AI Camera
                </span>
                <span className={styles.legendItem}>
                  <i className={styles.legendPath} />
                  Tracking Path
                </span>
                <span className={styles.legendItem}>
                  <i className={styles.legendItemDot} />
                  Active Zone
                </span>
              </div>
            </div>

            <div className={styles.stageBody}>
              <SmartStoreScene
                activeStep={activeStep}
                cartItems={cartItems}
                isPlaying={isPlaying}
                prefersReducedMotion={prefersReducedMotion}
                onSelectStep={goToStep}
              />

              {/* Floating Digital Shopping Cart (primary showcase in Step 04) */}
              <DigitalCartCard
                items={cartItems}
                source={cartSource}
                visible={activeStep === 4}
                prefersReducedMotion={prefersReducedMotion}
                replayKey={replayKey}
              />
            </div>

            <div className={styles.stageFooterNote}>
              <Info size={13} strokeWidth={1.9} />
              <span>
                Tip: Click any highlighted store zone on the floor plan or use the controls below to jump between steps.
              </span>
            </div>
          </div>

          {/* Right: Dynamic Information Panel */}
          <aside className={styles.infoPanel} aria-live="polite">
            <div className={styles.infoHeader}>
              <span className={styles.stepPill}>
                STEP {currentStep.code} OF 05
              </span>
              <span className={`${styles.statusBadge} ${activeStep === 5 ? styles.statusComplete : ""}`}>
                <span className={styles.statusDot} />
                {currentStep.statusLabel}
              </span>
            </div>

            <div className={styles.infoTitleRow}>
              <span className={`${styles.infoIconBox} ${activeStep === 5 ? styles.infoIconComplete : ""}`}>
                <StepIcon size={20} strokeWidth={1.9} />
              </span>
              <div>
                <span className={styles.infoEyebrow}>{currentStep.eyebrow}</span>
                <h3 className={styles.infoTitle}>{currentStep.title}</h3>
              </div>
            </div>

            <p className={styles.infoDesc}>{currentStep.description}</p>

            <div className={styles.highlightBox}>
              <Check size={15} strokeWidth={2.2} className={styles.highlightIcon} />
              <span>{currentStep.highlight}</span>
            </div>

            {/* Key Illustrative Snapshot */}
            <div className={styles.metricsRow}>
              <div className={styles.metricCell}>
                <span className={styles.metricLabel}>Activity status</span>
                <strong className={styles.metricValue}>{currentStep.actionSummary}</strong>
              </div>
              <div className={styles.metricCell}>
                <span className={styles.metricLabel}>
                  {activeStep === 4 || activeStep === 5 ? "Demo cart total" : "Checkout wait"}
                </span>
                <strong className={styles.metricValue}>
                  {activeStep === 4 || activeStep === 5
                    ? formatCurrency(demoCartTotal)
                    : currentStep.waitTime}
                </strong>
              </div>
            </div>

            {/* Technologies Involved */}
            <div className={styles.techBlock}>
              <div className={styles.techHeading}>
                <Cpu size={13} strokeWidth={2} />
                <span>Technology Involved</span>
              </div>
              <div className={styles.techChips}>
                {currentStep.technologies.map((tech) => (
                  <span key={tech} className={styles.techChip}>
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            {/* Clear Honesty / Demo Distinction Notice */}
            <div className={styles.disclaimerBox}>
              <ShieldAlert size={14} strokeWidth={1.9} />
              <p>
                <strong>Illustrative Demo:</strong> Camera tracking, sensor mapping, and
                exit billing shown here are simulated animations for presentation—no live
                AI cameras or real payments are connected.
              </p>
            </div>
          </aside>
        </div>

        {/* Bottom Interactive Controls & 5-Step Progress Bar */}
        <div
          className={styles.controlBar}
          role="region"
          aria-label="Simulation playback controls"
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") {
              e.preventDefault();
              handlePrev();
            } else if (e.key === "ArrowRight") {
              e.preventDefault();
              handleNext();
            }
          }}
        >
          <div className={styles.controlButtons}>
            <button
              type="button"
              className={styles.ctrlBtn}
              onClick={handlePrev}
              aria-label="Previous step"
            >
              <ChevronLeft size={16} />
              <span className={styles.ctrlText}>Previous</span>
            </button>

            <button
              type="button"
              className={styles.playBtn}
              onClick={handleTogglePlay}
              aria-label={isPlaying ? "Pause simulation" : "Play simulation"}
            >
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              <span>{isPlaying ? "Pause" : "Play"}</span>
            </button>

            <button
              type="button"
              className={styles.ctrlBtn}
              onClick={handleNext}
              aria-label="Next step"
            >
              <span className={styles.ctrlText}>Next</span>
              <ChevronRight size={16} />
            </button>

            <button
              type="button"
              className={styles.ctrlBtnGhost}
              onClick={handleRestart}
              aria-label="Restart simulation"
              title="Restart from Step 01"
            >
              <RotateCcw size={15} />
              <span className={styles.ctrlText}>Restart</span>
            </button>
          </div>

          <div className={styles.progressTrack} role="tablist" aria-label="Jump to step">
            {JOURNEY_STEPS.map((step) => {
              const isCurrent = step.id === activeStep;
              const isDone = step.id < activeStep;
              return (
                <button
                  key={step.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  className={`${styles.progressSegment} ${isCurrent ? styles.progressCurrent : ""} ${isDone ? styles.progressDone : ""}`}
                  onClick={() => goToStep(step.id)}
                >
                  <div className={styles.progressBarOuter}>
                    {isDone && <div className={styles.progressBarFillFull} />}
                    {isCurrent && (
                      <div
                        key={progressKey}
                        className={`${styles.progressBarFillActive} ${!isPlaying ? styles.progressPaused : ""}`}
                        style={{
                          animationDuration: `${step.durationMs}ms`,
                        }}
                      />
                    )}
                  </div>
                  <div className={styles.progressLabelRow}>
                    <span className={styles.progressNum}>{step.code}</span>
                    <span className={styles.progressName}>{step.shortLabel}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
