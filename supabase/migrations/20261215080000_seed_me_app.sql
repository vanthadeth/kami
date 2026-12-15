-- Me app, chunk 2: text for the Me page (group "me") and the Me app tile (apps.me_name, apps.me_desc), with Khmer drafts.
-- Run this once in the Supabase SQL editor. Safe to run again.

insert into public.phrase_groups (key, kind, label, sort_order) values
  ('me', 'page', 'Me (employee app)', 37)
on conflict (key) do nothing;

insert into public.phrases (key, group_key, english, note) values
  ('apps.me_name', 'apps', 'Me', 'Name of the app tile'),
  ('apps.me_desc', 'apps', 'Check in, leave, KPIs and letters', 'One line under the app name'),
  ('me.title', 'me', 'Me', 'Me app'),
  ('me.menu', 'me', 'Me sections', 'Me app'),
  ('me.home', 'me', 'Home', 'Me app'),
  ('me.attendance', 'me', 'Attendance', 'Me app'),
  ('me.attendanceShort', 'me', 'Time', 'Me app'),
  ('me.leave', 'me', 'Leave', 'Me app'),
  ('me.jd', 'me', 'My JD', 'Me app'),
  ('me.jdLong', 'me', 'My job description', 'Me app'),
  ('me.kpis', 'me', 'My KPIs', 'Me app'),
  ('me.kpisShort', 'me', 'KPIs', 'Me app'),
  ('me.letters', 'me', 'Letters', 'Me app'),
  ('me.payslips', 'me', 'Payslips', 'Me app'),
  ('me.payslipsShort', 'me', 'Pay', 'Me app'),
  ('me.hello', 'me', 'Hello, {name}', 'Me app'),
  ('me.noPosition', 'me', 'No position yet', 'Me app'),
  ('me.today', 'me', 'Today', 'Me app'),
  ('me.checkSoon', 'me', 'Check in and check out will be here soon.', 'Me app'),
  ('me.attendanceDesc', 'me', 'Check in and out, and see your attendance history.', 'Me app'),
  ('me.leaveDesc', 'me', 'Request leave, see your balance and your past requests.', 'Me app'),
  ('me.jdDesc', 'me', 'Read the duties and requirements of your position.', 'Me app'),
  ('me.kpisDesc', 'me', 'See your KPI targets, results and history.', 'Me app'),
  ('me.lettersDesc', 'me', 'Warning letters, appreciation letters and rewards from the business.', 'Me app'),
  ('me.payslipsDesc', 'me', 'See your payslips by month.', 'Me app'),
  ('me.notBuilt', 'me', 'This part is not built yet.', 'Me app')
on conflict (key) do nothing;

insert into public.translations (phrase_key, lang_code, text, source) values
  ('apps.me_name', 'km', 'ខ្ញុំ', 'admin'),
  ('apps.me_desc', 'km', 'ចុះវត្តមាន ច្បាប់ KPI និងលិខិត', 'admin'),
  ('me.title', 'km', 'ខ្ញុំ', 'admin'),
  ('me.menu', 'km', 'ផ្នែករបស់ខ្ញុំ', 'admin'),
  ('me.home', 'km', 'ទំព័រដើម', 'admin'),
  ('me.attendance', 'km', 'វត្តមាន', 'admin'),
  ('me.attendanceShort', 'km', 'វត្តមាន', 'admin'),
  ('me.leave', 'km', 'ច្បាប់ឈប់សម្រាក', 'admin'),
  ('me.jd', 'km', 'ការងារខ្ញុំ', 'admin'),
  ('me.jdLong', 'km', 'ការពិពណ៌នាការងាររបស់ខ្ញុំ', 'admin'),
  ('me.kpis', 'km', 'KPI របស់ខ្ញុំ', 'admin'),
  ('me.kpisShort', 'km', 'KPI', 'admin'),
  ('me.letters', 'km', 'លិខិត', 'admin'),
  ('me.payslips', 'km', 'ប័ណ្ណបើកប្រាក់ខែ', 'admin'),
  ('me.payslipsShort', 'km', 'ប្រាក់ខែ', 'admin'),
  ('me.hello', 'km', 'សួស្តី {name}', 'admin'),
  ('me.noPosition', 'km', 'មិនទាន់មានតួនាទី', 'admin'),
  ('me.today', 'km', 'ថ្ងៃនេះ', 'admin'),
  ('me.checkSoon', 'km', 'ការចុះវត្តមានចូល និងចេញនឹងមកដល់ឆាប់ៗនេះ។', 'admin'),
  ('me.attendanceDesc', 'km', 'ចុះវត្តមានចូល និងចេញ ហើយមើលប្រវត្តិវត្តមានរបស់អ្នក។', 'admin'),
  ('me.leaveDesc', 'km', 'ស្នើសុំច្បាប់ មើលសមតុល្យ និងសំណើពីមុន។', 'admin'),
  ('me.jdDesc', 'km', 'អានភារកិច្ច និងលក្ខខណ្ឌនៃតួនាទីរបស់អ្នក។', 'admin'),
  ('me.kpisDesc', 'km', 'មើលគោលដៅ លទ្ធផល និងប្រវត្តិ KPI របស់អ្នក។', 'admin'),
  ('me.lettersDesc', 'km', 'លិខិតព្រមាន លិខិតកោតសរសើរ និងរង្វាន់ពីអាជីវកម្ម។', 'admin'),
  ('me.payslipsDesc', 'km', 'មើលប័ណ្ណបើកប្រាក់ខែតាមខែ។', 'admin'),
  ('me.notBuilt', 'km', 'ផ្នែកនេះមិនទាន់បានបង្កើតទេ។', 'admin')
on conflict (phrase_key, lang_code) do nothing;
