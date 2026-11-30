import renderNavbar from "./components/Navbar.js";
import renderHome from "./components/Home.js";
import renderCourse from "./components/Course.js";
import renderTextbook from "./components/Textbook.js";
import renderPassItOn from "./components/PassItOn.js";

function showPassItOn(app, data, selection = {}) {
  const course = data.courses.find((item) => item.id === selection.courseId);
  app.innerHTML = renderPassItOn(course, data, selection);

  const courseSelect = document.querySelector("#pio-course");
  const itemSelect = document.querySelector("#pio-item");

  if (courseSelect) {
    courseSelect.addEventListener("change", () => {
      showPassItOn(app, data, {
        courseId: courseSelect.value,
        itemId: "",
      });
    });
  }

  if (itemSelect) {
    itemSelect.addEventListener("change", () => {
      showPassItOn(app, data, {
        courseId: courseSelect.value,
        itemId: itemSelect.value,
      });
    });
  }
}

fetch("data.json?v=passiton4")
  .then((response) => response.json())
  .then((data) => {
    document.querySelector("#navbar").innerHTML = renderNavbar(data.user);

    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("course");
    const bookId = params.get("book");
    const page = params.get("page") || params.get("tab");
    const app = document.querySelector("#app");

    if (page === "passiton") {
      // Start blank unless opened from a course tab (course preselected, item still empty)
      showPassItOn(app, data, {
        courseId: courseId || "",
        itemId: "",
      });
      return;
    }

    if (courseId) {
      const course = data.courses.find((item) => item.id === courseId);

      if (!course) {
        app.innerHTML = `<p>Course not found. <a href="index.html">Back home</a></p>`;
        return;
      }

      if (bookId) {
        const book = (course.materials || []).find((item) => item.id === bookId);
        app.innerHTML = book
          ? renderTextbook(course, book)
          : `<p>Textbook not found. <a href="index.html?course=${courseId}">Back to course</a></p>`;
        return;
      }

      app.innerHTML = renderCourse(course, data);
      return;
    }

    app.innerHTML = renderHome(data);
  });
