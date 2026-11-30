"use client";

import Link from "next/link";
import { useEffect } from "react";
import { PromoZoneCompositeMap } from "@/components/InteractiveLandMap";
import { getOrCreateDeviceId, getOrCreatePlayerId } from "@/lib/localPlayer";
import type { PromoMarker } from "@/lib/promoMarkers";

export function PromoMarkerLanding({ promo }: { promo: PromoMarker }) {
  useEffect(() => {
    fetch("/api/promo-scan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        player_id: getOrCreatePlayerId(),
        device_id: getOrCreateDeviceId(),
        promo_id: promo.promo_id
      }),
      keepalive: true
    }).catch(() => {
      // The promotional page remains useful if a scan cannot be recorded immediately.
    });
  }, [promo.promo_id]);

  return (
    <div className="quest-promo-page promo-marker-page">
      <section className="quest-promo-hero" aria-labelledby="promo-title">
        <div className="quest-promo-hero-copy">
          <p className="eyebrow">Famous Land</p>
          <h1 id="promo-title">A quest hiding in plain sight.</h1>
          <p>
            Find Famous Land QR markers around the property, scan them with your phone,
            and explore all four game zones.
          </p>
          <div className="quest-promo-actions">
            <Link className="button primary quest-promo-primary" href="/quest">
              Open the quest
            </Link>
            <a className="quest-promo-text-link" href="#game-map">
              See the map
            </a>
          </div>
        </div>
      </section>

      <section className="quest-promo-section" aria-labelledby="promo-how-title">
        <div className="quest-promo-section-heading">
          <p className="eyebrow">How it works</p>
          <h2 id="promo-how-title">Find, scan, explore.</h2>
          <p>
            Each Famous Land marker opens a point on the quest. Your phone keeps track of
            the markers you find as you move between Lakeview, No Wake, Treetop, and
            Hillside.
          </p>
        </div>
        <div className="quest-step-grid">
          <article className="quest-step">
            <span className="quest-step-number">1</span>
            <h3>Find a marker</h3>
            <p>Look for Famous Land QR markers around the property.</p>
          </article>
          <article className="quest-step">
            <span className="quest-step-number">2</span>
            <h3>Scan it</h3>
            <p>Use your phone camera to open the marker and add it to your quest.</p>
          </article>
          <article className="quest-step">
            <span className="quest-step-number">3</span>
            <h3>Keep exploring</h3>
            <p>Visit all four zones and see how much of Famous Land you can find.</p>
          </article>
        </div>
      </section>

      <section className="quest-zone-band" id="game-map" aria-labelledby="promo-map-title">
        <div className="quest-zone-copy">
          <p className="eyebrow">Four game zones</p>
          <h2 id="promo-map-title">The quest is spread across the land.</h2>
          <p>
            Start wherever you are, then use the quest to see the maps and keep track of
            what you have found.
          </p>
          <Link className="button primary quest-promo-primary" href="/quest">
            Explore the quest
          </Link>
        </div>
        <div className="quest-zone-map">
          <PromoZoneCompositeMap />
        </div>
      </section>
    </div>
  );
}
