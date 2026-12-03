import { getSuggestionsFor, saveSuggestion } from "./suggestions.js";

function renderMaterial(material) {
  return `
    <div class="material-card">
      <div class="book-cover" aria-hidden="true"></div>
      <div class="material-body">
        <span class="tag">Required</span>
        <h2>${material.title}</h2>
        <div class="muted">${material.authors} · ${material.publisher}</div>
        <p class="need-it"><b>Do I really need it?</b> ${material.needIt}</p>
        <div class="option-grid">
          <div class="option-box">
            <b>Library reserve</b>
            <div>${material.library.detail}</div>
            <div class="muted">${material.library.status}</div>
          </div>
          <div class="option-box">
            <b>Used from BC students</b>
            <div>${material.used.listings} listing${
              material.used.listings === 1 ? "" : "s"
            }</div>
            <div class="muted">${
              material.used.listings > 0
                ? `from ${material.used.from}`
                : "None posted yet"
            }</div>
          </div>
          <div class="option-box">
            <b>Bookstore</b>
            <div>${material.bookstore.new}</div>
            <div class="muted">${material.bookstore.rental}</div>
          </div>
        </div>
        <div class="material-actions">
          <a class="btn btn-dark" href="index.html?course=${encodeURIComponent(material.courseId)}&book=${encodeURIComponent(material.id)}">See all options</a>
        </div>
      </div>
    </div>`;
}

export default function renderCourse(course, data) {
  const materials = (course.materials || []).map((material) =>
    renderMaterial({ ...material, courseId: course.id })
  );

  return `
    <div class="breadcrumb muted">
      <a href="index.html">Home</a> › ${course.department} › ${course.code}
    </div>

    <div class="course-header">
      <div>
        <h1>${course.code} ${course.title}</h1>
        <div class="muted">${course.professor} · ${data.term} · ${course.sections} sections</div>
      </div>
      <label class="section-select">
        Section:
        <select>
          <option>${course.sectionLabel}</option>
        </select>
      </label>
    </div>

    <div class="tabs" role="tablist">
      <span class="tab on">Required Materials</span>
      <a class="tab" href="index.html?course=${course.id}&tab=passiton">Pass It On (${course.passItOn})</a>
      <a class="tab" href="index.html?course=${course.id}&tab=notes">Notes (${course.notes})</a>
      <a class="tab" href="https://canvas.bc.edu" target="_blank" rel="noopener">Canvas Discussion ↗</a>
    </div>

    <div class="course-layout">
      <div class="course-main">
        ${materials.join("")}
      </div>
      <aside class="course-side">
        <div class="side-box">
          <b>Free resources</b>
          ${(course.freeResources || [])
            .map(
              (resource) => `
            <div class="resource">
              <div>${resource.title}</div>
              <span class="tag">${resource.tag}</span>
            </div>`
            )
            .join("")}
          ${getSuggestionsFor(course.id)
            .map(
              (item) => `
            <div class="resource">
              <div>${item.title}</div>
              <span class="tag tag-pending">${item.status}</span>
            </div>`
            )
            .join("")}
          <button class="btn btn-outline" type="button" id="suggest-btn">Suggest a resource</button>
        </div>
        <div class="side-box dashed">
          <b>Sharing rules</b>
          <div>No exams, quizzes, or graded homework solutions.</div>
        </div>
      </aside>
    </div>`;
}

export function wireCourse(course) {
  const suggestBtn = document.querySelector("#suggest-btn");

  if (suggestBtn) {
    suggestBtn.addEventListener("click", () => {
      const title = prompt("What resource should we add for this course?");
      if (title === null || !title.trim()) {
        return;
      }

      saveSuggestion(course.id, title.trim());
      window.location.reload();
    });
  }
}
