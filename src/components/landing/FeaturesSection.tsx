"use client";

import { Layers, ReceiptText, Search, ShieldCheck, ShoppingBag } from "lucide-react";
import styles from "./Landing.module.css";

type FeatureProduct = {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
};

type FeaturesSectionProps = {
  products: FeatureProduct[];
};

function money(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

export default function FeaturesSection({ products }: FeaturesSectionProps) {
  const sampleItems = products.slice(0, 2);
  const categories = Array.from(new Set(products.map((p) => p.category))).slice(0, 3);

  return (
    <section id="features" className={styles.bandSubtle} aria-labelledby="features-heading">
      <div className={styles.inner}>
        <header className={styles.sectionHeader}>
          <div className={styles.badgeRow}>
            <span className={styles.eyebrow}>
              <Layers size={11} strokeWidth={2.2} />
              SMART STORE FEATURES
            </span>
            <span className={styles.metaPill}>
              <span className={styles.tealDot} />
              Implemented in this Web App
            </span>
          </div>
          <h2 id="features-heading" className={styles.sectionTitle}>
            Real retail workflows, <span>built cleanly end-to-end.</span>
          </h2>
          <p className={styles.sectionLead}>
            Beyond the visual concept, SmartStore includes a working digital store,
            persistent PostgreSQL shopping sessions, atomic inventory updates, and
            role-based inventory management.
          </p>
        </header>

        <div className={styles.featuresGrid}>
          {/* 1. Live Digital Catalog */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <span className={styles.featureIcon}>
                <Search size={19} strokeWidth={2} />
              </span>
              <span className={styles.featureTag}>GET /api/products</span>
            </div>
            <div>
              <h3 className={styles.featureTitle}>Live Digital Catalog</h3>
              <p className={styles.featureDesc}>
                Browse, search, and filter real store items pulled straight from PostgreSQL
                with live stock quantities and category tags.
              </p>
            </div>
            <div className={styles.featureDemo} aria-hidden="true">
              <div className={styles.miniChips}>
                <span className={styles.miniChipActive}>All products</span>
                {(categories.length > 0 ? categories : ["Fresh produce", "Bakery", "Drinks"]).map((c) => (
                  <span key={c} className={styles.miniChip}>
                    {c}
                  </span>
                ))}
              </div>
              {sampleItems.length > 0 ? (
                sampleItems.map((p) => (
                  <div key={p.id} className={styles.miniListRow}>
                    <span>{p.name}</span>
                    <strong>{money(p.price)}</strong>
                  </div>
                ))
              ) : (
                <>
                  <div className={styles.miniListRow}>
                    <span>Cold brew coffee</span>
                    <strong>$4.25</strong>
                  </div>
                  <div className={styles.miniListRow}>
                    <span>Sourdough loaf</span>
                    <strong>$6.00</strong>
                  </div>
                </>
              )}
            </div>
          </article>

          {/* 2. Active Shopping Sessions */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <span className={styles.featureIcon}>
                <ShoppingBag size={19} strokeWidth={2} />
              </span>
              <span className={styles.featureTag}>POST /api/session</span>
            </div>
            <div>
              <h3 className={styles.featureTitle}>Persistent Store Visits</h3>
              <p className={styles.featureDesc}>
                Every visit tracks an authenticated session with locked unit pricing,
                24-hour expiration cleanup, and instant add/remove basket syncing.
              </p>
            </div>
            <div className={styles.featureDemo} aria-hidden="true">
              <div className={styles.stateFlow}>
                <span className={styles.statePillActive}>ACTIVE</span>
                <span style={{ color: "#94a3b8", fontSize: 12 }}>→</span>
                <span className={styles.statePillDone}>COMPLETED</span>
                <span style={{ color: "#94a3b8", fontSize: 12 }}>|</span>
                <span className={styles.statePill}>EXPIRED (24h)</span>
              </div>
              <div className={styles.miniListRow} style={{ marginTop: 10 }}>
                <span>Item pricing</span>
                <strong>Snapshot locked server-side</strong>
              </div>
            </div>
          </article>

          {/* 3. Atomic Receipt Generation */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <span className={styles.featureIcon}>
                <ReceiptText size={19} strokeWidth={2} />
              </span>
              <span className={styles.featureTag}>POST /api/session/complete</span>
            </div>
            <div>
              <h3 className={styles.featureTitle}>Atomic Receipts (Simulated)</h3>
              <p className={styles.featureDesc}>
                Completing a visit runs inside a database transaction that verifies stock,
                decrements quantities, closes the visit, and creates a unique itemized receipt.
              </p>
            </div>
            <div className={styles.featureDemo} aria-hidden="true">
              <div className={styles.miniReceipt}>
                <div className={styles.miniReceiptTop}>
                  <span>SS-RECEIPT-DEMO</span>
                  <span className={styles.miniReceiptBadge}>SIMULATED</span>
                </div>
                <div className={styles.miniListRow} style={{ borderTop: 0 }}>
                  <span>Payment processing</span>
                  <strong>No card charged</strong>
                </div>
                <div className={styles.miniListRow}>
                  <span>Stock check &amp; decrement</span>
                  <strong>Prisma $transaction</strong>
                </div>
              </div>
            </div>
          </article>

          {/* 4. Role-Based Admin Inventory */}
          <article className={styles.featureCard}>
            <div className={styles.featureHead}>
              <span className={styles.featureIcon}>
                <ShieldCheck size={19} strokeWidth={2} />
              </span>
              <span className={styles.featureTag}>ADMIN ROLE</span>
            </div>
            <div>
              <h3 className={styles.featureTitle}>Role-Based Admin Panel</h3>
              <p className={styles.featureDesc}>
                Protected by signed JWT cookies and bcrypt password hashing, admins can
                view sales metrics, inspect customer sign-ups, and manage store inventory.
              </p>
            </div>
            <div className={styles.featureDemo} aria-hidden="true">
              <div className={styles.miniListRow} style={{ borderTop: 0 }}>
                <span>Auth &amp; sessions</span>
                <strong>bcryptjs + jose JWT</strong>
              </div>
              <div className={styles.miniListRow}>
                <span>Inventory mutations</span>
                <strong>Zod schema validated</strong>
              </div>
              <div className={styles.miniListRow}>
                <span>Access control</span>
                <strong>CUSTOMER / ADMIN roles</strong>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
