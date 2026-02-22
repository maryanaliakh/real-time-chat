const express = require('express');
const { Server } = require("socket.io");
const http = require('http');
const app = express();
const PORT = 2222;


app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    },
    maxHttpBufferSize: 5e6
});

let onlineUsers = [];

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    socket.on("join-room", (currentUser) => {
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
        io.to(messageData.room).emit("receive-message", messageData);
    });

    socket.on("leave-room", ({ room, id }) => {
        onlineUsers = onlineUsers.map(u => {
            if (u.id === id && u.room === room) {
                return { ...u, room: null };
            }
            return u;
        });

        const onlineUsersInRoom = onlineUsers.filter(u => u.room === room);
        io.to(room).emit("online-users", onlineUsersInRoom);
    });

    socket.on("get-available-rooms", () => {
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

server.listen(PORT,  () => {
    console.log(`Server-user running: http://localhost:${PORT}`);
});