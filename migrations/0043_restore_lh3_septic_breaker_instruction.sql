-- Keep 25 Sunny Cove's septic-alarm instruction at the breaker.
update home_guide_sections
set
  body = 'If the septic alarm goes off, you will hear a buzzing sound from the utility room. Turn off the Alarm breaker and notify the host before you depart. Don''t be concerned—the alarm goes off at 80% capacity, leaving another week or two of capacity.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where id = 'lh3_septic_alarm'
  and home_id = 'home_lh3';
