// The Pass It On form: picking a course and item, then posting it.
// This code used to live in index.js.
import renderPassItOn, { isFilePassItem } from "./PassItOn.js";
import { savePost } from "./posts.js";
import { saveFile } from "./fileStore.js";
import { addHelped, getImpactFor } from "./impacts.js";
import { getWaitingCount, notifyWaitersForPost } from "./waitlist.js";

export default function showPassItOn(app, data, selection = {}) {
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
