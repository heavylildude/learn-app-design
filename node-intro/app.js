const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const port = 8888;

// Global data
const names = ["Chris", "John"];

// Middleware: Functions that run on EVERY request, like bouncers for your server.
// They can:
//   - Modify the request/response (e.g., add headers, log data)
//   - Serve static files (CSS, JS, images)
//   - Block requests (e.g., authentication)
//   - Call the next middleware in the chain with `next()`
// Example: `express.static` serves files from the `assets` folder automatically.
//           The logger below prints every request to the console.
app.use(express.static(path.join(__dirname, 'assets')));
app.use((req, res, next) => {
  // Spits out the action in ejs into node console in terminal
  console.log(`${req.method} ${req.url}`);
  next();
});

// Views: Virtualised HTML templates that act like they’re in the root of your site.
//   - Stored in `views/` (a subfolder), but `res.render('index')` makes it appear as `/index`.
//   - This is a security feature: Express locks template rendering to the `views/` folder only.
//     Without this, hackers could request `../../../etc/passwd` and access system files.
//   - Static files (e.g., `/global.css`) are served from `assets/` but appear at the root `/`.
//     This keeps URLs clean (no `/assets/global.css`) and prevents path traversal attacks.
// Example: `views/index.ejs` loops through `names` to create links, but the browser sees it as `http://localhost:8888/`.
const viewsDir = path.join(__dirname, 'views'); // this says: the variable viewsDir is the directory of current directory of this app.js resides, joined with views == ./views/
if (!fs.existsSync(viewsDir)) {
  fs.mkdirSync(viewsDir); // if views directory is none existence, make directory views/ in this directory
}

// View Engine: The tool that converts templates (like `.ejs`) into HTML.
// EJS (Embedded JavaScript) lets you write HTML with JS snippets inside `<% %>` tags.
// Example: `<%= name %>` outputs the value of `name` into the HTML.
// Without a view engine, you’d have to write raw HTML strings in your routes (messy as hell).
app.set('view engine', 'ejs');
app.set('views', viewsDir);

// Routes: Define how the server responds to specific URLs (e.g., `/` or `/two`).
// Each route is a function that takes:
//   - `req` (request): Contains data sent by the browser (e.g., query params, form data).
//   - `res` (response): Sends data back to the browser.
// Example: `app.get('/two', ...)` handles GET requests to `/two?name=Chris`.
// `res.render` processes a template (e.g., `two.ejs`) and sends the HTML.
// `res.send` sends raw data (e.g., `res.send('Hello')`), but `res.render` is cleaner for HTML.
app.get('/', (req, res) => {
  res.render('index', { names });
});

app.get('/two', (req, res) => {
  const name = req.query.name || 'no name';
  res.render('two', { name });
});

// Start Server: `app.listen` tells Express to start a server on the given port.
// When you run `node app.js`, this line:
//   - Opens a port (e.g., 8888) on your machine.
//   - Listens for HTTP requests (e.g., from a browser or Postman).
//   - Executes the callback (e.g., logs "Server running...") once the server is ready.
// Without this, your app would run but never accept connections.
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});