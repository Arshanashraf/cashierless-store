"use client";

import { ArrowRight, Play, Sparkles } from "lucide-react";
import styles from "./Landing.module.css";

type FinalCtaSectionProps = {
  onStartShopping: () => void;
  onReplayHowItWorks: () => void;
};

export default function FinalCtaSection({
  onStartShopping,
  onReplayHowItWorks,
}: FinalCtaSectionProps) {
  return (
    <section className={styles.ctaBand} aria-labelledby="cta-heading">
      <div className={styles.ctaCard}>
        <div>
          <span className={styles.ctaEyebrow}>
            <Sparkles size={12} strokeWidth={2.2} />
            EXPERIENCE SMARTSTORE
          </span>
          <h2 id="cta-heading" className={styles.ctaTitle}>
            Ready to step into the <span>cashierless store?</span>
          </h2>
          <p className={styles.ctaLead}>
            Sign in to start a digital shopping visit, pick real items from the store
            catalog, and receive an instant itemized simulated receipt—no checkout lines.
          </p>
        </div>

        <div className={styles.ctaActions}>
          <button type="button" className={styles.btnPrimary} onClick={onStartShopping}>
            Start shopping demo
            <ArrowRight size={16} />
          </button>
          <button type="button" className={styles.ctaGhostBtn} onClick={onReplayHowItWorks}>
            <Play size={14} />
            How it works
          </button>
        </div>
      </div>
    </section>
  );
}
