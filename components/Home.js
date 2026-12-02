export default function renderHome(data, myPosts = [], impact = null, results = null) {
  const userImpact = impact || { helped: 4 };
  const courses = results || data.courses;

  return `
    <h1>Hi, ${data.user.name}</h1>
    <p class="muted">Find textbooks, notes, and study resources for your BC courses.</p>

    <form class="search-form home-search" action="index.html" role="search">
      <input class="search" type="search" name="q" aria-label="Search by course, professor, or textbook" placeholder="Search by course, professor, or textbook" required />
    </form>

    <div class="side-box" style="margin:16px 0;">
      <b>Your impact</b>
      <div style="margin-top:6px;">You've helped ${userImpact.helped} students</div>
    </div>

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
