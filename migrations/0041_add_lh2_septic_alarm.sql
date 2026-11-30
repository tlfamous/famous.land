-- Add the septic-alarm FAQ to 63 Pine Eden and refresh its public guide snapshot.

insert into home_guide_sections (
  id, home_id, section_type, title, body, display_order, secret_ref, created_at, updated_at
) values (
  'lh2_septic_alarm',
  'home_lh2',
  'help',
  'What if the septic alarm goes off?',
  'If the septic alarm goes off, you will hear a buzzing sound from the utility room. Turn the alarm sound off at the septic alarm box and notify the host before you depart. Don''t be concerned—the alarm goes off at 80% capacity, leaving another week or two of capacity.',
  107,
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

update home_guide_sections
set
  body = 'Approximate drive times from 63 Pine Eden in normal traffic. Confirm current hours before heading out.' || char(10) || char(10) ||
    '- Emma''s 321 Pub & Kitchen — about 3 min — burgers, fish and chips, and American comfort food' || char(10) ||
    '- Hometown Diner — about 4 min — classic diner breakfast and lunch' || char(10) ||
    '- Phoenix Smokehouse — about 7 min — barbecue and takeout near the Rindge Walmart' || char(10) ||
    '- The Grove at Woodbound Inn — about 9 min — brunch, lunch, and dinner in Rindge' || char(10) ||
    '- Dublin Road Taproom & Eatery — about 14 min — pub fare, comfort food, and rotating draft beers in Jaffrey' || char(10) ||
    '- Koi Asian Cuisine & Lounge — about 15 min — Asian cuisine and takeout',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where id = 'lh2_dining'
  and home_id = 'home_lh2';
