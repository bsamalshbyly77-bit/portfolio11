import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { readFile } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const server = createServer(async (req, res) => {
    try {
        if (req.url === '/') {
            const content = await readFile(join(__dirname, 'index.html'));
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(content);
        } else if (req.url === '/style.css') {
            const content = await readFile(join(__dirname, 'style.css'));
            res.writeHead(200, { 'Content-Type': 'text/css' });
            res.end(content);
        } else if (req.url === '/script.js') {
            const content = await readFile(join(__dirname, 'script.js'));
            res.writeHead(200, { 'Content-Type': 'text/javascript' });
            res.end(content);
        } else {
            res.writeHead(404);
            res.end();
        }
    } catch (error) {
        res.writeHead(500);
        res.end('Server error');
    }
});

const wss = new WebSocketServer({ server });
const clients = new Map();
let userCount = 0;

wss.on('connection', (ws) => {
    const userId = ++userCount;
    clients.set(ws, { id: userId, username: User ${userId} });

    ws.send(JSON.stringify({
        type: 'system',
message: مستخدم ${userId} انضم إلى الدردشة,
        userId: userId
    }));

    broadcast(JSON.stringify({
        type: 'user_joined',
        userId: userId,
        username: User${userId},
        message: User${userId} انضم إلى الدردشة,
        userCount: clients.size
    }), ws);

    ws.on('message', (data) => {
        try {
            const message = JSON.parse(data);
            const user = clients.get(ws);

            if (message.type === 'chat') {
                const chatMessage = {
                    type: 'chat',
                    userId: user.id,
                    username: user.username,
                    message: message.message,
                    timestamp: new Date().toLocaleTimeString()
                };
                broadcast(JSON.stringify(chatMessage));
            } else if (message.type === 'username_change') {
                const oldUsername = user.username;
                user.username = message.newUsername;
                broadcast(JSON.stringify({
                    type: 'username_changed',
                    userId: user.id,
                    oldUsername: oldUsername,
                    newUsername: user.username,
                    message: ${oldUsername} غير اسمه إلى ${user.username}
                }));
            }
        } catch (error) {
            console.error('Error parsing message:', error);
        }
    });

    ws.on('close', () => {
        const user = clients.get(ws);
        clients.delete(ws);
        broadcast(JSON.stringify({
            type: 'user_left',
            userId: user.id,
            username: user.username,
            message: ${user.username} غادر الدردشة,
            userCount: clients.size
        }));
    });

    ws.on('error', (error) => {
        console.error('WebSocket error:', error);
    });
});

function broadcast(data, excludeWs = null) {
    clients.forEach((user, ws) => {
        if (ws !== excludeWs && ws.readyState === ws.OPEN) {
            ws.send(data);
        }
    });
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(Server running on http://localhost:${PORT});
});