-- Me app: "Install app" row in the Menu, with Khmer drafts (group "me"). Safe to run again.

insert into public.phrases (key, group_key, english, note) values
  ('me.instT', 'me', 'Install app', 'Me menu: row that installs KAMI on the phone'),
  ('me.instS', 'me', 'Add KAMI to your home screen', 'Me menu: install row, second line'),
  ('me.instIos', 'me', 'Tap the Share button, then choose Add to Home Screen.', 'Me menu: iPhone hint. Keep the names of the buttons clear.')
on conflict (key) do nothing;

insert into public.translations (phrase_key, lang_code, text, source) values
  ('me.instT', 'km', 'ដំឡើងកម្មវិធី', 'admin'),
  ('me.instS', 'km', 'បន្ថែម KAMI ទៅអេក្រង់ដើមរបស់អ្នក', 'admin'),
  ('me.instIos', 'km', 'ចុចប៊ូតុងចែករំលែក (Share) រួចជ្រើសរើស «បន្ថែមទៅអេក្រង់ដើម» (Add to Home Screen)។', 'admin')
on conflict (phrase_key, lang_code) do nothing;
