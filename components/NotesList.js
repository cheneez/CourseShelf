import { isFlagged } from "./flags.js";
import { renderCourseShell } from "./CourseHeader.js";

function typeLabel(type) {
  if (type === "study-guide") {
    return "Study guide";
  }
  return "Lecture notes";
}

export default function renderNotesList(course) {
  const notes = course.noteItems || [];

  const header = renderCourseShell(course, {
    active: "notes",
    trail: "Notes",
    headerHtml: `
      <div>
        <h1>Notes · ${course.code}</h1>
        <p class="muted">Lecture notes and study guides shared by BC students.</p>
      </div>
      <a class="btn btn-dark" href="index.html?page=passiton&course=${course.id}">+ Share notes</a>`,
  });

  return `
    ${header}

    <div class="listings-box">
      <b>${notes.length} note${notes.length === 1 ? "" : "s"}</b>
      ${
        notes.length === 0
          ? `<p class="muted" style="margin-top:10px;">No notes yet. Share lecture notes or a study guide from Pass It On.</p>`
          : notes
              .map(
                (note) => `
        <div class="listing-row">
          <div class="listing-seller">
            <span class="tag">${typeLabel(note.type)}</span>
            ${note.posted ? `<div class="tag" style="margin-top:4px;">Just posted</div>` : ""}
            ${
              note.recommendedBy
                ? `<div class="tag tag-recommended" style="margin-top:4px;">Recommended by professor</div>`
                : ""
            }
          </div>
          <div class="listing-detail">
            <div><b>${note.title}</b></div>
            <div class="muted" style="margin-top:2px;">${note.author} · ${note.term || ""}</div>
            ${
              note.viewerNotes
                ? `<div class="muted" style="margin-top:4px;">${note.viewerNotes}</div>`
                : ""
            }
            ${
              note.rating
                ? `<div class="note-stars-sm">★ ${note.rating} <span class="muted">· ${note.ratingsCount || 0} ratings · ${note.helpful || 0} found helpful</span></div>`
                : `<div class="muted" style="margin-top:4px;">Not rated yet</div>`
            }
            ${
              isFlagged(note.id)
                ? `<div class="note-flagged-sm">An error has been reported</div>`
                : ""
            }
          </div>
          <a class="btn btn-outline" href="index.html?course=${course.id}&note=${note.id}">View</a>
        </div>`
              )
              .join("")
      }
    </div>`;
}
