import renderNavbar from "./components/Navbar.js";
import renderHome from "./components/Home.js";
import renderCourse, { wireCourse } from "./components/Course.js";
import renderTextbook, { wireTextbook } from "./components/Textbook.js";
import showPassItOn from "./components/PassItOnForm.js";
import renderPassItOnList from "./components/PassItOnList.js";
import renderNotesList from "./components/NotesList.js";
import renderNoteDetail, { wireNoteDetail } from "./components/NoteDetail.js";
import {
  applyPosts,
  deletePost,
  findNote,
  getMyPosts,
} from "./components/posts.js";
import { deleteFile } from "./components/fileStore.js";
import { getImpactFor } from "./components/impacts.js";
import searchCourses, { wireSearch } from "./components/search.js";
import {
  clearNotificationsForItem,
  clearNotificationsForPost,
  dismissNotification,
  getNotifications,
  getWaitingCount,
  hasRequestedNotify,
  requestNotify,
} from "./components/waitlist.js";

fetch("data.json?v=notify4")
  .then((response) => response.json())
  .then((raw) => {
    const data = applyPosts(structuredClone(raw));
    document.querySelector("#navbar").innerHTML = renderNavbar(data.user);
    wireSearch(document.querySelector(".navbar .search-form"), data.courses);

    const params = new URLSearchParams(window.location.search);
    const courseId = params.get("course");
    const bookId = params.get("book");
    const noteId = params.get("note");
    const page = params.get("page");
    const tab = params.get("tab");
    const query = (params.get("q") || "").trim();
    const app = document.querySelector("#app");
    const author = `${data.user.name} ${data.user.classYear || "'27"}`;

    function renderHomePage(results = null) {
      const live = applyPosts(structuredClone(raw));
      app.innerHTML = renderHome(
        live,
        getMyPosts(live),
        getImpactFor(author),
        results,
        getNotifications()
      );
      const navSearch = document.querySelector('.navbar input[name="q"]');
      if (navSearch) navSearch.value = query;
      document.querySelectorAll(".delete-post").forEach((button) => {
        button.addEventListener("click", async () => {
          const postId = button.getAttribute("data-post-id");
          const removed = getMyPosts(applyPosts(structuredClone(raw))).find(
            (post) => post.id === postId
          );
          deletePost(postId);
          clearNotificationsForPost(postId);
          if (removed?.itemId) {
            clearNotificationsForItem(removed.itemId);
          }
          try {
            await deleteFile(postId);
          } catch (error) {
            // ignore missing file
          }
          renderHomePage(results);
        });
      });
      document.querySelectorAll(".dismiss-notification").forEach((button) => {
        button.addEventListener("click", () => {
          dismissNotification(button.getAttribute("data-notification-id"));
          renderHomePage(results);
        });
      });
    }

    function showTextbook(course, book) {
      const baseWaiting = data.passItOn?.waitingStudents || 5;
      const waiting = getWaitingCount(book.id, baseWaiting);
      const notified = hasRequestedNotify(book.id);
      app.innerHTML = renderTextbook(course, book, { waiting, notified });
      wireTextbook();
      const notifyBtn = document.querySelector(".notify-btn");
      if (notifyBtn && !notified) {
        notifyBtn.addEventListener("click", () => {
          requestNotify(book.id, baseWaiting);
          showTextbook(course, book);
        });
      }
    }

    if (page === "passiton") {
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

      if (noteId) {
        const note = findNote(course, noteId);
        if (!note) {
          app.innerHTML = `<p>Note not found. <a href="index.html?course=${courseId}&tab=notes">Back to notes</a></p>`;
          return;
        }
        app.innerHTML = renderNoteDetail(course, note);
        wireNoteDetail(note);
        return;
      }

      if (bookId) {
        const book = (course.materials || []).find((item) => item.id === bookId);
        if (!book) {
          app.innerHTML = `<p>Textbook not found. <a href="index.html?course=${courseId}">Back to course</a></p>`;
          return;
        }
        showTextbook(course, book);
        return;
      }

      if (tab === "passiton") {
        app.innerHTML = renderPassItOnList(course, data);
        return;
      }

      if (tab === "notes") {
        app.innerHTML = renderNotesList(course);
        return;
      }

      app.innerHTML = renderCourse(course, data);
      wireCourse(course);
      return;
    }

    if (query) {
      const { href, courses } = searchCourses(data.courses, query);
      if (href) {
        window.location.replace(href);
        return;
      }
      renderHomePage(courses);
      return;
    }

    renderHomePage();
  });
