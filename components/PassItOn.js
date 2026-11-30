const FILE_ITEMS = [
  { id: "lecture-notes", label: "My lecture notes (PDF)" },
  { id: "study-guide", label: "My final exam study guide" },
];

export function getPassItOnItemLabel(itemId, course) {
  const fileItem = FILE_ITEMS.find((item) => item.id === itemId);
  if (fileItem) {
    return fileItem.label;
  }
  const material = (course?.materials || []).find((item) => item.id === itemId);
  return material ? `${material.title} (textbook)` : "Item";
}

export function isFilePassItem(itemId) {
  return FILE_ITEMS.some((item) => item.id === itemId);
}

export default function renderPassItOn(course, data, selection = {}, impact = null) {
  const selectedCourseId = selection.courseId || "";
  const selectedItemId = selection.itemId || "";
  const info = data.passItOn || {};
  const previousTerm = info.previousTerm || "Fall 2026";
  const waiting = info.waitingStudents || 5;
  const userImpact = impact || {
    helped: info.helped || 4,
  };
  const courseDone = Boolean(selectedCourseId);
  const itemDone = Boolean(selectedItemId);
  const isFile = isFilePassItem(selectedItemId);
  const isTextbook = itemDone && !isFile;

  const courseOptions = data.courses
    .map(
      (item) => `
      <option value="${item.id}" ${item.id === selectedCourseId ? "selected" : ""}>
        ${item.code} ${item.title} · ${item.professor} · ${previousTerm}
      </option>`
    )
    .join("");

  const textbookOptions = course
    ? (course.materials || [])
        .map(
          (material) => `
      <option value="${material.id}" ${material.id === selectedItemId ? "selected" : ""}>
        ${material.title} (textbook)
      </option>`
        )
        .join("")
    : "";

  const fileOptions = course
    ? FILE_ITEMS.map(
        (item) => `
      <option value="${item.id}" ${item.id === selectedItemId ? "selected" : ""}>
        ${item.label}
      </option>`
      ).join("")
    : "";

  const courseCode = course ? course.code : "this course";
  const backHref = course
    ? `index.html?course=${course.id}&tab=passiton`
    : "index.html";

  const stepThreeLabel = isFile ? "Upload & notes" : "How to pass it on";

  return `
    <h1>Pass It On</h1>
    <p class="muted">Give away, lend, or sell materials from a course you finished. Takes about 1 minute.</p>

    <div class="pio-steps">
      <div class="pio-step ${courseDone ? "done" : ""} ${!courseDone ? "current" : ""}">
        1. Course${courseDone ? " ✓" : ""}
      </div>
      <div class="pio-step ${itemDone ? "done" : ""} ${courseDone && !itemDone ? "current" : ""}">
        2. Item${itemDone ? " ✓" : ""}
      </div>
      <div class="pio-step ${itemDone ? "current" : ""}">
        3. ${stepThreeLabel}
      </div>
    </div>

    <div class="pio-layout">
      <div class="pio-form side-box">
        <label class="field-label" for="pio-course">Course you took</label>
        <select class="field-box field-select" id="pio-course">
          <option value="">Select a course…</option>
          ${courseOptions}
        </select>

        <label class="field-label" for="pio-item">Item</label>
        <select class="field-box field-select" id="pio-item" ${course ? "" : "disabled"}>
          <option value="">${course ? "Select an item…" : "Select a course first…"}</option>
          ${textbookOptions}
          ${fileOptions}
        </select>

        ${
          isTextbook
            ? `
        <label class="field-label" for="pio-condition">Condition</label>
        <select class="field-box field-select" id="pio-condition">
          <option>Good, some highlighting</option>
          <option>Like new</option>
          <option>Acceptable, heavy notes</option>
        </select>

        <div class="field-label">How do you want to pass it on?</div>
        <div class="pio-radios">
          <label><input type="radio" name="pio-mode" value="free" checked /> Give away (free)</label>
          <label><input type="radio" name="pio-mode" value="lend" /> Lend for a semester</label>
          <label><input type="radio" name="pio-mode" value="sell" /> Sell for $ <input class="sell-input" id="pio-price" type="text" placeholder="____" /></label>
        </div>

        <div class="pio-row">
          <div>
            <label class="field-label" for="pio-pickup">Pickup spot</label>
            <select class="field-box field-select" id="pio-pickup">
              <option>O'Neill Library lobby</option>
              <option>Corcoran Commons</option>
              <option>Fulton Hall</option>
              <option>Stokes Hall</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="pio-when">When</label>
            <select class="field-box field-select" id="pio-when">
              <option>Weekdays, 12–2 pm</option>
              <option>Weekdays, 4–6 pm</option>
              <option>Weekends, mornings</option>
            </select>
          </div>
        </div>`
            : ""
        }

        ${
          isFile
            ? `
        <label class="field-label" for="pio-file">Upload file</label>
        <div class="upload-row">
          <label class="btn btn-outline upload-btn" for="pio-file">Choose PDF or image</label>
          <input type="file" id="pio-file" accept=".pdf,application/pdf,image/*" hidden />
          <span class="muted" id="pio-file-name">No file chosen</span>
        </div>

        <label class="field-label" for="pio-notes">Notes to viewer</label>
        <textarea class="field-box field-textarea" id="pio-notes" rows="4" placeholder="Tell students what’s included, which chapters, or how to use these notes…"></textarea>`
            : ""
        }

        ${
          itemDone
            ? `
        <label class="pio-check">
          <input type="checkbox" id="pio-rules" checked />
          This is not an exam, quiz, or graded homework solution.
        </label>

        <div class="pio-actions">
          <a class="btn btn-outline" href="${backHref}">Back</a>
          <button class="btn btn-dark" type="button" id="pio-post">Post item</button>
        </div>`
            : `
        <div class="pio-actions">
          <a class="btn btn-outline" href="${backHref}">Back</a>
          <button class="btn btn-dark" type="button" disabled>Post item</button>
        </div>`
        }
      </div>

      <aside class="pio-side">
        <div class="side-box dashed">
          <b>${
            itemDone
              ? isFile
                ? `${waiting} students are looking for notes`
                : `${waiting} students are waiting for this book`
              : "Students waiting will show up here"
          }</b>
          <div class="muted" style="margin-top:6px; font-size:0.92rem;">
            ${
              itemDone
                ? `They follow ${courseCode} and will be notified as soon as you post.`
                : "Select a course and item to see who is looking for it."
            }
          </div>
        </div>
        <div class="side-box" style="margin-top:12px; font-size:0.92rem;">
          <b>Your impact</b><br />
          You've helped ${userImpact.helped} students
        </div>
      </aside>
    </div>`;
}
