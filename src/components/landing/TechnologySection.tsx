"use client";

import { Camera, Cpu, Database, LockKeyhole, Radio, Server, Workflow } from "lucide-react";
import styles from "./Landing.module.css";

export default function TechnologySection() {
  return (
    <section id="technology" className={styles.bandLight} aria-labelledby="tech-heading">
      <div className={styles.inner}>
        <header className={styles.sectionHeader}>
          <div className={styles.badgeRow}>
            <span className={styles.eyebrow}>
              <Cpu size={11} strokeWidth={2.2} />
              INTELLIGENT TECHNOLOGY
            </span>
            <span className={styles.metaPill}>
              <span className={styles.cyanDot} />
              Transparent Architecture
            </span>
          </div>
          <h2 id="tech-heading" className={styles.sectionTitle}>
            Real software foundation, <span>clearly separated from hardware concepts.</span>
          </h2>
          <p className={styles.sectionLead}>
            SmartStore keeps live engineering honest: the web store, authentication,
            session state, and database receipts run for real today, while computer vision
            and smart shelf hardware are clearly represented as conceptual simulations.
          </p>
        </header>

        {/* System Architecture Flow Diagram */}
        <div className={styles.techDiagramCard}>
          <div className={styles.techDiagramHeader}>
            <h3>System Architecture Overview</h3>
            <div className={styles.techDiagramLegend}>
              <span>
                <i className={styles.legendSolid} />
                Live App Flow
              </span>
              <span>
                <i className={styles.legendDashed} />
                Conceptual Hardware Integration
              </span>
            </div>
          </div>

          <svg
            viewBox="0 0 980 210"
            className={styles.archSvg}
            role="img"
            aria-label="Architecture diagram showing live Next.js, API, Prisma, and PostgreSQL flow alongside the conceptual simulated camera and shelf sensor layer."
          >
            {/* Solid live flow connectors */}
            <path d="M210 66 H270 M470 66 H530 M730 66 H785" stroke="#0284c7" strokeWidth="2.4" fill="none" />
            <polygon points="270,66 261,61 261,71" fill="#0284c7" />
            <polygon points="530,66 521,61 521,71" fill="#0284c7" />
            <polygon points="785,66 776,61 776,71" fill="#0284c7" />

            {/* Conceptual dashed branch */}
            <path d="M370 112 V146 H260" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 5" fill="none" />
            <path d="M620 112 V146 H720" stroke="#64748b" strokeWidth="1.8" strokeDasharray="5 5" fill="none" />

            {/* Node 1: Web UI */}
            <rect x="20" y="28" width="190" height="76" rx="14" fill="#f8fbfe" stroke="#0284c7" strokeWidth="1.6" />
            <text x="40" y="54" fill="#0284c7" fontSize="10" fontWeight="700" letterSpacing="0.8" fontFamily="ui-monospace, monospace">
              CLIENT LAYER
            </text>
            <text x="40" y="75" fill="#0f172a" fontSize="15" fontWeight="750" fontFamily="system-ui, sans-serif">
              Next.js 15 + React 19
            </text>
            <text x="40" y="92" fill="#64748b" fontSize="11" fontFamily="system-ui, sans-serif">
              Store UI, Basket &amp; Visual Demo
            </text>

            {/* Node 2: API */}
            <rect x="275" y="28" width="195" height="76" rx="14" fill="#f8fbfe" stroke="#0284c7" strokeWidth="1.6" />
            <text x="295" y="54" fill="#0284c7" fontSize="10" fontWeight="700" letterSpacing="0.8" fontFamily="ui-monospace, monospace">
              API + SECURITY
            </text>
            <text x="295" y="75" fill="#0f172a" fontSize="15" fontWeight="750" fontFamily="system-ui, sans-serif">
              Route Handlers + Zod
            </text>
            <text x="295" y="92" fill="#64748b" fontSize="11" fontFamily="system-ui, sans-serif">
              JWT auth &amp; RBAC checks
            </text>

            {/* Node 3: ORM */}
            <rect x="535" y="28" width="195" height="76" rx="14" fill="#f8fbfe" stroke="#0284c7" strokeWidth="1.6" />
            <text x="555" y="54" fill="#0284c7" fontSize="10" fontWeight="700" letterSpacing="0.8" fontFamily="ui-monospace, monospace">
              DATA LAYER
            </text>
            <text x="555" y="75" fill="#0f172a" fontSize="15" fontWeight="750" fontFamily="system-ui, sans-serif">
              Prisma ORM
            </text>
            <text x="555" y="92" fill="#64748b" fontSize="11" fontFamily="system-ui, sans-serif">
              Atomic stock transactions
            </text>

            {/* Node 4: DB */}
            <rect x="790" y="28" width="170" height="76" rx="14" fill="#0f172a" stroke="#0f172a" strokeWidth="1.6" />
            <text x="810" y="54" fill="#38bdf8" fontSize="10" fontWeight="700" letterSpacing="0.8" fontFamily="ui-monospace, monospace">
              STORAGE
            </text>
            <text x="810" y="75" fill="#ffffff" fontSize="15" fontWeight="750" fontFamily="system-ui, sans-serif">
              PostgreSQL
            </text>
            <text x="810" y="92" fill="#cbd5e1" fontSize="11" fontFamily="system-ui, sans-serif">
              Users, Items &amp; Receipts
            </text>

            {/* Conceptual Box */}
            <rect x="260" y="132" width="460" height="60" rx="12" fill="#f8fbfe" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="6 5" />
            <text x="490" y="157" textAnchor="middle" fill="#0369a1" fontSize="10" fontWeight="700" letterSpacing="0.9" fontFamily="ui-monospace, monospace">
              CONCEPTUAL PHYSICAL STORE LAYER (SIMULATED IN UI)
            </text>
            <text x="490" y="176" textAnchor="middle" fill="#475569" fontSize="12" fontWeight="600" fontFamily="system-ui, sans-serif">
              Overhead RGB/Depth Cameras  ·  Shelf Weight Sensors  ·  Smart Entry/Exit Gates
            </text>
          </svg>
        </div>

        {/* Honest 2-Column Technical Breakdown */}
        <div className={styles.techSplit}>
          <div className={styles.techColumn}>
            <div className={styles.techColHead}>
              <h3>Implemented Stack</h3>
              <span className={styles.liveTag}>LIVE IN APP</span>
            </div>
            <ul className={styles.stackList}>
              <li className={styles.stackItem}>
                <span className={styles.stackIcon}>
                  <Workflow size={16} />
                </span>
                <div>
                  <b>Next.js 15 App Router &amp; React 19</b>
                  <span>Type-safe TypeScript frontend paired with colocated REST-style Route Handlers.</span>
                </div>
              </li>
              <li className={styles.stackItem}>
                <span className={styles.stackIcon}>
                  <Database size={16} />
                </span>
                <div>
                  <b>PostgreSQL &amp; Prisma ORM</b>
                  <span>Normalized schema for users, categories, products, sessions, line items, and receipts.</span>
                </div>
              </li>
              <li className={styles.stackItem}>
                <span className={styles.stackIcon}>
                  <LockKeyhole size={16} />
                </span>
                <div>
                  <b>Auth &amp; Input Validation</b>
                  <span>bcrypt password hashing, signed jose JWT cookies, role checks, and Zod request parsing.</span>
                </div>
              </li>
              <li className={styles.stackItem}>
                <span className={styles.stackIcon}>
                  <Server size={16} />
                </span>
                <div>
                  <b>Transaction-Safe Checkout Simulation</b>
                  <span>Atomic stock verification/decrement and server-computed <code>SIMULATED</code> receipt totals.</span>
                </div>
              </li>
            </ul>
          </div>

          <div className={styles.techColumnConcept}>
            <div className={styles.techColHead}>
              <h3>Smart Hardware Layer</h3>
              <span className={styles.conceptTag}>CONCEPTUAL</span>
            </div>
            <ul className={styles.stackList}>
              <li className={styles.stackItem}>
                <span className={styles.stackIcon}>
                  <Camera size={16} />
                </span>
                <div>
                  <b>Multi-Angle Overhead Vision</b>
                  <span>Would map anonymous body silhouettes to shelf zones without facial recognition.</span>
                </div>
              </li>
              <li className={styles.stackItem}>
                <span className={styles.stackIcon}>
                  <Radio size={16} />
                </span>
                <div>
                  <b>Weight-Delta Smart Shelves</b>
                  <span>Would confirm item removals or returns by comparing shelf load changes in real time.</span>
                </div>
              </li>
              <li className={styles.stackItem}>
                <span className={styles.stackIcon}>
                  <Cpu size={16} />
                </span>
                <div>
                  <b>Sensor-to-Session Event Bridge</b>
                  <span>Would dispatch pickup/return events directly into the existing <code>/api/session/items</code> route.</span>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
