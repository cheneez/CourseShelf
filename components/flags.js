const STORAGE_KEY = "courseshelf-flags";

export function getFlags() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

function saveFlags(flags) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(flags));
}

export function getFlag(noteId) {
  return getFlags()[noteId] || null;
}

export function isFlagged(noteId) {
  return Boolean(getFlag(noteId));
}

export function addFlag(noteId, reason) {
  const flags = getFlags();
  flags[noteId] = {
    reason: reason || "Something looks wrong",
    flaggedAt: new Date().toISOString(),
  };
  saveFlags(flags);
  return flags[noteId];
}

export function resolveFlag(noteId) {
  const flags = getFlags();
  delete flags[noteId];
  saveFlags(flags);
}
