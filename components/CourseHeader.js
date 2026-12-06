// Shared pieces for the three course pages (Required Materials, Pass It On, Notes).
// Each page used to have its own copy of the breadcrumb, header and tabs.

// Breadcrumb at the top of the page.
// trail is the last part, like "Notes". Without a trail we show the department.
export function renderBreadcrumb(course, trail) {
  if (!trail) {
    return `
    <div class="breadcrumb muted">
      <a href="index.html">Home</a> › ${course.department} › ${course.code}
    </div>`;
  }

  return `
    <div class="breadcrumb muted">
      <a href="index.html">Home</a> ›
      <a href="index.html?course=${course.id}">${course.code}</a> › ${trail}
    </div>`;
}

// The tab strip. "active" is "materials", "passiton" or "notes".
export function renderTabs(course, active) {
  const tabs = [
    {
      id: "materials",
      label: "Required Materials",
      href: `index.html?course=${course.id}`,
    },
    {
      id: "passiton",
      label: `Pass It On (${course.passItOn})`,
      href: `index.html?course=${course.id}&tab=passiton`,
    },
    {
      id: "notes",
      label: `Notes (${course.notes})`,
      href: `index.html?course=${course.id}&tab=notes`,
    },
  ];

  let html = "";
  for (const tab of tabs) {
    if (tab.id === active) {
      html += `<span class="tab on">${tab.label}</span>`;
    } else {
      html += `<a class="tab" href="${tab.href}">${tab.label}</a>`;
    }
  }

  html += `<a class="tab" href="https://canvas.bc.edu" target="_blank" rel="noopener">Canvas Discussion ↗</a>`;

  return `
    <div class="tabs" role="tablist">
      ${html}
    </div>`;
}

// Breadcrumb + optional banner + title row + tabs, all in one.
// options.headerHtml is the title row content (title on the left, button on the right).
export function renderCourseShell(course, options) {
  const banner = options.banner || "";

  return `
    ${renderBreadcrumb(course, options.trail)}
    ${banner}
    <div class="course-header">
      ${options.headerHtml}
    </div>
    ${renderTabs(course, options.active)}`;
}
