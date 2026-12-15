// Text for the Help translate page. {a}, {b} are filled in by the page. English is the master text; other languages come from the database (group "translate").
export const TRANSLATE_EN = {
  opening: "Opening, please wait.", working: "Working, please wait.", back: "Back to apps", title: "Help translate",
  intro: "Does a word sound wrong? Suggest a better one. Other people vote, and KAMI staff publish the best.",
  langLabel: "Translating into", pageLabel: "Page",
  tSuggest: "Suggest", tVote: "Vote", tMine: "My suggestions",
  english: "English", now: "Now", change: "Suggest a change", yours: "Your translation",
  send: "Send suggestion", cancel: "Cancel", thanks: "Thank you. Others can now vote on it.", sent: "You suggested this",
  voteIntro: "Which one sounds better? Tap to vote.", suggested: "Suggested", better: "Better", notBetter: "Not better",
  votes: "{a} better · {b} not better", voteSaved: "Your vote is saved.",
  stWait: "Waiting", stOk: "Published", stNo: "Not used",
  emptyMine: "You have not suggested anything yet.", emptyVote: "Nothing to vote on right now.", noLanguages: "No other languages are open yet.",
  stat: "{a} suggested · {b} published", failed: "Something went wrong. Try again.",
};

export type TranslateStrings = typeof TRANSLATE_EN;

// Words this page shares with other pages, translated once in the Common group.
export const TRANSLATE_SHARED: Record<string, string> = {
  opening: "common.opening", working: "common.working", cancel: "common.cancel", failed: "common.failed",
};
