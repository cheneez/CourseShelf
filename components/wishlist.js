const STORAGE_KEY = "courseshelf-wishlist";

export function getWishlist() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch (error) {
    return [];
  }
}

function saveWishlist(items) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function isWishlisted(courseId, bookId) {
  return getWishlist().some(
    (item) => item.courseId === courseId && item.bookId === bookId
  );
}

export function toggleWishlist(courseId, book) {
  const items = getWishlist();
  const existing = items.findIndex(
    (item) => item.courseId === courseId && item.bookId === book.id
  );

  if (existing !== -1) {
    items.splice(existing, 1);
    saveWishlist(items);
    return false;
  }

  items.unshift({
    courseId,
    bookId: book.id,
    title: book.title,
    addedAt: new Date().toISOString(),
  });
  saveWishlist(items);
  return true;
}

export function removeFromWishlist(courseId, bookId) {
  const items = getWishlist().filter(
    (item) => !(item.courseId === courseId && item.bookId === bookId)
  );
  saveWishlist(items);
}

export function getWishlistAlerts(data) {
  return getWishlist().map((item) => {
    const course = data.courses.find((entry) => entry.id === item.courseId);
    const material = (course?.materials || []).find(
      (entry) => entry.id === item.bookId
    );

    const listings = material?.listings || [];
    const posted = listings.filter((listing) => listing.posted);

    return {
      ...item,
      courseCode: course?.code || item.courseId,
      courseTitle: course?.title || "",
      title: material?.title || item.title,
      listings,
      posted,
      cheapest: posted[0]?.price || listings[0]?.price || "",
    };
  });
}
