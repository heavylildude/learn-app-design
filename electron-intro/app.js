// Import required Electron modules and other dependencies
// app: Main Electron process controller
// BrowserWindow: Creates and manages application windows
// protocol: Handles custom URL schemes (like app://)
// path: Node.js module for handling file paths
// ejs: Embedded JavaScript templating engine for dynamic HTML
const { app, BrowserWindow, protocol } = require('electron');
const path = require('path');
const ejs = require('ejs');

// Register a custom protocol named 'app://' with special privileges
// This allows us to serve local files securely using our own URL scheme
// standard: Makes it behave like http/https
// secure: Ensures the protocol is secure
// supportFetchAPI: Allows the protocol to work with Fetch API
protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } }
]);

/**
 * Creates and configures the main application window
 * This function sets up all window properties and security settings
 */
function createWindow() {
  // Create a new browser window with specified dimensions and settings
  const mainWindow = new BrowserWindow({
    width: 900,          // Window width in pixels
    height: 650,         // Window height in pixels
    frame: true,         // Show standard window frame (title bar, borders)
    resizable: true,     // Allow user to resize the window
    autoHideMenuBar: true, // Hide the menu bar (File, Edit, etc.) for cleaner UI
    icon: path.join(__dirname, 'assets/icon/icon.ico'), // Set window icon
    webPreferences: {
      nodeIntegration: true,    // Enable Node.js integration in the renderer process
      contextIsolation: false   // Disable context isolation for direct Node access
      // Note: In production, contextIsolation should be true for better security
    }
  });

// Define the path to our EJS template file
  // EJS templates allow us to mix HTML with JavaScript for dynamic content
  const templatePath = path.join(__dirname, 'view/app.ejs');

  // Create a data object to pass to our template
  // This data will be available in the EJS template as variables
  const data = {
    title: "Custom Dashboard",  // Will be used as the page title
    user: "Developer"           // Will display the current user's name
  };

  // Render the EJS template with our data and load it into the window
  // This converts our template + data into standard HTML
  ejs.renderFile(templatePath, data, {}, (err, str) => {
    if (err) {
      console.error('EJS Rendering Error:', err);
      return; // Stop execution if there's an error
    }
    // Load the rendered HTML into the window as a data URL
    // This is a way to serve HTML content directly without a web server
    mainWindow.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(str));
  });
}

/**
 * Electron app lifecycle events
 * This section handles what happens when the app is ready
 */
app.whenReady().then(() => {
  // Register our custom 'app://' protocol handler
  // This allows us to serve local files using app:// URLs
  protocol.registerFileProtocol('app', (request, callback) => {
    // Extract the file path from the URL (removing the app:/// prefix)
    const url = request.url.replace('app:///', '');
    // Decode any URL-encoded characters in the path
    const decodedUrl = decodeURIComponent(url);
    // Normalize the path and send it back to Electron
    // This tells Electron where to find the actual file on disk
    callback({ path: path.normalize(`${__dirname}/${decodedUrl}`) });
  });

  // Create our main application window once everything is ready
  createWindow();
});

// Handle what happens when all windows are closed
// On macOS (darwin), apps typically stay running even when all windows are closed
// On other platforms (Windows, Linux), we quit the app when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
