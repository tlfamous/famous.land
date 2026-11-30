import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminAuth";
import "./projects.css";

export const metadata: Metadata = {
  title: "Projects · Famous Land",
  description: "Build projects around Famous Land on Lake Monomonac.",
  robots: { index: false, follow: false, nocache: true }
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function ProjectsPage() {
  await requireAdminPage("/projects");

  return (
    <div className="pj-root pj-wrap">
  <div className="pj-hero">
    <p className="pj-eyebrow">Projects</p>
    <h1>Things we're building</h1>
    <p className="pj-lede">Build logs from around the lake: the designs, the decisions, the receipts and the photos, kept up to date as the work moves along.</p>
  </div>

  <section className="pj-grid pj-cards" aria-label="Project list">
    <a className="pj-card" href="/projects/sauna">
      <img src="/projects-assets/sauna/renders/exterior-3q-v4.jpg" alt="Rendering of a round sauna with vertical honey-colored siding, a tall curved glass window, an open entry and a straight chimney pipe" width="1800" height="1200" loading="lazy" />
      <div className="pj-body">
        <p><span className="pj-pill">In progress</span><span className="pj-pill pj-muted">Started Nov 2026</span></p>
        <h2>Round wood-fired sauna</h2>
        <p>An 8 ft round sauna on Lake Monomonac, Winchendon MA, with a HUUM HIVE Flow stove, curved shower-door glass and vertical Harvest Honey siding.</p>
        <p className="pj-note">Slab poured · framing and roof deck up · Finn order placed</p>
      </div>
    </a>
  </section>
    </div>
  );
}
