const STORAGE_KEY = "courseshelf-suggestions";

export function getSuggestions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

export function getSuggestionsFor(courseId) {
  return getSuggestions().filter((item) => item.courseId === courseId);
}

export function saveSuggestion(courseId, title) {
  const items = getSuggestions();
  items.unshift({
    id: `suggestion-${Date.now()}`,
    courseId,
    title,
    status: "Pending professor review",
    createdAt: new Date().toISOString(),
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
