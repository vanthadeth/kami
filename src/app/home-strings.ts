// Text for the business selection page and the account menu. English is the master text;
// other languages come from the database (group "home"). {n}, {name}, {biz} and {role} are filled in by the page.
export const HOME_EN = {
  chooseTitle: "Choose a business",
  chooseSub: "You belong to {n} businesses. Pick one to go to.",
  chooseSub_one: "You belong to {n} business. Pick it to go in.",
  create: "Create new business",
  newTag: "New",
  latest: "Latest business", others: "Other businesses",
  openBiz: "Open {name}", openRO: "Open (read-only)", createHint: "Free for 90 days",
  trialLeft: "Free trial · {n} days left", trialLeft_one: "Free trial · {n} day left",
  graceLeft: "Grace period · {n} days left", graceLeft_one: "Grace period · {n} day left",
  readOnly: "Read-only", paused: "Paused", paid: "Active plan",
  roles: { owner: "Owner" },
  emptyTitle: "Welcome to KAMI, {name}",
  emptySub: "You don't have a business yet. Create one to start selling, tracking stock and managing staff.",
  createCardTitle: "Create a business",
  createCardDesc: "Set up in 4 quick steps. Free for 90 days, no card needed.",
  emptyTrial: "Free for 90 days · No card needed",
  account: "Account menu",
  lightMode: "Light mode",
  darkMode: "Dark mode",
  toLight: "Switch to light mode",
  toDark: "Switch to dark mode",
  language: "Language",
  signOut: "Sign out", myProfile: "My profile", preferences: "Preferences", security: "Login & security", helpTranslate: "Help translate",
  there: "there",
  opening: "Opening, please wait.", working: "Working, please wait.",
  kamiId: "Your KAMI ID", copy: "Copy", copied: "Copied",
  inviteTitle: "Invitations for you", inviteSub: "A business asked you to join.",
  inviteText: "{biz} invited you to join as {role}.",
  accept: "Accept and join", decline: "Decline", failed: "Something went wrong. Try again.",
  roleNames: { owner: "Owner", manager: "Manager", staff: "Staff" },
};

export type HomeStrings = typeof HOME_EN;

// Words this page shares with other pages, translated once in the Common group.
export const HOME_SHARED: Record<string, string> = {
  failed: "common.failed", language: "common.language", myProfile: "common.myProfile", opening: "common.opening",
  roles_owner: "common.owner", roleNames_owner: "common.owner", roleNames_manager: "common.manager", roleNames_staff: "common.staff",
  security: "common.security", signOut: "common.signOut", toDark: "common.toDark", toLight: "common.toLight", working: "common.working",
};

// Soft logo colours for business cards, picked from the business name so a business keeps its colour.
const LOGO_COLORS = ["#C5D1DD", "#BAE6FD", "#BBF7D0", "#FDE68A", "#FBCFE8", "#DDD6FE"];
export function logoColor(name: string) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return LOGO_COLORS[h % LOGO_COLORS.length];
}
export function initials(name: string) {
  return name.trim().split(/\s+/).map((w) => Array.from(w)[0] ?? "").join("").slice(0, 2).toUpperCase();
}
