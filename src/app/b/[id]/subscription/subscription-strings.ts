// Text for the subscription page. English is the master text; other languages come from the database (group "subscription").
export const SUB_EN = {
  opening: "Opening, please wait.",
  profile: "Business profile", back: "Manage business", title: "Subscription", owner: "Owner",
  chips: { trial: "Free trial", ending: "Trial ending", grace: "Grace period", readonly: "Read-only", paid: "Active", paused: "Paused" },
  current: "Current plan", freePlan: "Free trial", paidPlan: "Paid plan",
  subTrial: "days left in your free trial", subGrace: "days left before read-only",
  subRO: "Editing is paused. You can still view and export.", subPaid: "Full access to every app.", subPaused: "This business is paused.",
  dayOf: "Day {d} of {n}", graceOf: "Grace day {d} of {n}",
  left: "{n} days left", left_one: "{n} day left",
  started: "Started", trialEnds: "Trial ends", roFrom: "Read-only from", since: "Read-only since",
  seePlans: "See plans", editAgain: "Choose a plan to edit again", changePlan: "Change plan",
  bEnding: "Your trial ends in {n} days. Choose a plan to keep full access.", bEnding_one: "Your trial ends in {n} day. Choose a plan to keep full access.",
  bGrace: "Your trial has ended. You have {n} days before this business turns read-only.", bGrace_one: "Your trial has ended. You have {n} day before this business turns read-only.",
  bRO: "This business is read-only. You can view and export, but not edit. Choose a plan to edit again.",
  bPaused: "This business is paused. Contact KAMI support to turn it back on.",
  nextTitle: "What happens next", youAreHere: "You are here",
  steps: [
    { title: "Free trial", range: "Day 1 to {end}", desc: "Full access to every app." },
    { title: "Grace period", range: "Day {start} to {end}", desc: "Still full access. Time to choose a plan." },
    { title: "Read-only", range: "From day {start}", desc: "View and export only, until you choose a plan." },
  ],
  safe: "Your data is never deleted. Choose a plan any time to edit again.",
  plansTitle: "Choose a plan", plansSub: "Pick the plan that fits your team.", billing: "Billing cycle",
  monthly: "Monthly", yearly: "Yearly", perMonth: "/ month", perYear: "/ year",
  price: "Price coming soon", soon: "Coming soon", recommended: "Recommended",
  choose: "Choose {n}", ownerBtn: "Owner only", ownerOnly: "Only the business owner can change the plan.",
  priceNote: "Prices are not set yet.",
  notOpen: "Paid plans are not open yet. We will tell you before your trial ends.",
  plans: {
    starter: { name: "Starter", desc: "For a small shop getting started.", feats: ["Core apps", "Standard support"] },
    growth: { name: "Growth", desc: "For a growing team with several roles.", feats: ["All apps", "Teams and roles", "Priority support"] },
    pro: { name: "Pro", desc: "For larger businesses with many branches.", feats: ["Unlimited users", "All apps", "Teams and roles", "Priority support"] },
  },
};

export type SubStrings = typeof SUB_EN;

// Words this page shares with other pages, translated once in the Common group.
export const SUB_SHARED: Record<string, string> = {
  opening: "common.opening", back: "common.manageBusiness", title: "common.subscription", owner: "common.owner",
  chips_readonly: "common.readOnly", chips_paused: "common.paused", chips_paid: "common.active",
  seePlans: "common.seePlans", bPaused: "common.businessPaused", soon: "common.comingSoon",
  steps_2_title: "common.readOnly", plans_growth_feats_0: "common.allApps", plans_pro_feats_1: "common.allApps",
};
