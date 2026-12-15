// Text for the invite link page. English is the master text; other languages come from the database (group "join").
// {biz} and {role} are filled in by the page.
export const JOIN_EN = {
  title: "Join {biz}", sub: "You were invited to join as {role}. Check the details, then accept.",
  alreadySub: "You are already in this business.",
  business: "Business", role: "Role", position: "Position", department: "Department", expires: "Link expires",
  badTitle: "This link doesn’t work", badSub: "It may have expired, or it was already used. Ask the owner for a new link.",
  goHome: "Go to my businesses",
};

export type JoinStrings = typeof JOIN_EN;

// Words this page shares with other pages, translated once in the Common group.
export const JOIN_SHARED: Record<string, string> = {
  role: "common.role", position: "common.position", department: "common.department",
};
