// Remembers which file a student last had open (per browser), so the
// workspace reopens it. Remixing sets it so the new copy opens right away.
const LAST_FILE_KEY = "ams.lastFileId";

export function rememberLastFile(id) {
  try {
    localStorage.setItem(LAST_FILE_KEY, id);
  } catch {
    // Optional convenience only.
  }
}

export function recallLastFile() {
  try {
    return localStorage.getItem(LAST_FILE_KEY);
  } catch {
    return null;
  }
}
