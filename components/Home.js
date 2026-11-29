export default function renderHome(data) {
  return `
    <h1>Hi, ${data.user.name}</h1>
    <p class="muted">Find textbooks, notes, and study resources for your BC courses.</p>

    <h2 class="section-title">Your courses · ${data.term}</h2>
    <div class="course-grid">
      ${data.courses
        .map(
          (course) => `
        <a class="course-card" href="?course=${course.id}">
          <strong>${course.code}</strong>
          <div>${course.title}</div>
          <div class="muted">${course.professor}</div>
          <div class="muted" style="margin-top:8px;">${course.books} required book${course.books === 1 ? "" : "s"} · ${course.notes} notes</div>
        </a>`
        )
        .join("")}
    </div>`;
}
