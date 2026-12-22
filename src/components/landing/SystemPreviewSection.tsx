"use client";

import { useState } from "react";
import { ArrowRight, LayoutDashboard, MonitorSmartphone, ReceiptText, Store } from "lucide-react";
import styles from "./Landing.module.css";

type PreviewProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
};

type SystemPreviewSectionProps = {
  products: PreviewProduct[];
  onOpenStore: () => void;
};

function money(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);
}

export default function SystemPreviewSection({
  products,
  onOpenStore,
}: SystemPreviewSectionProps) {
  const [tab, setTab] = useState<"store" | "api" | "admin">("store");
  const visibleProducts = products.slice(0, 4);

  return (
    <section id="system-preview" className={styles.bandSubtle} aria-labelledby="preview-heading">
      <div className={styles.inner}>
        <header className={styles.sectionHeader}>
          <div className={styles.badgeRow}>
            <span className={styles.eyebrow}>
              <MonitorSmartphone size={11} strokeWidth={2.2} />
              LIVE SYSTEM PREVIEW
            </span>
            <span className={styles.metaPill}>
              <span className={styles.tealDot} />
              {products.length > 0 ? "Connected to Store API" : "Preview Mode"}
            </span>
          </div>
          <h2 id="preview-heading" className={styles.sectionTitle}>
            Step inside the <span>working SmartStore app.</span>
          </h2>
          <p className={styles.sectionLead}>
            Preview the live product catalog, session-to-receipt API flow, and the
            metrics tracked by the admin panel—then launch the real interactive store.
          </p>
        </header>

        <div className={styles.previewShell}>
          <div className={styles.previewTopBar}>
            <div className={styles.previewTabs} role="tablist" aria-label="System preview views">
              <button
                type="button"
                role="tab"
                aria-selected={tab === "store"}
                className={tab === "store" ? styles.previewTabActive : styles.previewTab}
                onClick={() => setTab("store")}
              >
                <Store size={14} />
                Store Catalog
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "api"}
                className={tab === "api" ? styles.previewTabActive : styles.previewTab}
                onClick={() => setTab("api")}
              >
                <ReceiptText size={14} />
                Session Flow
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === "admin"}
                className={tab === "admin" ? styles.previewTabActive : styles.previewTab}
                onClick={() => setTab("admin")}
              >
                <LayoutDashboard size={14} />
                Admin Metrics
              </button>
            </div>

            <button type="button" className={styles.btnPrimary} style={{ minHeight: 36, padding: "0 14px", fontSize: 12 }} onClick={onOpenStore}>
              Open the store
              <ArrowRight size={14} />
            </button>
          </div>

          <div className={styles.previewBody}>
            {tab === "store" && (
              <>
                {visibleProducts.length > 0 ? (
                  <div className={styles.previewProductGrid}>
                    {visibleProducts.map((p) => (
                      <article key={p.id} className={styles.previewProductCard}>
                        <div className={styles.previewProdTop}>
                          <span className={styles.previewProdCat}>{p.category}</span>
                          <span className={styles.previewProdStock}>
                            {p.stock > 0 ? `${p.stock} in stock` : "Sold out"}
                          </span>
                        </div>
                        <h4>{p.name}</h4>
                        <p>{p.description || "Everyday store item available in the digital aisle."}</p>
                        <strong className={styles.previewProdPrice}>{money(p.price)}</strong>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#475569", fontSize: 13.5, margin: "0 0 18px" }}>
                    No products were returned by <code>/api/products</code> right now. Start PostgreSQL
                    and run <code>npm run db:seed</code> to display live seeded inventory here.
                  </p>
                )}

                <div className={styles.previewFooterRow}>
                  <span>
                    Showing live records from <code>GET /api/products</code> ({products.length} total items).
                  </span>
                  <button type="button" className={styles.btnSecondary} style={{ minHeight: 36, padding: "0 14px", fontSize: 12 }} onClick={onOpenStore}>
                    Browse all items
                    <ArrowRight size={14} />
                  </button>
                </div>
              </>
            )}

            {tab === "api" && (
              <>
                <div className={styles.apiStepsGrid}>
                  <article className={styles.apiCard}>
                    <span className={styles.apiMethod}>POST /api/session</span>
                    <h4>1. Start Store Visit</h4>
                    <p>
                      Creates or resumes an authenticated <code>ACTIVE</code> shopping session
                      in PostgreSQL and cleans up expired visits older than 24 hours.
                    </p>
                  </article>
                  <article className={styles.apiCard}>
                    <span className={styles.apiMethod}>POST /api/session/items</span>
                    <h4>2. Sync Basket Changes</h4>
                    <p>
                      Updates line-item quantities with live stock checks and snapshots the
                      authoritative unit price directly from the product record.
                    </p>
                  </article>
                  <article className={styles.apiCard}>
                    <span className={styles.apiMethod}>POST /api/session/complete</span>
                    <h4>3. Close &amp; Issue Receipt</h4>
                    <p>
                      Atomically decrements stock, marks the visit <code>COMPLETED</code>, and
                      issues a unique <code>SS-...</code> receipt with <code>SIMULATED</code> payment status.
                    </p>
                  </article>
                </div>
                <div className={styles.previewFooterRow}>
                  <span>All basket totals are computed server-side inside Prisma transactions.</span>
                  <span>No real payment gateway connected.</span>
                </div>
              </>
            )}

            {tab === "admin" && (
              <>
                <div className={styles.apiStepsGrid}>
                  <article className={styles.apiCard}>
                    <span className={styles.apiMethod}>METRICS</span>
                    <h4>Store Activity Overview</h4>
                    <p>
                      Tracks cumulative simulated sales, registered shoppers, active catalog
                      count, and total completed visits inside the protected Admin view.
                    </p>
                  </article>
                  <article className={styles.apiCard}>
                    <span className={styles.apiMethod}>CATALOG CRUD</span>
                    <h4>Live Shelf Management</h4>
                    <p>
                      Admins can create, edit, or delete products with Zod-validated prices
                      and stock counts; items tied to past receipts are protected from deletion.
                    </p>
                  </article>
                  <article className={styles.apiCard}>
                    <span className={styles.apiMethod}>RECEIPT AUDIT</span>
                    <h4>Customer Visit History</h4>
                    <p>
                      Signed-in shoppers see their personal receipts, while admins can inspect
                      recent completed visits and newly registered accounts.
                    </p>
                  </article>
                </div>
                <div className={styles.previewFooterRow}>
                  <span>Protected by server-side role verification (<code>ADMIN</code> role required).</span>
                  <span>No customer data is exposed to unauthenticated visitors.</span>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
