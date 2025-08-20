const express = require("express");
const app = express();
const PORT = 3000;

// Set EJS as view engine
app.set("view engine", "ejs");

// Serve static files (optional)
app.use(express.static("public"));

// Home route
app.get("/", (req, res) => {
  const data = {
    title: "Home Page",
    message: "Welcome to our EJS Server-Side Rendered Website!",
    items: ["Node.js", "EJS", "Express"]
  };
  res.render("index", data);
});

// About route
app.get("/about", (req, res) => {
  res.render("about", { title: "About Us", message: "This is the about page." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
