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

const MAX_SUGGESTIONS = 6;
let listCount = 0;

function getSuggestions(courses, query) {
  const { courseHits, bookHits } = findMatches(courses, query);
  const items = [
    ...courseHits.map((course) => ({
      title: `${course.code} ${course.title}`,
      detail: `Course · ${course.professor}`,
      href: `index.html?course=${course.id}`,
    })),
    ...bookHits.map(({ course, book }) => ({
      title: book.title,
      detail: `Textbook · ${course.code}`,
      href: `index.html?course=${course.id}&book=${book.id}`,
    })),
  ];
  return items.slice(0, MAX_SUGGESTIONS);
}

// Adds a live suggestion list under a search form's input.
export function wireSearch(form, courses) {
  const input = form?.querySelector('input[name="q"]');
  if (!input) {
    return;
  }

  listCount += 1;
  const listId = `search-list-${listCount}`;
  const list = document.createElement("ul");
  list.className = "search-list";
  list.id = listId;
  list.setAttribute("role", "listbox");
  list.hidden = true;
  form.append(list);

  input.setAttribute("role", "combobox");
  input.setAttribute("aria-autocomplete", "list");
  input.setAttribute("aria-controls", listId);
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("autocomplete", "off");

  let items = [];
  let active = -1;

  function setActive(index) {
    active = index;
    [...list.children].forEach((li, i) => li.classList.toggle("on", i === index));
    if (index >= 0) {
      input.setAttribute("aria-activedescendant", `${listId}-${index}`);
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function close() {
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    setActive(-1);
  }

  function update() {
    items = getSuggestions(courses, input.value);
    list.replaceChildren(
      ...items.map((item, index) => {
        const li = document.createElement("li");
        li.id = `${listId}-${index}`;
        li.setAttribute("role", "option");

        const link = document.createElement("a");
        link.href = item.href;
        link.tabIndex = -1;
        const title = document.createElement("div");
        title.className = "search-item-title";
        title.textContent = item.title;
        const detail = document.createElement("div");
        detail.className = "search-item-detail";
        detail.textContent = item.detail;
        link.append(title, detail);

        li.append(link);
        return li;
      })
    );

    if (items.length === 0) {
      close();
      return;
    }
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
    setActive(-1);
  }

  input.addEventListener("input", update);
  input.addEventListener("focus", () => {
    if (input.value.trim()) {
      update();
    }
  });
  input.addEventListener("blur", close);
  // Keep focus in the input so a click on a suggestion is not lost to blur.
  list.addEventListener("mousedown", (event) => event.preventDefault());

  input.addEventListener("keydown", (event) => {
    if (list.hidden) {
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((active + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive(active <= 0 ? items.length - 1 : active - 1);
    } else if (event.key === "Enter" && active >= 0) {
      event.preventDefault();
      window.location.href = items[active].href;
    } else if (event.key === "Escape") {
      close();
    }
  });
}
