export type AccountManager = {
  id: string;
  name: string;
  email: string;
};

// To add, remove, or edit an account manager: update this list and push a
// commit. Both the /manager dropdown (client) and /api/notify CC resolver
// (server) read from here, so there's a single source of truth.
//
// `id` is what rides along in the ?am= URL param — keep it short and stable.
// Changing an id will break any go-live links already sent out with that id.
export const ACCOUNT_MANAGERS: AccountManager[] = [
  { id: "micael", name: "Micael Gebremicael", email: "micael@robotdepot.ai" },
  { id: "isom", name: "Isom Chapelle", email: "isom@robotdepot.ai" },
  { id: "mark", name: "Mark Anthony", email: "mark@robotdepot.ai" },
  { id: "layth", name: "Layth Bukhari", email: "layth@robotdepot.ai" },
  { id: "zach", name: "Zach Hope", email: "zach@robotdepot.ai" },
  { id: "skye", name: "Skye Stargell", email: "skye@robotdepot.ai" },
];

export function listAccountManagers(): AccountManager[] {
  return ACCOUNT_MANAGERS;
}

export function getAccountManagerById(id: string | null | undefined): AccountManager | null {
  if (!id) return null;
  return ACCOUNT_MANAGERS.find((m) => m.id === id) ?? null;
}
