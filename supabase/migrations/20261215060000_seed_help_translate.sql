-- Translations, chunk 13: text for the Help translate page, with Khmer drafts.
-- Group "translate" holds the page text; home.helpTranslate is the account-menu link.

insert into public.phrase_groups (key, kind, label, sort_order) values
  ('translate', 'page', 'Help translate', 36)
on conflict (key) do nothing;

insert into public.phrases (key, group_key, english, note) values
  ('translate.title', 'translate', 'Help translate', 'Help translate page'),
  ('translate.back', 'translate', 'Back to apps', 'Help translate page'),
  ('translate.intro', 'translate', 'Does a word sound wrong? Suggest a better one. Other people vote, and KAMI staff publish the best.', 'Help translate page'),
  ('translate.langLabel', 'translate', 'Translating into', 'Help translate page'),
  ('translate.pageLabel', 'translate', 'Page', 'Help translate page'),
  ('translate.tSuggest', 'translate', 'Suggest', 'Help translate page'),
  ('translate.tVote', 'translate', 'Vote', 'Help translate page'),
  ('translate.tMine', 'translate', 'My suggestions', 'Help translate page'),
  ('translate.english', 'translate', 'English', 'Help translate page'),
  ('translate.now', 'translate', 'Now', 'Help translate page'),
  ('translate.change', 'translate', 'Suggest a change', 'Help translate page'),
  ('translate.yours', 'translate', 'Your translation', 'Help translate page'),
  ('translate.send', 'translate', 'Send suggestion', 'Help translate page'),
  ('translate.thanks', 'translate', 'Thank you. Others can now vote on it.', 'Help translate page'),
  ('translate.sent', 'translate', 'You suggested this', 'Help translate page'),
  ('translate.voteIntro', 'translate', 'Which one sounds better? Tap to vote.', 'Help translate page'),
  ('translate.suggested', 'translate', 'Suggested', 'Help translate page'),
  ('translate.better', 'translate', 'Better', 'Help translate page'),
  ('translate.notBetter', 'translate', 'Not better', 'Help translate page'),
  ('translate.votes', 'translate', '{a} better · {b} not better', 'Help translate page'),
  ('translate.voteSaved', 'translate', 'Your vote is saved.', 'Help translate page'),
  ('translate.stWait', 'translate', 'Waiting', 'Help translate page'),
  ('translate.stOk', 'translate', 'Published', 'Help translate page'),
  ('translate.stNo', 'translate', 'Not used', 'Help translate page'),
  ('translate.emptyMine', 'translate', 'You have not suggested anything yet.', 'Help translate page'),
  ('translate.stat', 'translate', '{a} suggested · {b} published', 'Help translate page'),
  ('translate.emptyVote', 'translate', 'Nothing to vote on right now.', 'Help translate page'),
  ('translate.noLanguages', 'translate', 'No other languages are open yet.', 'Help translate page'),
  ('home.helpTranslate', 'home', 'Help translate', 'Account menu link to the Help translate page')
on conflict (key) do nothing;

insert into public.translations (phrase_key, lang_code, text, source) values
  ('translate.title', 'km', 'ជួយបកប្រែ', 'admin'),
  ('translate.back', 'km', 'ត្រឡប់ទៅកម្មវិធី', 'admin'),
  ('translate.intro', 'km', 'ឃើញពាក្យដែលស្តាប់ទៅមិនត្រឹមត្រូវ? ស្នើពាក្យល្អជាង។ អ្នកផ្សេងបោះឆ្នោត ហើយបុគ្គលិក KAMI ផ្សាយពាក្យដែលល្អបំផុត។', 'admin'),
  ('translate.langLabel', 'km', 'បកប្រែទៅជា', 'admin'),
  ('translate.pageLabel', 'km', 'ទំព័រ', 'admin'),
  ('translate.tSuggest', 'km', 'ស្នើ', 'admin'),
  ('translate.tVote', 'km', 'បោះឆ្នោត', 'admin'),
  ('translate.tMine', 'km', 'សំណូមពររបស់ខ្ញុំ', 'admin'),
  ('translate.english', 'km', 'អង់គ្លេស', 'admin'),
  ('translate.now', 'km', 'បច្ចុប្បន្ន', 'admin'),
  ('translate.change', 'km', 'ស្នើការកែ', 'admin'),
  ('translate.yours', 'km', 'ការបកប្រែរបស់អ្នក', 'admin'),
  ('translate.send', 'km', 'ផ្ញើសំណូមពរ', 'admin'),
  ('translate.thanks', 'km', 'អរគុណ។ អ្នកផ្សេងអាចបោះឆ្នោតលើវាបានហើយ។', 'admin'),
  ('translate.sent', 'km', 'អ្នកបានស្នើរួចហើយ', 'admin'),
  ('translate.voteIntro', 'km', 'មួយណាស្តាប់ទៅល្អជាង? ចុចដើម្បីបោះឆ្នោត។', 'admin'),
  ('translate.suggested', 'km', 'ស្នើ', 'admin'),
  ('translate.better', 'km', 'ល្អជាង', 'admin'),
  ('translate.notBetter', 'km', 'មិនល្អជាង', 'admin'),
  ('translate.votes', 'km', 'ល្អជាង {a} · មិនល្អជាង {b}', 'admin'),
  ('translate.voteSaved', 'km', 'បានរក្សាទុកការបោះឆ្នោតរបស់អ្នក។', 'admin'),
  ('translate.stWait', 'km', 'កំពុងរង់ចាំ', 'admin'),
  ('translate.stOk', 'km', 'បានផ្សាយ', 'admin'),
  ('translate.stNo', 'km', 'មិនប្រើ', 'admin'),
  ('translate.emptyMine', 'km', 'អ្នកមិនទាន់បានស្នើអ្វីទេ។', 'admin'),
  ('translate.stat', 'km', 'បានស្នើ {a} · បានផ្សាយ {b}', 'admin'),
  ('translate.emptyVote', 'km', 'មិនមានអ្វីត្រូវបោះឆ្នោតទេឥឡូវនេះ។', 'admin'),
  ('translate.noLanguages', 'km', 'មិនទាន់មានភាសាផ្សេងទៀតបើកនៅឡើយទេ។', 'admin'),
  ('home.helpTranslate', 'km', 'ជួយបកប្រែ', 'admin')
on conflict (phrase_key, lang_code) do nothing;
