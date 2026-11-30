import { getPassItOnItemLabel } from "./PassItOn.js";

export default function renderPassItOnList(course, data) {
  const rows = [];
  const posted = new URLSearchParams(window.location.search).get("posted") === "1";

  (course.materials || []).forEach((material) => {
    (material.listings || []).forEach((listing) => {
      rows.push({
        title: material.title,
        listing,
        href: `index.html?course=${course.id}&book=${material.id}`,
      });
    });
  });

  (course.filePosts || []).forEach((post) => {
    rows.unshift({
      title: getPassItOnItemLabel(post.itemId, course),
      listing: {
        seller: post.seller,
        price: post.price,
        detail: post.detail,
        posted: true,
      },
      href: `index.html?course=${course.id}&note=${post.id}`,
    });
  });

  return `
    <div class="breadcrumb muted">
      <a href="index.html">Home</a> ›
      <a href="index.html?course=${course.id}">${course.code}</a> › Pass It On
    </div>

    ${
      posted
        ? `<div class="side-box" style="margin-bottom:14px; border-color: var(--gold);">
            <b>Posted!</b> Your item is listed below.
          </div>`
        : ""
    }

    <div class="course-header">
      <div>
        <h1>Pass It On · ${course.code}</h1>
        <p class="muted">Used copies, notes, and lend/sell offers from BC students.</p>
      </div>
      <a class="btn btn-dark" href="index.html?page=passiton&course=${course.id}">+ Post an item</a>
    </div>

    <div class="tabs" role="tablist">
      <a class="tab" href="index.html?course=${course.id}">Required Materials</a>
      <span class="tab on">Pass It On (${course.passItOn})</span>
      <a class="tab" href="index.html?course=${course.id}&tab=notes">Notes (${course.notes})</a>
      <a class="tab" href="https://canvas.bc.edu" target="_blank" rel="noopener">Canvas Discussion ↗</a>
    </div>

    <div class="listings-box">
      <b>${rows.length} listing${rows.length === 1 ? "" : "s"}</b>
      ${
        rows.length === 0
          ? `<p class="muted" style="margin-top:10px;">No items yet. Be the first to pass one on.</p>`
          : rows
              .map(
                ({ title, listing, href }) => `
        <div class="listing-row">
          <div class="listing-seller">
            ${listing.seller}
            ${listing.posted ? `<div class="tag" style="margin-top:4px;">Just posted</div>` : ""}
          </div>
          <div class="listing-detail">
            <div><b>${listing.price}</b> · ${listing.detail}</div>
            <div class="muted" style="margin-top:2px;">${title}</div>
          </div>
          <a class="btn btn-outline" href="${href}">View</a>
        </div>`
              )
              .join("")
      }
    </div>`;
}
