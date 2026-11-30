import type { CSSProperties, ReactNode } from "react";
import { getScanReport } from "@/lib/db";
import { TOTAL_MARKERS } from "@/lib/game";
import { zones } from "@/lib/markers";
import { ZoneScanCountMap } from "@/components/InteractiveLandMap";
import { ReportFilters } from "@/components/ReportFilters";
import type { ScanReport, ScanReportFilterInput, ScanReportFilters, ScanTimelineUnit } from "@/lib/db";

const easternDateTimeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/New_York",
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  second: "2-digit"
});

export async function AdminReports({ filters }: { filters?: ScanReportFilterInput }) {
  const report = await getScanReport(filters);
  const cumulativeTimeline = report.timeline.reduce<Array<(typeof report.timeline)[number] & { cumulative_count: number }>>(
    (buckets, bucket) => {
      const priorCount = buckets.at(-1)?.cumulative_count ?? 0;
      buckets.push({ ...bucket, cumulative_count: priorCount + bucket.count });
      return buckets;
    },
    []
  );
  const chartMax = niceChartMax(Math.max(1, ...cumulativeTimeline.map((bucket) => bucket.cumulative_count)));
  const chartPoints = cumulativeTimeline.map((bucket, index) => {
    const pointBottom = Math.max(12, (bucket.cumulative_count / chartMax) * 76 + 12);

    return {
      ...bucket,
      pointBottom,
      x: ((index + 0.5) / cumulativeTimeline.length) * 100,
      y: 100 - pointBottom
    };
  });
  const zoneCountMap = new Map(report.zone_counts.map((zoneCount) => [zoneCount.zone, zoneCount.count]));
  const markerCountMap = Object.fromEntries(
    report.marker_counts.map((markerCount) => [markerCount.marker_id, markerCount.count])
  );

  return (
    <div className="analytics-dashboard">
      <section className="dashboard-page-header">
        <div>
          <p className="eyebrow">Analytics</p>
          <h1>Dashboard</h1>
        </div>
      </section>

      <ReportFilters
        zoneOptions={report.zone_options}
        filters={report.filters}
        playerOptions={report.player_options}
      />

      <section className="report-stat-grid" aria-label="Game scan rollups">
        <ReportStat label="Unique players" value={report.unique_phones} detail="Unique players seen" />
        <ReportStat
          label="Identified players"
          value={report.identified_players}
          detail="Players with email or phone"
        />
        <ReportStat
          compact
          label="Latest scan"
          value={report.latest_scan_at ? formatEasternDateTime(report.latest_scan_at) : "None yet"}
          detail="Eastern time"
        />
      </section>

      <section className="card report-timeline-card">
        <div className="split report-section-head">
          <div>
            <p className="eyebrow">Timeline</p>
            <h2>Scans</h2>
          </div>
        </div>
        <div className="scan-chart">
          <div className="scan-chart-plot">
            <svg aria-hidden="true" className="scan-timeline-line" preserveAspectRatio="none" viewBox="0 0 100 100">
              <polyline points={chartPoints.map((point) => `${point.x},${point.y}`).join(" ")} />
            </svg>
            <div
              className="scan-timeline"
              aria-label={`${timelineUnitLabel(report.filters.unit)} scan timeline, ${report.timeline_label}`}
            >
              {chartPoints.map((bucket) => {
                return (
                  <div
                    className="scan-timeline-bucket"
                    key={bucket.start_date}
                    title={`${bucket.start_date} to ${bucket.end_date}: ${bucket.cumulative_count} scans total`}
                  >
                    <span
                      className="scan-timeline-value"
                      style={{ bottom: `calc(${bucket.pointBottom}% + 12px)` } as CSSProperties}
                    >
                      {bucket.cumulative_count}
                    </span>
                    <span
                      aria-label={`${bucket.label}: ${bucket.cumulative_count} scans total`}
                      className="scan-timeline-point"
                      style={{ bottom: `${bucket.pointBottom}%` } as CSSProperties}
                    />
                    <small>{bucket.label}</small>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <section className="report-zone-map-grid" aria-label="Filtered scan counts by map zone">
          {zones.map((zone) => {
            const scanCount = zoneCountMap.get(zone) ?? 0;

            return (
              <article className="report-zone-map-card" key={zone}>
                <div className="report-zone-map-frame">
                  <ZoneScanCountMap markerCounts={markerCountMap} zone={zone} />
                </div>
                <div className="report-zone-map-total">
                  <span>{zone}</span>
                  <strong>{scanCount}</strong>
                  <small>{scanCount === 1 ? "scan" : "scans"}</small>
                </div>
              </article>
            );
          })}
        </section>
      </section>

      <section className="card report-leaderboard-card">
        <div className="split report-section-head">
          <div>
            <p className="eyebrow">Players</p>
            <h2>Leaderboard</h2>
          </div>
          <span>Top {Math.min(report.leaderboard.length, 10)}</span>
        </div>
        <div className="report-table-wrap">
          <table className="report-table report-leaderboard-table">
            <thead>
              <tr>
                <th>Scans</th>
                <th>Progress</th>
                <th>Email ID</th>
                <th>Phone ID</th>
              </tr>
            </thead>
            <tbody>
              {report.leaderboard.length ? (
                report.leaderboard.slice(0, 10).map((player) => (
                  <tr key={player.player_id}>
                    <td>{formatCount(player.scan_count)}</td>
                    <td>
                      <details className="leaderboard-progress">
                        <summary>
                          <strong>{player.marker_count}/{TOTAL_MARKERS}</strong>
                          <span>View markers</span>
                        </summary>
                        <ul aria-label={`Markers scanned by ${player.email_id ?? player.player_id}`}>
                          {player.scanned_markers.length ? (
                            player.scanned_markers.map((marker) => (
                              <li key={marker.marker_id}>
                                <strong>{marker.marker_name}</strong>
                                <span>{marker.zone} · {marker.short_code}</span>
                              </li>
                            ))
                          ) : (
                            <li>No game markers scanned yet.</li>
                          )}
                        </ul>
                      </details>
                    </td>
                    <td>
                      {player.email_id ? (
                        <code title={player.email_id}>{player.email_id}</code>
                      ) : (
                        "UNKNOWN"
                      )}
                    </td>
                    <td>
                      {player.contact_player_id ? (
                        <a
                          className="report-player-id-link"
                          href={buildPlayerContactHref(player.contact_player_id)}
                          title={`Edit player ${player.player_id}`}
                        >
                          <code title={player.player_id}>{shortPhoneId(player.player_id)}</code>
                        </a>
                      ) : (
                        <code title={player.player_id}>{shortPhoneId(player.player_id)}</code>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4}>No player scans for these filters yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card report-log-card">
        <div className="split report-section-head">
          <div>
            <p className="eyebrow">Log</p>
            <h2>Scan log</h2>
          </div>
          <span>{formatLogSummary(report)}</span>
        </div>
        <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th>Date/time (ET)</th>
                <th>Email ID</th>
                <th>Phone ID</th>
                <th>Location</th>
                <th>Zone</th>
                <th>Scan Type</th>
                <th>Contact</th>
              </tr>
            </thead>
            <tbody>
              {report.log.length ? (
                report.log.map((scan) => (
                  <tr key={scan.id}>
                    <td>{formatEasternDateTime(scan.scanned_at)}</td>
                    <td>
                      {scan.email_id ? <code title={scan.email_id}>{scan.email_id}</code> : "UNKNOWN"}
                    </td>
                    <td>
                      <code title={scan.player_id}>{shortPhoneId(scan.player_id)}</code>
                    </td>
                    <td>
                      <strong>{scan.location}</strong>
                      <small>{scan.short_code}</small>
                    </td>
                    <td>{scan.zone}</td>
                    <td>
                      <span
                        className={
                          scan.is_test ? "scan-type test" : scan.is_promo ? "scan-type promo" : "scan-type real"
                        }
                      >
                        {scan.is_test ? "Test" : scan.is_promo ? "Promo" : "Real"}
                      </span>
                    </td>
                    <td>
                      {scan.contact_player_id ? (
                        <a
                          className="button secondary compact-button"
                          href={buildPlayerContactHref(scan.contact_player_id)}
                        >
                          Edit
                        </a>
                      ) : (
                        <span className="muted-cell">Unknown</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7}>No scan log entries yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {report.log_page_count > 1 ? (
          <nav className="log-pagination" aria-label="Scan log pages">
            <PaginationLink
              disabled={report.log_page <= 1}
              href={buildLogPageHref(report.filters, report.log_page - 1)}
            >
              Previous 1,000
            </PaginationLink>
            <span className="log-pagination-status">
              Page {formatCount(report.log_page)} of {formatCount(report.log_page_count)}
            </span>
            <PaginationLink
              disabled={report.log_page >= report.log_page_count}
              href={buildLogPageHref(report.filters, report.log_page + 1)}
            >
              Next 1,000
            </PaginationLink>
          </nav>
        ) : null}
      </section>

      <section className="card report-promo-card">
        <div className="split report-section-head">
          <div>
            <p className="eyebrow">Promotion</p>
            <h2>Promotional markers</h2>
          </div>
          <span>{formatCount(report.promotion_counts.reduce((total, promo) => total + promo.scan_count, 0))} scans</span>
        </div>
        <div className="report-table-wrap">
          <table className="report-table">
            <thead>
              <tr>
                <th>Marker</th>
                <th>Location</th>
                <th>Scans</th>
                <th>Unique players</th>
              </tr>
            </thead>
            <tbody>
              {report.promotion_counts.map((promo) => (
                <tr key={promo.promo_id}>
                  <td>
                    <strong>{promo.promo_code}</strong>
                  </td>
                  <td>{promo.label}</td>
                  <td>{formatCount(promo.scan_count)}</td>
                  <td>{formatCount(promo.unique_players)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function buildPlayerContactHref(playerId: string) {
  return `/quest/admin/players/${encodeURIComponent(playerId)}`;
}

function PaginationLink({
  children,
  disabled,
  href
}: {
  children: ReactNode;
  disabled: boolean;
  href: string;
}) {
  if (disabled) {
    return (
      <span aria-disabled="true" className="button secondary compact-button pagination-link disabled">
        {children}
      </span>
    );
  }

  return (
    <a className="button secondary compact-button pagination-link" href={href}>
      {children}
    </a>
  );
}

function ReportStat({
  label,
  value,
  detail,
  compact = false
}: {
  label: string;
  value: ReactNode;
  detail: string;
  compact?: boolean;
}) {
  return (
    <article className={compact ? "report-stat-card compact-stat" : "report-stat-card"}>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function formatEasternDateTime(isoDate: string) {
  return easternDateTimeFormatter.format(new Date(isoDate));
}

function formatLogSummary(report: ScanReport) {
  if (!report.log_total) {
    return "No scans yet";
  }

  if (report.log_page_count <= 1 || report.log_page === 1) {
    return `Latest ${formatCount(report.log_page_size)} scans`;
  }

  return `Scans ${formatCount(report.log_start)}-${formatCount(report.log_end)} of ${formatCount(
    report.log_total
  )}`;
}

function buildLogPageHref(filters: ScanReportFilters, page: number) {
  const params = new URLSearchParams();

  params.set("start_date", filters.start_date);
  params.set("end_date", filters.end_date);
  params.set("unit", filters.unit);
  params.set("include_tests", filters.include_tests ? "1" : "0");

  for (const zone of filters.zones) {
    params.append("zone", zone);
  }

  for (const playerId of filters.player_ids) {
    params.append("player_id", playerId);
  }

  for (const playerEmail of filters.player_emails) {
    params.append("player_email", playerEmail);
  }

  if (page > 1) {
    params.set("log_page", String(page));
  }

  const query = params.toString();
  return query ? `/quest/admin?${query}` : "/quest/admin";
}

function timelineUnitLabel(unit: ScanTimelineUnit) {
  if (unit === "day") {
    return "Daily";
  }

  if (unit === "month") {
    return "Monthly";
  }

  return "Weekly";
}

function niceChartMax(value: number) {
  if (value <= 10) {
    return 10;
  }

  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const rounded =
    normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;

  return rounded * magnitude;
}

function shortPhoneId(phoneId: string) {
  return phoneId.length > 12 ? `${phoneId.slice(0, 8)}...` : phoneId;
}

function formatCount(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}
