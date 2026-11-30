-- Correct the septic-alarm silencing instructions for 63 Pine Eden.
update home_guide_sections
set
  body = 'If the septic alarm goes off, you will hear a buzzing sound from the utility room. Turn the alarm sound off at the septic alarm box and notify the host before you depart. Don''t be concerned—the alarm goes off at 80% capacity, leaving another week or two of capacity.',
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
where id = 'lh2_septic_alarm'
  and home_id = 'home_lh2';
