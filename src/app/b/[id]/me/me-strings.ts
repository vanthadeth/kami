// Text for the Me app (each person's own page). English is the master text; other languages come from the database (group "me").
export const ME_EN = {
  title: "Me", menuLabel: "Me sections", opening: "Opening, please wait.",
  home: "Home", role: "Role", leave: "Leave", menu: "Menu", clockPage: "Clock in or out",
  noPosition: "No position yet", sample: "Sample data. Nothing here is saved yet.",
  perfT: "Your performance", perfOf: "out of 100 this month", perfDelta: "{n} up from November", perfTarget: "Target {n}", seeAll: "See all",
  perfAlt: "KPI score, July to December: {values}",
  leaveT: "Leave balance", leaveBtn: "Request leave", annual: "Annual leave", sick: "Sick leave", leaveOf: "days left of {n}",
  leaveNote: "You have time to rest. Your request for 22 to 24 Dec is waiting for your manager.",
  rewT: "Your rewards", newTag: "New",
  r1: "Employee of the month", r1s: "November · Sales team",
  r2: "Appreciation letter", r2s: "From Chan Vicheka · tap to read",
  r3: "Always on time", r3s: "3 months in a row. Well done!",
  m0: "Jul", m1: "Aug", m2: "Sep", m3: "Oct", m4: "Nov", m5: "Dec",
  cTitle: "Clock in / out", cWeek: "This week", clockIn: "Clock in", clockOut: "Clock out", cDone: "Done for today",
  sOut: "Not clocked in", sIn: "Working from {time}", sDone: "Day complete", shift: "Shift {from} to {to}",
  locNote: "Location is not required for this business.", todayWord: "Today", yesterdayWord: "Yesterday", working: "working", times: "{a} to {b}",
  tagLate: "Late", tagA: "Absent", tagAL: "Annual leave", tagAL12: "Annual leave, half day", tagSL: "Sick leave", tagUL: "Unpaid leave",
  soonT: "This page is coming soon", soonS: "It is not built yet. Home is ready to look at.", backHome: "Back to Home",
};

export type MeStrings = typeof ME_EN;

// Words this page shares with other pages, translated once in the Common group.
export const ME_SHARED: Record<string, string> = { opening: "common.opening" };
