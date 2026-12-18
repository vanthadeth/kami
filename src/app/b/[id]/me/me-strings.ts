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
  jobT: "My job", dept: "Sales department", purpose: "Help customers find the right products, grow our regular customers and keep every sale friendly and accurate.",
  fReports: "Reports to", fJoined: "Joined", fShift: "Work hours", fType: "Type", vJoined: "3 Mar 2024", vType: "Full time",
  kpiT: "Latest KPI score", kpiScore: "November, scored on 5 Dec", dutiesT: "What you do",
  k1: "Monthly sales", k1n: "Almost there, $600 to go", k2: "New customers", k2n: "Target reached. Great job!", k3: "Follow-ups done", k3n: "Above target", k4: "On time", k4n: "Perfect so far",
  d1: "Greet customers and help them choose products.", d2: "Record every sale correctly in the system.", d3: "Follow up with regular customers each week.", d4: "Keep the shelves tidy and tell the team when stock is low.", d5: "Share customer feedback with your manager.",
  kHistT: "KPI history", kHistSub: "Scored on the 5th of every month", kBack: "My job", kChart: "Your score this year", kAlt: "KPI score, January to November: {values}",
  kLast: "Last year (2025)", kLow: "Lowest", kBest: "Best", kAvg: "Average", kMonths: "Month by month", kInProg: "In progress · scored on 5 Jan",
  kExc: "Excellent", kGreat: "Great", kGood: "Good progress", kScored: "scored on 5 {month}", kHist: "KPI history",
  soonT: "This page is coming soon", soonS: "It is not built yet. Home is ready to look at.", backHome: "Back to Home",
};

export type MeStrings = typeof ME_EN;

// Words this page shares with other pages, translated once in the Common group.
export const ME_SHARED: Record<string, string> = { opening: "common.opening" };
