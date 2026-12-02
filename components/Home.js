export default function renderHome(data, myPosts = [], impact = null, results = null, alerts = []) {
  const userImpact = impact || { helped: 4 };
  const courses = results || data.courses;

  return `
    <h1>Hi, ${data.user.name}</h1>
    <p class="muted">Find textbooks, notes, and study resources for your BC courses.</p>

    <div class="side-box" style="margin:16px 0;">
      <b>Your impact</b>
      <div style="margin-top:6px;">You've helped ${userImpact.helped} students</div>
    </div>

    ${
      results || alerts.length === 0
        ? ""
        : `<h2 class="section-title">Wishlist</h2>
          <p class="muted" style="margin-top:-4px;">Books you asked to be notified about.</p>
          <div class="listings-box" style="margin-top:14px;">
            <b>${alerts.length} book${alerts.length === 1 ? "" : "s"} on your wishlist${
              alerts.filter((alert) => alert.posted.length).length
                ? ` · ${alerts.filter((alert) => alert.posted.length).length} with a new copy`
                : ""
            }</b>
            ${alerts
              .map(
                (alert) => `
              <div class="listing-row">
                <div class="listing-seller">
                  <b>${alert.courseCode}</b>
                  <div class="muted" style="margin-top:2px;">${alert.courseTitle}</div>
                </div>
                <div class="listing-detail">
                  <div>${alert.title}</div>
                  ${
                    alert.posted.length
                      ? `<div class="wish-match"><b>${alert.posted.length} copy just posted</b> · ${alert.cheapest} from ${alert.posted[0].seller}</div>`
                      : `<div class="muted" style="margin-top:2px;">${
                          alert.listings.length
                            ? `${alert.listings.length} listing${alert.listings.length === 1 ? "" : "s"} · from ${alert.cheapest}`
                            : "No copies posted yet"
                        }</div>`
                  }
                </div>
                <div class="post-actions">
                  <a class="btn btn-outline" href="index.html?course=${alert.courseId}&book=${alert.bookId}">View listing</a>
                  <button class="btn btn-dark remove-wish" type="button" data-course-id="${alert.courseId}" data-book-id="${alert.bookId}">Remove</button>
                </div>
              </div>`
              )
              .join("")}
          </div>`
    }

    <h2 class="section-title">${results ? "Search results" : `Your courses · ${data.term}`}</h2>
    ${
      results
        ? `<p class="muted">${
            courses.length === 0 ? "No matches." : `${courses.length} courses found.`
          } <a href="index.html">Clear search</a></p>`
        : ""
    }
    <div class="course-grid">
      ${courses
        .map(
          (course) => `
        <a class="course-card" href="index.html?course=${course.id}">
          <strong>${course.code}</strong>
          <div>${course.title}</div>
          <div class="muted">${course.professor}</div>
          <div class="muted" style="margin-top:8px;">${course.books} required book${course.books === 1 ? "" : "s"} · ${course.notes} notes</div>
        </a>`
        )
        .join("")}
    </div>

    <h2 class="section-title">Your Posts</h2>
    <p class="muted" style="margin-top:-4px;">Manage textbooks and materials you’ve listed for other students.</p>

    ${
      myPosts.length === 0
        ? `<div class="side-box dashed" style="margin-top:14px;">
            <b>No posts yet</b>
          </div>`
        : `<div class="listings-box" style="margin-top:14px;">
            <b>${myPosts.length} active post${myPosts.length === 1 ? "" : "s"}</b>
            ${myPosts
              .map(
                (post) => `
              <div class="listing-row" data-post-id="${post.id}">
                <div class="listing-seller">
                  <b>${post.courseCode}</b>
                  <div class="muted" style="margin-top:2px;">${post.seller}</div>
                </div>
                <div class="listing-detail">
                  <div><b>${post.price}</b> · ${post.bookTitle}</div>
                  <div class="muted" style="margin-top:2px;">${post.detail}</div>
                </div>
                <div class="post-actions">
                  <a class="btn btn-outline" href="${
                    post.isFile
                      ? `index.html?course=${post.courseId}&note=${post.id}`
                      : `index.html?course=${post.courseId}&book=${post.itemId}`
                  }">View</a>
                  <button class="btn btn-dark delete-post" type="button" data-post-id="${post.id}">Remove</button>
                </div>
              </div>`
              )
              .join("")}
          </div>`
    }`;
}
