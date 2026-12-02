const STORAGE_KEY = "courseshelf-impacts";
const HELPFUL_KEY = "courseshelf-helpful-marks";

export function getImpacts() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

export function getImpactFor(author) {
  const impacts = getImpacts();
  return (
    impacts[author] || {
      helped: 4,
    }
  );
}

export function addHelped(author, amount = 1) {
  if (!amount) {
    return getImpactFor(author);
  }
  const impacts = getImpacts();
  const current = impacts[author] || { helped: 4 };
  current.helped += amount;
  impacts[author] = current;
  saveImpacts(impacts);
  return current;
}

function saveImpacts(impacts) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(impacts));
}

export function getHelpfulMarks() {
  try {
    return JSON.parse(localStorage.getItem(HELPFUL_KEY) || "{}");
  } catch (error) {
    return {};
  }
}

export function hasMarkedHelpful(noteId) {
  return Boolean(getHelpfulMarks()[noteId]);
}

export function addHelpful(author, noteId) {
  const marks = getHelpfulMarks();
  if (marks[noteId]) {
    return getImpactFor(author);
  }

  const impacts = getImpacts();
  const current = impacts[author] || { helped: 4 };
  current.helped += 1;
  impacts[author] = current;
  saveImpacts(impacts);

  marks[noteId] = author;
  localStorage.setItem(HELPFUL_KEY, JSON.stringify(marks));
  return current;
}

export function removeHelpful(author, noteId) {
  const marks = getHelpfulMarks();
  if (!marks[noteId]) {
    return getImpactFor(author);
  }

  const impacts = getImpacts();
  const current = impacts[author] || { helped: 4 };
  current.helped = Math.max(0, current.helped - 1);
  impacts[author] = current;
  saveImpacts(impacts);

  delete marks[noteId];
  localStorage.setItem(HELPFUL_KEY, JSON.stringify(marks));
  return current;
}
