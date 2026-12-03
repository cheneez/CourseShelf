import { getFile } from "./fileStore.js";
import { addFlag, getFlag, resolveFlag } from "./flags.js";
import {
  addHelpful,
  hasMarkedHelpful,
  removeHelpful,
} from "./impacts.js";

function typeLabel(type) {
  if (type === "study-guide") {
    return "Study guide";
  }
  return "Lecture notes";
}

function escapeXml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildDocPreviewDataUrl(note) {
  const lines = (note.preview || note.viewerNotes || "No preview available.")
    .split("\n")
    .slice(0, 14);
  const title = escapeXml((note.title || "Notes").slice(0, 48));
  const textLines = lines
    .map((line, index) => {
      const y = 78 + index * 22;
      return `<text x="36" y="${y}" font-size="14" fill="#333">${escapeXml(
        line.slice(0, 62)
      )}</text>`;
    })
    .join("");

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
      <rect width="640" height="420" fill="#f3ebe0"/>
      <rect x="18" y="18" width="604" height="384" rx="8" fill="#fff" stroke="#e8dcc8"/>
      <rect x="18" y="18" width="604" height="44" rx="8" fill="#8c2342"/>
      <text x="36" y="46" font-size="16" font-family="Arial, sans-serif" fill="#fff">${title}</text>
      <g font-family="Arial, sans-serif">${textLines}</g>
      <text x="36" y="380" font-size="12" font-family="Arial, sans-serif" fill="#6b6258">Page 1 · ${escapeXml(note.fileName || "PDF")}</text>
    </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function pdfViewerUrl(url) {
  return `${url}#toolbar=0&navpanes=0&scrollbar=1&page=1&view=FitH&zoom=page-width`;
}

export default function renderNoteDetail(course, note) {
  const marked = hasMarkedHelpful(note.id);
  const flag = getFlag(note.id);

  return `
    <div class="breadcrumb muted">
      <a href="index.html?course=${course.id}">${course.code}</a> ›
      <a href="index.html?course=${course.id}&tab=notes">Notes</a> › ${typeLabel(note.type)}
    </div>

    ${
      flag
        ? `<div class="flag-banner" id="flag-banner">
            <b>An error has been reported on this note.</b>
            <div style="margin-top:4px;">${flag.reason}</div>
          </div>`
        : ""
    }

    <div class="note-header">
      <div>
        <h1 class="textbook-title">${note.title}</h1>
        <div class="muted">${note.author} · ${note.section || course.professor} · ${note.term || ""}</div>
        <div class="note-tags">
          ${(note.tags || [])
            .filter((tag) => !tag.includes("ecommended by"))
            .map((tag) => `<span class="tag">${tag}</span>`)
            .join("")}
          ${note.posted ? `<span class="tag">Just posted</span>` : ""}
          ${
            note.recommendedBy
              ? `<span class="tag tag-recommended">Recommended by ${note.recommendedBy}</span>`
              : ""
          }
        </div>
      </div>
      ${
        note.rating
          ? `<div class="note-rating">
              <div class="note-stars">★ ${note.rating}</div>
              <div class="muted small">${note.ratingsCount || 0} ratings · ${note.helpful || 0} found helpful</div>
            </div>`
          : ""
      }
    </div>

    <div class="note-layout">
      <div class="note-main side-box">
        <b>Preview</b>
        <div class="note-preview note-preview-media" id="note-preview">
          <div class="muted" style="padding:16px;">Loading preview…</div>
        </div>
        ${
          note.viewerNotes
            ? `<div class="edition-note" style="display:block; margin-top:14px;">
                <b>Notes to viewer</b>
                <div style="margin-top:6px;">${note.viewerNotes}</div>
              </div>`
            : ""
        }
        <div class="muted" style="margin-top:12px; font-size:0.88rem;" id="note-file-label">
          ${note.fileName ? `File: ${note.fileName}` : "PDF"}
        </div>
        <div class="pio-actions">
          <button class="btn ${marked ? "btn-dark" : "btn-outline"}" type="button" id="note-helpful">
            ${marked ? "Helpful ✓" : "Helpful"}
          </button>
          <button class="btn btn-dark" type="button" id="note-download">Download</button>
          <button class="btn btn-outline" type="button" id="note-flag">${flag ? "Mark as fixed" : "Flag an error"}</button>
          <a class="btn btn-outline" href="index.html?course=${course.id}&tab=notes">Back to notes</a>
        </div>
        <div class="muted" id="note-helpful-msg" style="margin-top:8px; min-height:1.2em;">
          ${marked ? "Thanks!" : ""}
        </div>
      </div>
      <aside class="side-box">
        <b>Comments &amp; corrections</b>
        ${showComments(note)}
      </aside>
    </div>`;
}

// Builds the HTML for the comments list in the right column
function showComments(note) {
  const comments = note.comments || [];

  if (comments.length === 0) {
    return `<div class="muted" style="margin-top:10px;">No comments yet.</div>`;
  }

  let html = "";
  for (const comment of comments) {
    let label = "Comment";
    let cssClass = "comment";
    if (comment.type === "correction") {
      label = "Correction";
      cssClass = "comment comment-correction";
    }

    html += `
      <div class="${cssClass}">
        <div class="comment-label">${label}</div>
        <div>${escapeXml(comment.text)}</div>
        <div class="muted small">${escapeXml(comment.author)}</div>
      </div>`;
  }
  return html;
}

function showFallbackPreview(note) {
  const box = document.querySelector("#note-preview");
  if (!box) {
    return;
  }
  box.innerHTML = `<img src="${buildDocPreviewDataUrl(note)}" alt="Document preview" />`;
}

function showFilePreview(file, note) {
  const box = document.querySelector("#note-preview");
  const label = document.querySelector("#note-file-label");
  if (!box) {
    return null;
  }

  const url = URL.createObjectURL(file);
  const type = file.type || "";
  const name = file.name || note.fileName || "file";

  if (label) {
    label.textContent = `File: ${name}`;
  }

  if (type.startsWith("image/")) {
    box.innerHTML = `<img src="${url}" alt="File preview" />`;
  } else {
    box.innerHTML = `<iframe title="File preview" src="${pdfViewerUrl(
      url
    )}"></iframe>`;
  }

  return url;
}

export async function wireNoteDetail(note) {
  const previewBox = document.querySelector("#note-preview");
  const downloadBtn = document.querySelector("#note-download");
  const helpfulBtn = document.querySelector("#note-helpful");
  const helpfulMsg = document.querySelector("#note-helpful-msg");
  let objectUrl = null;

  try {
    const file = note.posted ? await getFile(note.id) : null;
    if (file) {
      objectUrl = showFilePreview(file, note);
    } else if (note.fileDataUrl) {
      if (note.fileDataUrl.startsWith("data:image/")) {
        previewBox.innerHTML = `<img src="${note.fileDataUrl}" alt="File preview" />`;
      } else {
        previewBox.innerHTML = `<iframe title="File preview" src="${pdfViewerUrl(
          note.fileDataUrl
        )}"></iframe>`;
      }
    } else {
      showFallbackPreview(note);
    }
  } catch (error) {
    showFallbackPreview(note);
  }

  if (downloadBtn) {
    downloadBtn.addEventListener("click", async () => {
      try {
        const file = note.posted ? await getFile(note.id) : null;
        if (file) {
          const url = URL.createObjectURL(file);
          const link = document.createElement("a");
          link.href = url;
          link.download = file.name || note.fileName || "notes.pdf";
          link.click();
          URL.revokeObjectURL(url);
          return;
        }
      } catch (error) {
        // fall through
      }

      if (note.fileDataUrl) {
        const link = document.createElement("a");
        link.href = note.fileDataUrl;
        link.download = note.fileName || "notes.pdf";
        link.click();
        return;
      }

      const text = [
        note.title,
        `By ${note.author}`,
        "",
        note.viewerNotes || "",
        "",
        note.preview || "",
      ].join("\n");
      const blob = new Blob([text], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = (note.fileName || "notes.pdf").replace(/\.pdf$/i, ".txt");
      link.click();
      URL.revokeObjectURL(url);
    });
  }

  if (helpfulBtn) {
    helpfulBtn.addEventListener("click", () => {
      if (hasMarkedHelpful(note.id)) {
        removeHelpful(note.author, note.id);
        helpfulBtn.textContent = "Helpful";
        helpfulBtn.classList.remove("btn-dark");
        helpfulBtn.classList.add("btn-outline");
        if (helpfulMsg) {
          helpfulMsg.textContent = "";
        }
        return;
      }

      addHelpful(note.author, note.id);
      helpfulBtn.textContent = "Helpful ✓";
      helpfulBtn.classList.remove("btn-outline");
      helpfulBtn.classList.add("btn-dark");
      if (helpfulMsg) {
        helpfulMsg.textContent = "Thanks!";
      }
    });
  }

  const flagBtn = document.querySelector("#note-flag");

  if (flagBtn) {
    flagBtn.addEventListener("click", () => {
      if (getFlag(note.id)) {
        resolveFlag(note.id);
        window.location.reload();
        return;
      }

      const reason = prompt("What looks wrong with this note?");
      if (reason === null) {
        return;
      }

      addFlag(note.id, reason.trim());
      window.location.reload();
    });
  }

  return () => {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
    }
  };
}
