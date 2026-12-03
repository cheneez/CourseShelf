import renderNavbar from "./components/Navbar.js";
import renderHome from "./components/Home.js";
import renderCourse, { wireCourse } from "./components/Course.js";
import renderTextbook, { wireTextbook } from "./components/Textbook.js";
import renderPassItOn, { isFilePassItem } from "./components/PassItOn.js";
import renderPassItOnList from "./components/PassItOnList.js";
import renderNotesList from "./components/NotesList.js";
import renderNoteDetail, { wireNoteDetail } from "./components/NoteDetail.js";
import {
  applyPosts,
  deletePost,
  findNote,
  getMyPosts,
  savePost,
} from "./components/posts.js";
import { saveFile, deleteFile } from "./components/fileStore.js";
import { addHelped, getImpactFor } from "./components/impacts.js";
import searchCourses, { wireSearch } from "./components/search.js";
import {
  clearNotificationsForItem,
  clearNotificationsForPost,
  dismissNotification,
  getNotifications,
  getWaitingCount,
  hasRequestedNotify,
  notifyWaitersForPost,
  requestNotify,
} from "./components/waitlist.js";

function showPassItOn(app, data, selection = {}) {
  const course = data.courses.find((item) => item.id === selection.courseId);
  const author = `${data.user.name} ${data.user.classYear || "'27"}`;
  const impact = getImpactFor(author);
  const baseWaiting = data.passItOn?.waitingStudents || 5;
  const waiting = selection.itemId
    ? getWaitingCount(selection.itemId, baseWaiting)
    : null;
  app.innerHTML = renderPassItOn(course, data, selection, impact, waiting);

  const courseSelect = document.querySelector("#pio-course");
  const itemSelect = document.querySelector("#pio-item");
  const postButton = document.querySelector("#pio-post");
  const fileInput = document.querySelector("#pio-file");
  const fileName = document.querySelector("#pio-file-name");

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

  if (fileInput && fileName) {
    fileInput.addEventListener("change", () => {
      const file = fileInput.files && fileInput.files[0];
      fileName.textContent = file ? file.name : "No file chosen";
    });
  }

  if (postButton) {
    postButton.addEventListener("click", async () => {
      const courseId = courseSelect.value;
      const itemId = itemSelect.value;
      const rulesOk = document.querySelector("#pio-rules")?.checked;

      if (!courseId || !itemId || !rulesOk) {
        return;
      }

      let price = "Free";
      let detail = "";
      let viewerNotes = "";
      let uploadedName = "";
      let file = null;

      if (isFilePassItem(itemId)) {
        file = document.querySelector("#pio-file")?.files?.[0] || null;
        viewerNotes = document.querySelector("#pio-notes")?.value?.trim() || "";
        if (!file) {
          alert("Please choose a PDF or image to upload.");
          return;
        }
        uploadedName = file.name;
        detail = [viewerNotes || "Shared file", `File: ${file.name}`].join(" · ");
      } else {
        const condition = document.querySelector("#pio-condition").value;
        const pickup = document.querySelector("#pio-pickup").value;
        const when = document.querySelector("#pio-when").value;
        const mode = document.querySelector('input[name="pio-mode"]:checked')?.value;
        const sellPrice = document.querySelector("#pio-price")?.value?.trim();

        if (mode === "lend") {
          price = "Lend";
        } else if (mode === "sell") {
          price = sellPrice ? `$${sellPrice.replace(/^\$/, "")}` : "$0";
        }

        const detailParts = [condition, `Pickup: ${pickup}`, when];
        if (mode === "lend") {
          detailParts.unshift("for one semester");
        }
        detail = detailParts.join(" · ");
      }

      const postId = `post-${Date.now()}`;

      if (file) {
        await saveFile(postId, file);
      }

      savePost({
        id: postId,
        courseId,
        itemId,
        seller: author,
        price,
        detail,
        viewerNotes,
        fileName: uploadedName,
        createdAt: new Date().toISOString(),
      });

      if (!isFilePassItem(itemId)) {
        const material = course?.materials?.find((item) => item.id === itemId);
        const waitingBefore = getWaitingCount(itemId, baseWaiting);
        notifyWaitersForPost({
          postId,
          itemId,
          bookTitle: material?.title || "Textbook",
          courseId,
          courseCode: course?.code || "",
          baseCount: baseWaiting,
        });
        addHelped(author, Math.max(1, waitingBefore));
        window.location.href = `index.html?posted=1`;
        return;
      }

      window.location.href = `index.html?course=${courseId}&note=${postId}`;
    });
  }
}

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
