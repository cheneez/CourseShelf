export default function renderNavbar(user) {
  return `
    <nav class="navbar">
      <a class="brand" href="index.html">BC CourseShelf</a>
      <form class="search-form" action="index.html" role="search">
        <input class="search" type="search" name="q" aria-label="Search courses and textbooks" placeholder="Search a course number, course name, or textbook…" required />
      </form>
      <a class="btn btn-light" href="index.html?page=passiton">+ Pass It On</a>
      <div class="avatar" aria-label="${user.name}">${user.initials}</div>
    </nav>`;
}
