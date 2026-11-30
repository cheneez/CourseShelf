export default function renderTextbook(course, book) {
  const listings = book.listings || [];
  const libraryFull =
    book.library?.full ||
    [book.library?.detail, book.library?.status].filter(Boolean).join(" · ");
  const bookstoreSummary =
    book.bookstore?.summary ||
    [book.bookstore?.new, book.bookstore?.rental].filter(Boolean).join(" · ");
  const bookstoreUrl = book.bookstore?.url || "https://www.bkstr.com/bostoncollegestore/home";
  const editionNote = book.editionNote || "";

  return `
    <div class="breadcrumb muted">
      <a href="index.html?course=${course.id}">${course.code}</a> ›
      <a href="index.html?course=${course.id}">Required Materials</a> › Textbook
    </div>

    <div class="textbook-header">
      <div class="book-cover book-cover-sm" aria-hidden="true"></div>
      <div class="textbook-info">
        <h1 class="textbook-title">${book.title}</h1>
        <div class="muted">${book.authors} · ${book.publisher} · required for all ${course.code} sections</div>
        ${editionNote ? `<div class="edition-note">${editionNote}</div>` : ""}
      </div>
      <button class="btn btn-outline notify-btn" type="button">♡ Notify me when a copy is posted</button>
    </div>

    <h2 class="section-title">Ways to get it · cheapest first</h2>

    <div class="get-row">
      <div class="get-label"><b>Library reserve</b></div>
      <div class="get-detail">${libraryFull}</div>
      <a class="btn btn-outline" href="https://www.bc.edu/libraries" target="_blank" rel="noopener">Get directions</a>
    </div>

    <div class="listings-box">
      <b>Used copies from BC students (${listings.length})</b>
      ${listings
        .map(
          (listing) => `
        <div class="listing-row">
          <div class="listing-seller">${listing.seller}</div>
          <div class="listing-detail"><b>${listing.price}</b> · ${listing.detail}</div>
          <button class="btn ${listing.primary ? "btn-dark" : "btn-outline"}" type="button">Request</button>
        </div>`
        )
        .join("")}
    </div>

    <div class="get-row">
      <div class="get-label"><b>BC Bookstore</b></div>
      <div class="get-detail">${bookstoreSummary}</div>
      <a class="btn btn-outline" href="${bookstoreUrl}" target="_blank" rel="noopener">Bookstore site ↗</a>
    </div>`;
}
