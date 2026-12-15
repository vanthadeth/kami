// Text for the Me app (each person's own page). English is the master text; other languages come from the database (group "me").
export const ME_EN = {
  title: "Me", allApps: "All apps", opening: "Opening, please wait.", soon: "Coming soon", menu: "Me sections",
  home: "Home", attendance: "Attendance", attendanceShort: "Time", leave: "Leave", jd: "My JD", jdLong: "My job description",
  kpis: "My KPIs", kpisShort: "KPIs", letters: "Letters", payslips: "Payslips", payslipsShort: "Pay",
  hello: "Hello, {name}", noPosition: "No position yet",
  today: "Today", checkSoon: "Check in and check out will be here soon.",
  attendanceDesc: "Check in and out, and see your attendance history.",
  leaveDesc: "Request leave, see your balance and your past requests.",
  jdDesc: "Read the duties and requirements of your position.",
  kpisDesc: "See your KPI targets, results and history.",
  lettersDesc: "Warning letters, appreciation letters and rewards from the business.",
  payslipsDesc: "See your payslips by month.",
  notBuilt: "This part is not built yet.",
  sample: "Sample data. Nothing here is saved yet.",
  dateToday: "Today",
  notIn: "You have not checked in yet.", workStarts: "Work starts at {time}",
  checkIn: "Check in", checkOut: "Check out", doneDay: "Done for today. See you tomorrow.",
  inAt: "Checked in at {time}", outAt: "Checked out at {time}", worked: "Worked {hours}",
  late: "Late {m} min", onTime: "On time", location: "Location: Main office",
  checkedInToast: "Checked in at {time}. Have a good day.", checkedOutToast: "Checked out at {time}.",
  month: "December 2026", workHours: "Work hours {from} to {to}",
  statPresent: "Days at work", statLate: "Late", statLeave: "On leave", statFix: "Need a fix",
  colDay: "Day", colIn: "In", colOut: "Out", colHours: "Hours", colNotes: "Notes",
  tagToday: "Today", tagLeave: "Annual leave", tagMissed: "No check-out", tagFixWait: "Fix waiting",
  fix: "Fix", fixIntro: "You did not check out. Tell your manager when you left.",
  fixTime: "Check-out time", fixReason: "Reason", fixPlaceholder: "e.g. Phone battery died",
  fixSend: "Send to manager", fixSent: "Sent to your manager for approval.", cancel: "Cancel",
  waiting: "Needs your attention", leaveLeftLabel: "Annual leave left", daysThisYear: "days this year",
  kpiLabel: "KPI score", kpiSub: "December so far", lastPay: "Last payslip", lastPaySub: "November, net pay",
  myJob: "My job", readJd: "Read my JD", lettersNew: "{n} new", allRead: "All read",
};

export type MeStrings = typeof ME_EN;

// Words this page shares with other pages, translated once in the Common group.
export const ME_SHARED: Record<string, string> = {
  opening: "common.opening", allApps: "common.allApps", soon: "common.comingSoon",
};
