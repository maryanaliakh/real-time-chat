const express = require('express');
const { Server } = require("socket.io")
const http = require('http');
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");

const app = express();
const PORT = process.env.PORT || 1111;
const SECRET = process.env.JWT_SECRET;

if (!SECRET) {
    throw new Error("JWT_SECRET is required");
}

app.use(express.json());

const server = http.createServer(app)
const io = new Server(server, {
    cors: {
        origin: (process.env.FRONTEND_URL || "http://localhost:3000,http://localhost:5173").split(",").map(url => url.trim()),
        methods: ["GET", "POST"]
    },
    maxHttpBufferSize: 5e6
});

function generateToken(user) {
    return jwt.sign({ id: user.id, name: user.name }, SECRET, { expiresIn: "1h" });
}

let registeredUsers = [];

function publicUser(user) {
    const { password, ...safeUser } = user;
    return safeUser;
}

io.on("connection", (socket) => {
    console.log("User Connected" , socket.id)

    socket.on("registration", (data) => {
        const { username, password, profileImg } = data || {};

        if (
            typeof username !== "string" ||
            username.trim().length < 3 ||
            username.length > 30 ||
            typeof password !== "string" ||
            password.length < 8 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return socket.emit("registration-status", {
                status: 400,
                message: "Invalid username or password"
            });
        }

        const existingUser = registeredUsers.find(
            user => user.name === username
        );

        if (existingUser) {
            return socket.emit("registration-status", { status: 409, message: "User already registered"});
        }

        const newUser = {
            id: Date.now(),
            name: username,
            password: bcrypt.hashSync(password, 12),
            img: profileImg
        }

        registeredUsers.push(newUser)
        

        socket.emit("registration-status", {
            status: 201,
            message: "Registration successful",
            user: publicUser(newUser)
        });
    })


    socket.on("login", (data) => {
        const { username, password } = data || {};

        if (
            typeof username !== "string" ||
            typeof password !== "string" ||
            username.length > 30 ||
            Buffer.byteLength(password, "utf8") > 72
        ) {
            return socket.emit("login-status", {
                status: 400,
                message: "Invalid credentials"
            });
        }
        const user = registeredUsers.find(u => u.name === username && bcrypt.compareSync(password, u.password));

        if (!user) {
            return socket.emit("login-status", { status: 404, message: "The username or password you entered is incorrect" });
        }

        const token = generateToken(user);
        socket.emit("login-status", { status: 200, user: publicUser(user), token });
    })

    socket.on("verify-token", (token) => {
        try {
            const decoded = jwt.verify(token, SECRET);
            const user = registeredUsers.find((u) => u.id === decoded.id);
            if (user) {
                socket.emit("token-verified", { status: 200, user: publicUser(user) });
            } else {
                socket.emit("token-verified", { status: 404 });
            }
        } catch (err) {
            socket.emit("token-verified", { status: 401 });
        }
    });

    socket.on("update-profile-img", (data) => {
        if (!data || typeof data.token !== "string") return;

        let decoded;

        try {
            decoded = jwt.verify(data.token, SECRET, {
                algorithms: ["HS256"]
            });
        } catch {
            return;
        }

        const { profileImg } = data;

        if (
            typeof profileImg !== "string" ||
            profileImg.length > 2800000 ||
            !/^data:image\/(png|jpeg|webp);base64,/.test(profileImg)
        ) return;

        const user = registeredUsers.find(u => u.id === decoded.id);
        if (!user) return;

        user.img = profileImg;

        socket.emit("profile-img-updated", { user: publicUser(user) });
    });

    socket.on("disconnect", () => {
        setTimeout(() => {
        console.log("User Disconnected" , socket.id)
        }, 5000);
    })
})

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server-user running: http://localhost:${PORT}`);
});