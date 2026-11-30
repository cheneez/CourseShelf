export default function renderNavbar(user) {
  return `
    <nav class="navbar">
      <a class="brand" href="index.html">BC CourseShelf</a>
      <input class="search" type="search" placeholder="Search a course number, course name, or textbook…" />
      <a class="btn btn-light" href="index.html?page=passiton">+ Pass It On</a>
      <div class="avatar" aria-label="${user.name}">${user.initials}</div>
    </nav>`;
}
