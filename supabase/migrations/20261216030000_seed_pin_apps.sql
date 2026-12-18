-- Pin favorite apps on the app launcher, with Khmer drafts (group "launcher").

insert into public.phrases (key, group_key, english, note) values
  ('launcher.pinned', 'launcher', 'Pinned', 'Launcher: heading of the row of pinned apps'),
  ('launcher.pin', 'launcher', 'Pin {name}', 'Launcher: star button label. Keep {name} as is.'),
  ('launcher.unpin', 'launcher', 'Unpin {name}', 'Launcher: star button label. Keep {name} as is.')
on conflict (key) do nothing;

insert into public.translations (phrase_key, lang_code, text, source) values
  ('launcher.pinned', 'km', 'បានខ្ទាស់', 'admin'),
  ('launcher.pin', 'km', 'ខ្ទាស់ {name}', 'admin'),
  ('launcher.unpin', 'km', 'ដកការខ្ទាស់ {name}', 'admin')
on conflict (phrase_key, lang_code) do nothing;
