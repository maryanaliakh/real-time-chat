const express = require('express');
const { Server } = require("socket.io");
const http = require('http');
const jwt = require("jsonwebtoken");

const SECRET = process.env.JWT_SECRET;

if (!SECRET) {
    throw new Error("JWT_SECRET is required");
}

function verifyToken(token) {
    try {
        return jwt.verify(token, SECRET, {
            algorithms: ["HS256"]
        });
    } catch {
        return null;
    }
}
const app = express();
const PORT = process.env.PORT || 2222;


app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: (process.env.FRONTEND_URL || "http://localhost:3000,http://localhost:5173").split(",").map(url => url.trim()),
        methods: ["GET", "POST"]
    },
    maxHttpBufferSize: 5e6
});

let onlineUsers = [];

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    socket.on("join-room", (currentUser) => {
        if (!currentUser) return;

        const user = verifyToken(currentUser.token);
        if (!user) return;

        if (
            typeof currentUser.room !== "string" ||
            !currentUser.room.trim() ||
            currentUser.room.length > 100
        ) return;

        currentUser.id = user.id;
        currentUser.name = user.name;

        for (const room of socket.rooms) {
            if (room !== socket.id) socket.leave(room);
        }

        socket.data.userId = user.id;
        socket.join(currentUser.room);


        const exists = onlineUsers.some(
            u => u.id === currentUser.id
        );

        if (!exists) {
            onlineUsers.push({
                socketIdRoom: socket.id,
                id: currentUser.id,
                name: currentUser.name,
                img: currentUser.img,
                room: currentUser.room
            });
        } else {
            onlineUsers = onlineUsers.map(u => {
                if (u.id === currentUser.id) {
                    return {...u, room: currentUser.room, socketIdRoom: socket.id};
                }
                return u;
            });
         }

        const check = onlineUsers.some(
            u => u.id === currentUser.id
        );

        if(check) {
            socket.emit("join-room-status", {status: 200})
        } else {
            socket.emit("join-room-status", {status: 404})
        }

        const onlineUsersInRoom = onlineUsers.filter(
            u => u.room === currentUser.room
        );

        io.to(currentUser.room).emit("online-users", onlineUsersInRoom);
    });

    socket.on("send-message", (messageData) => {
        if (!messageData) return;

        const user = verifyToken(messageData.token);
        if (!user || socket.data.userId !== user.id) return;
        if (!socket.rooms.has(messageData.room)) return;

        if (
            typeof messageData.message !== "string" ||
            !messageData.message.trim() ||
            messageData.message.length > 2000
        ) return;

        const now = Date.now();

        if (now - (socket.data.lastMessage || 0) < 500) return;

        socket.data.lastMessage = now;

        const profile = onlineUsers.find(
            u => u.id === user.id && u.socketIdRoom === socket.id
        );

        if (!profile) return;

        io.to(messageData.room).emit("receive-message", {
            room: messageData.room,
            userId: user.id,
            name: user.name,
            img: profile.img,
            message: messageData.message.trim(),
            time: new Date().toLocaleTimeString("en-GB", {
                hour: "2-digit",
                minute: "2-digit"
            })
        });
    });

    socket.on("leave-room", (data) => {
        if (!data) return;

        const user = verifyToken(data.token);
        if (!user || socket.data.userId !== user.id) return;

        const { room } = data;
        const id = user.id;

        if (!socket.rooms.has(room)) return;
        socket.leave(room);
        onlineUsers = onlineUsers.map(u => {
            if (u.id === id && u.room === room) {
                return { ...u, room: null };
            }
            return u;
        });

        const onlineUsersInRoom = onlineUsers.filter(u => u.room === room);
        io.to(room).emit("online-users", onlineUsersInRoom);
    });

    socket.on("get-available-rooms", (data) => {
        if (!data || !verifyToken(data.token)) return;
        const rooms = [...new Set(onlineUsers.map(u => u.room).filter(Boolean))];
        socket.emit("available-rooms", rooms);
    });

    socket.on("disconnect", () => {
        const user = onlineUsers.find(u => u.socketIdRoom === socket.id);

        onlineUsers = onlineUsers.filter(
            u => u.socketIdRoom !== socket.id
        );

        if (user) {
            const roomUsers = onlineUsers.filter(
                u => u.room === user.room
            );

            io.to(user.room).emit("online-users", roomUsers);
        }

        console.log("Disconnected:", socket.id);
    });
});

server.listen(PORT, "0.0.0.0",  () => {
    console.log(`Server-chat running: http://localhost:${PORT}`);
});