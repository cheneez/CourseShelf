export default function renderPassItOn(course, data, selection = {}) {
  const selectedCourseId = selection.courseId || "";
  const selectedItemId = selection.itemId || "";
  const info = data.passItOn || {};
  const previousTerm = info.previousTerm || "Fall 2026";
  const waiting = info.waitingStudents || 5;
  const courseDone = Boolean(selectedCourseId);
  const itemDone = Boolean(selectedItemId);

  const courseOptions = data.courses
    .map(
      (item) => `
      <option value="${item.id}" ${item.id === selectedCourseId ? "selected" : ""}>
        ${item.code} ${item.title} · ${item.professor} · ${previousTerm}
      </option>`
    )
    .join("");

  const itemOptions = course
    ? (course.materials || [])
        .map(
          (material) => `
      <option value="${material.id}" ${material.id === selectedItemId ? "selected" : ""}>
        ${material.title} (textbook)
      </option>`
        )
        .join("")
    : "";

  const courseCode = course ? course.code : "this course";
  const backHref = course ? `index.html?course=${course.id}` : "index.html";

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
        3. How to pass it on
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
          ${itemOptions}
        </select>

        <label class="field-label" for="pio-condition">Condition</label>
        <select class="field-box field-select" id="pio-condition" ${itemDone ? "" : "disabled"}>
          <option>Good, some highlighting</option>
          <option>Like new</option>
          <option>Acceptable, heavy notes</option>
        </select>

        <div class="field-label">How do you want to pass it on?</div>
        <div class="pio-radios">
          <label><input type="radio" name="pio-mode" checked ${itemDone ? "" : "disabled"} /> Give away (free)</label>
          <label><input type="radio" name="pio-mode" ${itemDone ? "" : "disabled"} /> Lend for a semester</label>
          <label><input type="radio" name="pio-mode" ${itemDone ? "" : "disabled"} /> Sell for $ <input class="sell-input" type="text" placeholder="____" ${itemDone ? "" : "disabled"} /></label>
        </div>

        <div class="pio-row">
          <div>
            <label class="field-label" for="pio-pickup">Pickup spot</label>
            <select class="field-box field-select" id="pio-pickup" ${itemDone ? "" : "disabled"}>
              <option>O'Neill Library lobby</option>
              <option>Corcoran Commons</option>
              <option>Fulton Hall</option>
              <option>Stokes Hall</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="pio-when">When</label>
            <select class="field-box field-select" id="pio-when" ${itemDone ? "" : "disabled"}>
              <option>Weekdays, 12–2 pm</option>
              <option>Weekdays, 4–6 pm</option>
              <option>Weekends, mornings</option>
            </select>
          </div>
        </div>

        <label class="pio-check">
          <input type="checkbox" ${itemDone ? "checked" : ""} ${itemDone ? "" : "disabled"} />
          This is not an exam, quiz, or graded homework solution.
        </label>

        <div class="pio-actions">
          <a class="btn btn-outline" href="${backHref}">Back</a>
          <button class="btn btn-dark" type="button" ${itemDone ? "" : "disabled"}>Post item</button>
        </div>
      </div>

      <aside class="pio-side">
        <div class="side-box dashed">
          <b>${
            itemDone
              ? `${waiting} students are waiting for this book`
              : "Students waiting will show up here"
          }</b>
          <div class="muted" style="margin-top:6px; font-size:0.92rem;">
            ${
              itemDone
                ? `They have it on their ${courseCode} wishlist and will be notified as soon as you post.`
                : "Select a course and item to see who is looking for it."
            }
          </div>
        </div>
        <div class="side-box" style="margin-top:12px;">
          <b>Also from ${courseCode}?</b>
          <label class="pio-check"><input type="checkbox" ${itemDone ? "" : "disabled"} /> My lecture notes (PDF)</label>
          <label class="pio-check"><input type="checkbox" ${itemDone ? "" : "disabled"} /> My final exam study guide</label>
          <div class="muted" style="margin-top:8px; font-size:0.88rem;">
            Add them as one bundle for next semester's class.
          </div>
        </div>
        <div class="side-box" style="margin-top:12px; font-size:0.92rem;">
          <b>Your impact</b><br />
          You've helped ${info.helped || 4} students · ${info.credits || 2} "pay it forward" credits
        </div>
      </aside>
    </div>`;
}
