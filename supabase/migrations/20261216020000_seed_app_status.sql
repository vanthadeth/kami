-- App status chips on the app launcher (Published, Preview, Beta, Future), with Khmer drafts (group "launcher").

insert into public.phrases (key, group_key, english, note) values
  ('launcher.statusGuide', 'launcher', 'App status', 'Launcher: heading of the status guide'),
  ('launcher.st_published', 'launcher', 'Published', 'Launcher: app status chip'),
  ('launcher.st_preview', 'launcher', 'Preview', 'Launcher: app status chip'),
  ('launcher.st_beta', 'launcher', 'Beta', 'Launcher: app status chip'),
  ('launcher.st_future', 'launcher', 'Future', 'Launcher: app status chip'),
  ('launcher.stHelp_published', 'launcher', 'Ready to use.', 'Launcher: status guide'),
  ('launcher.stHelp_preview', 'launcher', 'Early look. Sample data, it may reset.', 'Launcher: status guide'),
  ('launcher.stHelp_beta', 'launcher', 'Works, but still being tested. Tell us what to fix.', 'Launcher: status guide'),
  ('launcher.stHelp_future', 'launcher', 'Coming later. Not open yet.', 'Launcher: status guide')
on conflict (key) do nothing;

insert into public.translations (phrase_key, lang_code, text, source) values
  ('launcher.statusGuide', 'km', 'ស្ថានភាពកម្មវិធី', 'admin'),
  ('launcher.st_published', 'km', 'ផ្សាយរួច', 'admin'),
  ('launcher.st_preview', 'km', 'មើលជាមុន', 'admin'),
  ('launcher.st_beta', 'km', 'បេតា', 'admin'),
  ('launcher.st_future', 'km', 'នៅពេលក្រោយ', 'admin'),
  ('launcher.stHelp_published', 'km', 'ត្រៀមរួចសម្រាប់ប្រើ។', 'admin'),
  ('launcher.stHelp_preview', 'km', 'ការមើលដំបូង។ ទិន្នន័យគំរូ អាចត្រូវបានលុប។', 'admin'),
  ('launcher.stHelp_beta', 'km', 'ដំណើរការ ប៉ុន្តែកំពុងសាកល្បង។ សូមប្រាប់យើងអ្វីដែលត្រូវកែ។', 'admin'),
  ('launcher.stHelp_future', 'km', 'នឹងមកដល់ពេលក្រោយ។ មិនទាន់បើកទេ។', 'admin')
on conflict (phrase_key, lang_code) do nothing;
