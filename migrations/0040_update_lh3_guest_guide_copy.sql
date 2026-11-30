-- Apply the Aug. 30 guest-guide copy updates for 25 Sunny Cove and refresh
-- the current public snapshot while preserving its Wi-Fi envelope and media.

update home_guide_sections
set
  body = case id
    when 'lh3_wifi' then ''
    when 'lh3_waste' then
      'There are two trash bins in the kitchen island: one for trash and one for bottles and cans. An overflow trash bin is outside on the lean-to at the back of the house.'
    when 'lh3_lake_safety' then
      'The cottage includes a private beach, dock, kayaks, and rowboat, as well as life vests. Use the lake safely, and follow applicable boating and swimming rules.'
    when 'lh3_checkout_towels' then
      'Leave the bedding in place. Gather used towels and put them in the laundry basket in the bedroom.'
    else body
  end,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where home_id = 'home_lh3'
  and id in ('lh3_wifi', 'lh3_waste', 'lh3_lake_safety', 'lh3_checkout_towels');

insert into home_guide_sections (
  id, home_id, section_type, title, body, display_order, secret_ref, created_at, updated_at
) values (
  'lh3_fire_pit',
  'home_lh3',
  'fire_pit',
  'Can I use the fire pit?',
  'Feel free to use the fire pit. Split wood is available near the parking area.',
  100,
  null,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
)
on conflict(id) do update set
  section_type = excluded.section_type,
  title = excluded.title,
  body = excluded.body,
  display_order = excluded.display_order,
  secret_ref = excluded.secret_ref,
  updated_at = excluded.updated_at;

insert into home_guide_sections (
  id, home_id, section_type, title, body, display_order, secret_ref, created_at, updated_at
) values (
  'lh3_septic_alarm',
  'home_lh3',
  'help',
  'What if the septic alarm goes off?',
  'If the septic alarm goes off, you will hear a buzzing sound from the utility room. Turn off the Alarm breaker and notify the host before you depart. Don''t be concerned—the alarm goes off at 80% capacity, leaving another week or two of capacity.',
  105,
  null,
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
  strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
)
on conflict(id) do update set
  section_type = excluded.section_type,
  title = excluded.title,
  body = excluded.body,
  display_order = excluded.display_order,
  secret_ref = excluded.secret_ref,
  updated_at = excluded.updated_at;
