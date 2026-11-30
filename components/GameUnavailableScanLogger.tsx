"use client";

import { useEffect } from "react";
import { getOrCreateDeviceId, getOrCreatePlayerId } from "@/lib/localPlayer";
import { TESTER_SCAN_SOURCE } from "@/lib/testerMode";

export function GameUnavailableScanLogger({ markerId }: { markerId: string }) {
  useEffect(() => {
    const playerId = getOrCreatePlayerId();
    const deviceId = getOrCreateDeviceId();
    const isTestScan =
      new URLSearchParams(window.location.search).get("scan_source") === TESTER_SCAN_SOURCE;

    fetch("/api/scan", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        player_id: playerId || undefined,
        device_id: deviceId || undefined,
        marker_id: markerId,
        is_test: isTestScan
      }),
      keepalive: true
    }).catch(() => {
      // The off-game page should still render even if reporting is briefly unavailable.
    });
  }, [markerId]);

  return null;
}
