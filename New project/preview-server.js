const http = require("http");
const fs = require("fs");
const path = require("path");

const port = process.env.PORT || 6060;
const previewFile = path.join(__dirname, "preview", "index.html");

const server = http.createServer((_req, res) => {
  fs.readFile(previewFile, "utf8", (error, html) => {
    if (error) {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Unable to load preview.");
      return;
    }

    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  });
});

server.listen(port, () => {
  console.log(`Preview running on http://localhost:${port}`);
});
