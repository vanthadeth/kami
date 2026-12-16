-- Business selection page redesign: new text, with Khmer drafts (group "home").

insert into public.phrases (key, group_key, english, note) values
  ('home.latest', 'home', 'Latest business', 'Business selection: label on the big card'),
  ('home.others', 'home', 'Other businesses', 'Business selection: heading above the other businesses'),
  ('home.openBiz', 'home', 'Open {name}', 'Business selection: button on the big card'),
  ('home.openRO', 'home', 'Open (read-only)', 'Business selection: button when the business is read-only'),
  ('home.createHint', 'home', 'Free for 90 days', 'Business selection: small text on the create card'),
  ('home.trialLeft', 'home', 'Free trial · {n} days left', 'Business selection: status of a business on trial'),
  ('home.trialLeft_one', 'home', 'Free trial · {n} day left', 'Business selection: status, one day left'),
  ('home.graceLeft', 'home', 'Grace period · {n} days left', 'Business selection: status in the grace period'),
  ('home.graceLeft_one', 'home', 'Grace period · {n} day left', 'Business selection: status, one day left'),
  ('home.readOnly', 'home', 'Read-only', 'Business selection: status'),
  ('home.paused', 'home', 'Paused', 'Business selection: status'),
  ('home.paid', 'home', 'Active plan', 'Business selection: status')
on conflict (key) do nothing;

insert into public.translations (phrase_key, lang_code, text, source) values
  ('home.latest', 'km', 'អាជីវកម្មចុងក្រោយ', 'admin'),
  ('home.others', 'km', 'អាជីវកម្មផ្សេងទៀត', 'admin'),
  ('home.openBiz', 'km', 'បើក {name}', 'admin'),
  ('home.openRO', 'km', 'បើក (អានតែប៉ុណ្ណោះ)', 'admin'),
  ('home.createHint', 'km', 'ឥតគិតថ្លៃ ៩០ ថ្ងៃ', 'admin'),
  ('home.trialLeft', 'km', 'សាកល្បងឥតគិតថ្លៃ · នៅសល់ {n} ថ្ងៃ', 'admin'),
  ('home.trialLeft_one', 'km', 'សាកល្បងឥតគិតថ្លៃ · នៅសល់ {n} ថ្ងៃ', 'admin'),
  ('home.graceLeft', 'km', 'រយៈពេលអនុគ្រោះ · នៅសល់ {n} ថ្ងៃ', 'admin'),
  ('home.graceLeft_one', 'km', 'រយៈពេលអនុគ្រោះ · នៅសល់ {n} ថ្ងៃ', 'admin'),
  ('home.readOnly', 'km', 'អានតែប៉ុណ្ណោះ', 'admin'),
  ('home.paused', 'km', 'ផ្អាក', 'admin'),
  ('home.paid', 'km', 'គម្រោងកំពុងដំណើរការ', 'admin')
on conflict (phrase_key, lang_code) do nothing;
