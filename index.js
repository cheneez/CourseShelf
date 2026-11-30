import renderNavbar from "./components/Navbar.js";
import renderHome from "./components/Home.js";
import renderCourse from "./components/Course.js";
import renderTextbook from "./components/Textbook.js";

fetch("data.json?v=listings2")
  .then((response) => response.json())
  .then((data) => {
    document.querySelector("#navbar").innerHTML = renderNavbar(data.user);

    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("course");
    const bookId = params.get("book");
    const app = document.querySelector("#app");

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
          : `<p>Textbook not found. <a href="?course=${courseId}">Back to course</a></p>`;
        return;
      }

      app.innerHTML = renderCourse(course, data);
      return;
    }

    app.innerHTML = renderHome(data);
  });
