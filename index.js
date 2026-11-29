import renderNavbar from "./components/Navbar.js";
import renderHome from "./components/Home.js";

fetch("data.json")
  .then((response) => response.json())
  .then((data) => {
    document.querySelector("#navbar").innerHTML = renderNavbar(data.user);
    document.querySelector("#app").innerHTML = renderHome(data);
  });
