// Text for the Login & security page. English is the master text; other languages come from the database (group "security").
export const SECURITY_EN = {
  opening: "Opening, please wait.", back: "Back", title: "Login & security", sub: "How you sign in to KAMI.",
  methods: "Sign-in methods", methodsSub: "Link the accounts you use to sign in.",
  google: "Google", facebook: "Facebook", telegram: "Telegram", phone: "Phone number",
  connected: "Connected", soon: "Soon", only: "Your only sign-in method",
  password: "Password", setTitle: "Set a password", changeTitle: "Change password",
  passwordSub: "Use at least 8 characters.", hasPw: "You have a password.", noPw: "You don't have a password yet.",
  newPw: "New password", confirmPw: "Confirm new password", show: "Show", hide: "Hide",
  setBtn: "Set password", changeBtn: "Change password", working: "Saving, please wait.", saved: "Password saved.",
  short: "Use at least 8 characters.", mismatch: "The two passwords don't match.",
  same: "Choose a password you haven't used before.", weak: "That password is too easy to guess. Try a longer one.",
  relogin: "For your safety, sign out and sign in again, then try once more.", failed: "Something went wrong. Try again.",
};

export type SecurityStrings = typeof SECURITY_EN;

// Words this page shares with other pages, translated once in the Common group.
export const SECURITY_SHARED: Record<string, string> = {
  opening: "common.opening", back: "common.back", title: "common.security",
  phone: "common.phone", soon: "common.soon", working: "common.saving",
};
