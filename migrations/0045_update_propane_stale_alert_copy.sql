-- Align existing open propane freshness alerts with the 24-hour threshold.
update home_alerts
set
  description = 'Mopeka''s latest source reading is more than 24 hours old.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where alert_type = 'propane.stale'
  and status in ('open', 'acknowledged');
