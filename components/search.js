function matches(text, words) {
  const lower = text.toLowerCase();
  return words.every((word) => lower.includes(word));
}

function findMatches(courses, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const courseHits = [];
  const bookHits = [];

  if (words.length === 0) {
    return { courseHits, bookHits };
  }

  courses.forEach((course) => {
    if (matches(`${course.code} ${course.title} ${course.professor}`, words)) {
      courseHits.push(course);
    }
    (course.materials || []).forEach((book) => {
      if (matches(`${book.title} ${book.authors}`, words)) {
        bookHits.push({ course, book });
      }
    });
  });

  return { courseHits, bookHits };
}

// Returns { href } for a single clear result, otherwise { courses } to list.
export default function searchCourses(courses, query) {
  const { courseHits, bookHits } = findMatches(courses, query);

  if (courseHits.length === 0 && bookHits.length === 1) {
    const { course, book } = bookHits[0];
    return { href: `index.html?course=${course.id}&book=${book.id}` };
  }

  const found = courses.filter(
    (course) =>
      courseHits.includes(course) || bookHits.some((hit) => hit.course === course)
  );

  if (found.length === 1) {
    return { href: `index.html?course=${found[0].id}` };
  }

  return { courses: found };
}
