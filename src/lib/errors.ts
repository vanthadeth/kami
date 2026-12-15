// Messages from the database and server actions are in English. The app matches each one to an id
// below and shows that line's text in the person's language (group "errors" in the database).
// A message that matches nothing shows the "fallback" line. English shows the server's own message.
const PATTERNS: [RegExp, keyof ErrorStrings][] = [
  [/already exists/i, "exists"],
  [/Enter a (shorter )?name|Enter your name|Enter a role name|Enter a position/i, "needName"],
  [/Enter a name, relationship|Enter both a name/i, "needContact"],
  [/real phone number/i, "badPhone"],
  [/real date of birth/i, "badDob"],
  [/10 letters or numbers/i, "badKamiId"],
  [/No one has that KAMI ID/i, "noKamiId"],
  [/already in this business/i, "alreadyMember"],
  [/Only the owner|owner only|owner role is fixed|one owner|owner can't be changed/i, "ownerOnly"],
  [/Move the people|Move or delete|Cancel the pending/i, "moveFirst"],
  [/Built-in roles/i, "builtinRole"],
  [/can't go further than View|Choose a level|None or All/i, "levelRange"],
  [/belongs to the .* department|positions in this department/i, "deptPosition"],
  [/expired or was already used|no longer available|No pending|Only a pending|No such invitation/i, "inviteGone"],
  [/does not exist|No such/i, "notFound"],
  [/already have this status/i, "alreadyStatus"],
  [/too long|Enter a shorter/i, "tooLong"],
  [/Choose a (business type|time zone|currency)/i, "choose"],
  [/Enter your business name|needs a name/i, "needBusinessName"],
  [/not signed in|sign in/i, "signIn"],
];

export const ERRORS_EN = {
  exists: "That name is already taken.", needName: "Enter a name.", needContact: "Enter a name, relationship and phone number for each contact.",
  badPhone: "Enter a real phone number.", badDob: "Choose a real date of birth.", badKamiId: "A KAMI ID has 10 letters or numbers.", noKamiId: "No one has that KAMI ID.",
  alreadyMember: "They are already in this business.", ownerOnly: "Only the business owner can do this.", moveFirst: "Move the people first, or cancel the pending invitations.",
  builtinRole: "Built-in roles can't be edited or deleted.", levelRange: "That access level isn't allowed. Check it and try again.", deptPosition: "This position doesn't belong to the chosen department.",
  inviteGone: "This invitation has expired or can't be used any more.", notFound: "We couldn't find that. Reload the page.", alreadyStatus: "They already have this status.",
  tooLong: "That name is too long. Use a shorter one.", choose: "Choose one of the options.", needBusinessName: "Enter your business name.", signIn: "Please sign in again.",
  fallback: "Something went wrong. Try again.",
};
export type ErrorStrings = typeof ERRORS_EN;

export function localizeError(message: string, lang: string, table: ErrorStrings): string {
  if (lang === "en") return message;
  const id = PATTERNS.find(([re]) => re.test(message))?.[1] ?? "fallback";
  return table[id];
}
