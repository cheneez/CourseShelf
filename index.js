import renderNavbar from "./components/Navbar.js";
import renderHome from "./components/Home.js";
import renderCourse from "./components/Course.js";

fetch("data.json")
  .then((response) => response.json())
  .then((data) => {
    document.querySelector("#navbar").innerHTML = renderNavbar(data.user);

    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("course");
    const app = document.querySelector("#app");

    if (courseId) {
      const course = data.courses.find((item) => item.id === courseId);
      app.innerHTML = course
        ? renderCourse(course, data)
        : `<p>Course not found. <a href="index.html">Back home</a></p>`;
      return;
    }

    app.innerHTML = renderHome(data);
  });
