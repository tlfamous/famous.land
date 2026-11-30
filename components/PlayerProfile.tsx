"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ZoneScanCountMap } from "@/components/InteractiveLandMap";
import { copyTextToClipboard } from "@/components/copyTextToClipboard";
import { markers, zones } from "@/lib/markers";
import type { PlayerProfileReport } from "@/lib/db";

type EditStatus = "idle" | "saving" | "saved" | "error";
type SendStatus = "idle" | "sending" | "sent" | "stub" | "error";
type SmsStatus = "idle" | "generating" | "copied" | "ready" | "error";

export function PlayerProfile({ profile }: { profile: PlayerProfileReport }) {
  const { player } = profile;
  const markerCounts = Object.fromEntries(profile.marker_counts.map((marker) => [marker.marker_id, marker.count]));
  const [name, setName] = useState(player.name ?? "");
  const [email, setEmail] = useState(player.email ?? "");
  const [phoneNumber, setPhoneNumber] = useState(player.phone_number ?? "");
  const [editStatus, setEditStatus] = useState<EditStatus>("idle");
  const [editMessage, setEditMessage] = useState("");
  const [emailStatus, setEmailStatus] = useState<SendStatus>("idle");
  const [emailMessage, setEmailMessage] = useState("");
  const [smsStatus, setSmsStatus] = useState<SmsStatus>("idle");
  const [smsMessage, setSmsMessage] = useState("");
  const [smsCopy, setSmsCopy] = useState("");

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setEditStatus("saving");
    setEditMessage("");

    const response = await fetch("/api/admin/player-contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ player_id: player.player_id, name, email, phone_number: phoneNumber })
    });
    const data = (await response.json().catch(() => null)) as { ok?: boolean; error?: string } | null;

    if (!response.ok || !data?.ok) {
      setEditStatus("error");
      setEditMessage(data?.error ?? "Contact details could not be saved.");
      return;
    }

    setEditStatus("saved");
    setEditMessage("Player profile saved.");
  }

  async function sendRecoveryEmail() {
    if (!email.trim()) {
      setEmailStatus("error");
      setEmailMessage("Add an email before sending recovery.");
      return;
    }

    setEmailStatus("sending");
    setEmailMessage("");
    const response = await fetch("/api/recover", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim() })
    });
    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; error?: string; mode?: "email_sent" | "stub"; message?: string }
      | null;

    if (!response.ok || !data?.ok) {
      setEmailStatus("error");
      setEmailMessage(data?.error ?? "Recovery email could not be sent.");
      return;
    }

    setEmailStatus(data.mode === "email_sent" ? "sent" : "stub");
    setEmailMessage(data.message ?? "If progress exists for that email, a recovery link is on the way.");
  }

  async function generateSmsCopy() {
    if (!phoneNumber.trim()) {
      setSmsStatus("error");
      setSmsMessage("Add a phone number before generating SMS copy.");
      return;
    }

    setSmsStatus("generating");
    setSmsMessage("");
    const response = await fetch("/api/admin/player-recovery-sms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ player_id: player.player_id })
    });
    const data = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; sms_text?: string } | null;

    if (!response.ok || !data?.ok || !data.sms_text) {
      setSmsStatus("error");
      setSmsMessage(data?.error ?? "SMS recovery copy could not be generated.");
      return;
    }

    setSmsCopy(data.sms_text);
    if (await copyTextToClipboard(data.sms_text)) {
      setSmsStatus("copied");
      setSmsMessage("SMS recovery copy is on your clipboard.");
    } else {
      setSmsStatus("ready");
      setSmsMessage("SMS recovery copy is ready below.");
    }
  }

  return (
    <div className="stack player-profile-page">
      <div className="player-profile-page-head">
        <Link className="button secondary compact-button" href="/quest/admin/players">
          Back to players
        </Link>
        <div>
          <p className="eyebrow">Player profile</p>
          <h1>{player.name || player.email || shortPlayerId(player.player_id)}</h1>
          <code title={player.player_id}>{player.player_id}</code>
        </div>
      </div>

      <section className="player-profile-summary" aria-label="Player scan summary">
        <article><span>Scans</span><strong>{player.scan_count}</strong></article>
        <article><span>Markers</span><strong>{player.marker_count}</strong></article>
        <article><span>Last scan</span><strong>{player.last_scan_at ? formatEasternDateTime(player.last_scan_at) : "None"}</strong></article>
      </section>

      <section className="card player-profile-contact-card">
        <div className="report-section-head"><p className="eyebrow">Contact</p><h2>Edit profile</h2></div>
        <form className="form compact-form" onSubmit={saveProfile}>
          <label htmlFor="profile-name">Name</label>
          <input id="profile-name" autoComplete="name" placeholder="Player name" value={name} onChange={(event) => setName(event.target.value)} />
          <label htmlFor="profile-email">Email</label>
          <input id="profile-email" autoComplete="email" inputMode="email" placeholder="player@example.com" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          <label htmlFor="profile-phone">Phone number</label>
          <input id="profile-phone" autoComplete="tel" inputMode="tel" placeholder="(978) 555-0100" type="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} />
          <button className="button primary" disabled={editStatus === "saving"} type="submit">{editStatus === "saving" ? "Saving..." : "Save profile"}</button>
        </form>
        {editMessage ? <div className={editStatus === "error" ? "notice error" : "notice"}><p>{editMessage}</p></div> : null}
        <div className="player-recovery-actions">
          <div className="compact-form"><p className="eyebrow">Recovery email</p><p className="form-note">Sends the current one-tap recovery email.</p><button className="button primary" disabled={!email.trim() || emailStatus === "sending"} onClick={sendRecoveryEmail} type="button">{emailStatus === "sending" ? "Sending..." : "Send recovery email"}</button></div>
          <div className="compact-form"><p className="eyebrow">Recovery SMS</p><p className="form-note">Generates text to copy and send from your SMS app.</p><button className="button secondary" disabled={!phoneNumber.trim() || smsStatus === "generating"} onClick={generateSmsCopy} type="button">{smsStatus === "generating" ? "Generating..." : "Copy recovery SMS"}</button></div>
        </div>
        {emailMessage ? <div className={emailStatus === "error" ? "notice error" : "notice"}><p>{emailMessage}</p></div> : null}
        {smsMessage ? <div className={smsStatus === "error" ? "notice error" : "notice"}><p>{smsMessage}</p></div> : null}
        {smsCopy ? <div className="compact-form"><label className="field compact-search" htmlFor="sms-copy"><span>SMS copy</span><textarea id="sms-copy" readOnly rows={5} value={smsCopy} /></label><button className="button secondary" onClick={() => copyTextToClipboard(smsCopy)} type="button">Copy message</button></div> : null}
      </section>

      <section className="card player-profile-maps-card">
        <div className="report-section-head"><p className="eyebrow">Scans by marker</p><h2>Player map activity</h2></div>
        <div className="player-profile-map-grid">
          {zones.map((zone) => <article className="report-zone-map-card" key={zone}><div className="report-zone-map-frame"><ZoneScanCountMap markerCounts={markerCounts} zone={zone} /></div><div className="report-zone-map-total"><span>{zone}</span><strong>{markers.filter((marker) => marker.zone === zone).reduce((total, marker) => total + (markerCounts[marker.marker_id] ?? 0), 0)}</strong><small>scans</small></div></article>)}
        </div>
        <div className="report-table-wrap"><table className="report-table player-marker-count-table"><thead><tr><th>Marker</th><th>Zone</th><th>Scans</th></tr></thead><tbody>{markers.map((marker) => <tr key={marker.marker_id}><td><strong>{marker.marker_name}</strong><small>{marker.short_code}</small></td><td>{marker.zone}</td><td>{markerCounts[marker.marker_id] ?? 0}</td></tr>)}</tbody></table></div>
      </section>
    </div>
  );
}

const easternDateTimeFormatter = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", second: "2-digit" });
function formatEasternDateTime(value: string) { return easternDateTimeFormatter.format(new Date(value)); }
function shortPlayerId(value: string) { return value.length > 12 ? `${value.slice(0, 8)}...` : value; }
