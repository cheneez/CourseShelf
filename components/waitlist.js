const WAITLIST_KEY = "courseshelf-waitlist";
const NOTIFY_KEY = "courseshelf-notifications";

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback));
  } catch (error) {
    return fallback;
  }
}

function getWaitlist() {
  return readJson(WAITLIST_KEY, {});
}

function saveWaitlist(waitlist) {
  localStorage.setItem(WAITLIST_KEY, JSON.stringify(waitlist));
}

export function getWaitingCount(itemId, baseCount = 5) {
  const entry = getWaitlist()[itemId];
  if (!entry) {
    return baseCount;
  }
  return typeof entry.waiting === "number" ? entry.waiting : baseCount;
}

export function hasRequestedNotify(itemId) {
  return Boolean(getWaitlist()[itemId]?.me);
}

export function requestNotify(itemId, baseCount = 5) {
  const waitlist = getWaitlist();
  const current = waitlist[itemId] || {
    waiting: baseCount,
    me: false,
  };

  if (current.me) {
    return current;
  }

  current.waiting = (current.waiting ?? baseCount) + 1;
  current.me = true;
  waitlist[itemId] = current;
  saveWaitlist(waitlist);
  return current;
}

export function getNotifications() {
  return readJson(NOTIFY_KEY, []);
}

function saveNotifications(notifications) {
  localStorage.setItem(NOTIFY_KEY, JSON.stringify(notifications));
}

export function dismissNotification(id) {
  const next = getNotifications().filter((item) => item.id !== id);
  saveNotifications(next);
  return next;
}

export function clearNotificationsForPost(postId) {
  if (!postId) {
    return getNotifications();
  }
  const next = getNotifications().filter((item) => item.postId !== postId);
  saveNotifications(next);
  return next;
}

export function clearNotificationsForItem(itemId) {
  if (!itemId) {
    return getNotifications();
  }
  const next = getNotifications().filter((item) => item.itemId !== itemId);
  saveNotifications(next);
  return next;
}

export function notifyWaitersForPost({
  postId,
  itemId,
  bookTitle,
  courseId,
  courseCode,
  baseCount = 5,
}) {
  const waitlist = getWaitlist();
  const entry = waitlist[itemId];
  const notifications = getNotifications();
  const created = [];

  if (entry?.me) {
    const notification = {
      id: `note-${Date.now()}`,
      postId: postId || "",
      itemId,
      courseId: courseId || "",
      courseCode: courseCode || "",
      bookTitle: bookTitle || "Textbook",
      message: `${bookTitle || "A textbook"} is available!`,
      createdAt: new Date().toISOString(),
    };
    notifications.unshift(notification);
    saveNotifications(notifications);
    created.push(notification);
  }

  // Reset waitlist after a copy is posted.
  waitlist[itemId] = {
    waiting: baseCount,
    me: false,
  };
  saveWaitlist(waitlist);

  return created;
}
