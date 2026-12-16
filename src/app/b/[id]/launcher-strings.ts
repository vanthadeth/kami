// Text for the app launcher and the app placeholder pages. English is the master text; other languages come from the database (group "launcher").
export const LAUNCH_EN = {
  roles: { owner: "Owner", manager: "Manager", staff: "Staff" },
  allBiz: "All businesses", switchBiz: "Switch business", yourBiz: "Your businesses", opening: "Opening, please wait.",
  title: "Choose an app", chooseBiz: "Choose another business", signOut: "Sign out", yourApps: "Your apps", layout: "App layout", cols2: "2 columns", cols3: "3 columns", list: "List", manage: "Manage business", manageSub: "Users, settings and subscription", viewOnly: "View only",
  noApps: "No apps yet", noAppsSub: "Ask the owner to give you access to an app.",
  chips: {
    trial: "Free trial · {n} days left", ending: "Trial ends in {n} days",
    grace: "Grace period · {n} days left", readonly: "Read-only", paid: "Plan active", paused: "Paused",
  },
  bEnding: "Your free trial ends in {n} days.", bGrace: "Your trial has ended. {n} days left before read-only.",
  bRO: "This business is read-only. You can open apps to view and export, but not edit.",
  bPaused: "This business is paused. Contact KAMI support to turn it back on.",
  seePlans: "See plans",
  statusGuide: "App status", pinned: "Pinned", pin: "Pin {name}", unpin: "Unpin {name}",
  st: { published: "Published", preview: "Preview", beta: "Beta", future: "Future" },
  stHelp: { published: "Ready to use.", preview: "Early look. Sample data, it may reset.", beta: "Works, but still being tested. Tell us what to fix.", future: "Coming later. Not open yet." },
  allApps: "All apps", placeholder: "This app is not built yet.", soon: "Coming soon",
};

export type LaunchStrings = typeof LAUNCH_EN;

// Words this page shares with other pages, translated once in the Common group.
export const LAUNCH_SHARED: Record<string, string> = {
  roles_owner: "common.owner", roles_manager: "common.manager", roles_staff: "common.staff", opening: "common.opening",
  signOut: "common.signOut", manage: "common.manageBusiness", chips_readonly: "common.readOnly", chips_paused: "common.paused",
  bPaused: "common.businessPaused", seePlans: "common.seePlans", allApps: "common.allApps", soon: "common.comingSoon",
};

export const PALETTE = {
  light: [["#E3EAF1", "#0F2A44"], ["#DDF3FF", "#0069A8"], ["#DDF7E7", "#15803D"]],
  dark: [["#1E3A55", "#C5D1DD"], ["#0E3A55", "#5CC8FF"], ["#123A2A", "#86EFAC"]],
};
