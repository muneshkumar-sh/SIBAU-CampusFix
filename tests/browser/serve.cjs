const http = require('node:http');
const path = require('node:path');
const { readFile } = require('node:fs/promises');

const root = path.resolve(__dirname, '../..');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json',
    '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg' };

http.createServer(async (req, res) => {
    const pathname = new URL(req.url, 'http://localhost').pathname;
    const filename = path.resolve(root, '.' + pathname);
    if (!filename.startsWith(root + path.sep) || !types[path.extname(filename)]) {
        res.writeHead(404).end();
        return;
    }
    try {
        const body = await readFile(filename);
        res.writeHead(200, { 'Content-Type': types[path.extname(filename)] }).end(body);
    } catch {
        res.writeHead(404).end();
    }
}).listen(4175, '127.0.0.1');
