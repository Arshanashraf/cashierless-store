"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Coffee, Croissant, Leaf, Milk, Package, ShoppingCart, Sparkles } from "lucide-react";
import { formatCurrency } from "./data";
import type { DemoCartItem } from "./data";
import styles from "./HowItWorksSection.module.css";

type DigitalCartCardProps = {
  items: DemoCartItem[];
  source: "catalog" | "demo";
  visible: boolean;
  prefersReducedMotion: boolean;
  replayKey: number;
};

function ProductThumb({ category, accent, tint }: { category: string; accent: string; tint: string }) {
  const c = category.toLowerCase();
  const Icon =
    c.includes("drink") || c.includes("coffee")
      ? Coffee
      : c.includes("dairy") || c.includes("milk")
      ? Milk
      : c.includes("bakery")
      ? Croissant
      : c.includes("produce")
      ? Leaf
      : c.includes("snack")
      ? Sparkles
      : Package;

  return (
    <span className={styles.cartThumb} style={{ background: tint, color: accent }}>
      <Icon size={16} strokeWidth={1.8} />
    </span>
  );
}

export default function DigitalCartCard({
  items,
  source,
  visible,
  prefersReducedMotion,
  replayKey,
}: DigitalCartCardProps) {
  const [revealedCount, setRevealedCount] = useState(prefersReducedMotion ? items.length : 0);

  useEffect(() => {
    if (!visible) {
      setRevealedCount(0);
      return;
    }
    if (prefersReducedMotion) {
      setRevealedCount(items.length);
      return;
    }

    setRevealedCount(1);
    const timers: number[] = [];
    items.slice(1).forEach((_, idx) => {
      const t = window.setTimeout(() => {
        setRevealedCount(idx + 2);
      }, (idx + 1) * 520);
      timers.push(t);
    });

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [visible, items, prefersReducedMotion, replayKey]);

  const shownItems = items.slice(0, revealedCount);
  const totalCount = shownItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = shownItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const allLoaded = revealedCount >= items.length;

  return (
    <aside
      className={`${styles.floatingCart} ${visible ? styles.floatingCartVisible : ""}`}
      aria-label="Simulated automatic shopping cart preview"
      aria-hidden={!visible}
    >
      <div className={styles.cartHeader}>
        <div className={styles.cartHeaderLeft}>
          <span className={styles.cartIconWrap}>
            <ShoppingCart size={15} strokeWidth={2} />
          </span>
          <div>
            <p className={styles.cartTitle}>Digital Cart</p>
            <span className={styles.cartSubtitle}>
              {totalCount} {totalCount === 1 ? "item" : "items"} · Auto-synced
            </span>
          </div>
        </div>
        <span className={styles.cartDemoPill}>DEMO</span>
      </div>

      <ul className={styles.cartList}>
        {shownItems.map((item) => (
          <li key={item.id} className={styles.cartItem}>
            <ProductThumb category={item.category} accent={item.accent} tint={item.tint} />
            <div className={styles.cartItemMeta}>
              <span className={styles.cartItemName}>{item.name}</span>
              <span className={styles.cartItemSub}>
                Qty {item.quantity} × {formatCurrency(item.price)}
              </span>
            </div>
            <strong className={styles.cartItemTotal}>
              {formatCurrency(item.price * item.quantity)}
            </strong>
          </li>
        ))}
      </ul>

      <div className={styles.cartFooter}>
        <div className={styles.cartTotalRow}>
          <span>Estimated total</span>
          <strong>{formatCurrency(totalAmount)}</strong>
        </div>
        <div className={styles.cartDisclaimer}>
          <CheckCircle2 size={12} strokeWidth={2} />
          <span>
            {allLoaded
              ? source === "catalog"
                ? "Simulated cart using store catalog"
                : "Simulated demonstration data only"
              : "Syncing picked items…"}
          </span>
        </div>
      </div>
    </aside>
  );
}
