const fs = require("fs");
const path = require("path");

// Define the folder path where the CSS files are located
const folderPath = "./assets";

// Function to delete all non-.min.css files in the folder
function deleteNonMinCSSFiles(folderPath) {
  console.log(`\n\nMinifying CSS`);
  fs.readdir(folderPath, (err, files) => {
    if (err) {
      console.error("Error reading directory:", err);
      return;
    }

    files.forEach((file) => {
      const filePath = path.join(folderPath, file);

      // Check if the file is a .css file but not a .min.css file
      if (file.endsWith(".css") && !file.endsWith(".min.css")) {
        fs.unlink(filePath, (err) => {
          if (err) {
            console.error(`Error deleting file ${file}:`, err);
          }
        });
      }
    });
  });
  console.log(`All CSS Minified\n`);
}

// Call the function
deleteNonMinCSSFiles(folderPath);
