const express = require('express');
const { Server } = require("socket.io")
const http = require('http');
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 1111;
const SECRET = "supersecretkey";

app.use(express.json());

const server = http.createServer(app)
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    },
    maxHttpBufferSize: 5e6
});

function generateToken(user) {
    return jwt.sign({ id: user.id, name: user.name }, SECRET, { expiresIn: "1h" });
}

let registeredUsers = [];

io.on("connection", (socket) => {
    console.log("User Connected" , socket.id)

    socket.on("registration", ({ username, password, profileImg}) => {

        const existingUser = registeredUsers.find(
            user => user.name === username
        );

        if (existingUser) {
            return socket.emit("registration-status", { status: 409, message: "User already registered"});
        }

        const newUser = {
            id: Date.now(),
            name: username,
            password: password,
            img: profileImg
        }

        registeredUsers.push(newUser)
        console.log(newUser)

        socket.emit("registration-status", {
            status: 201,
            message: "Registration successful",
            user: newUser
        });
    })


    socket.on("login", ({ username, password }) => {
        const user = registeredUsers.find(u => u.name === username && u.password === password);

        if (!user) {
            return socket.emit("login-status", { status: 404, message: "The username or password you entered is incorrect" });
        }

        const token = generateToken(user);
        socket.emit("login-status", { status: 200, user, token });
    })

    socket.on("verify-token", (token) => {
        try {
            const decoded = jwt.verify(token, SECRET);
            const user = registeredUsers.find((u) => u.id === decoded.id);
            if (user) {
                socket.emit("token-verified", { status: 200, user });
            } else {
                socket.emit("token-verified", { status: 404 });
            }
        } catch (err) {
            socket.emit("token-verified", { status: 401 });
        }
    });

    socket.on("update-profile-img", ({ id, profileImg }) => {
        const user = registeredUsers.find(u => u.id === id);
        if (!user) return;

        user.img = profileImg;

        socket.emit("profile-img-updated", { user });
    });

    socket.on("disconnect", () => {
        setTimeout(() => {
        console.log("User Disconnected" , socket.id)
        }, 5000);
    })
})

server.listen(PORT, () => {
    console.log(`Server-user running: http://localhost:${PORT}`);
});