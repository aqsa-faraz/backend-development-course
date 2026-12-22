require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");
const mongoose = require("mongoose");
const Message = require("./models/Message");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(path.join(__dirname, "public")));

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/socketChat";

mongoose
    .connect(MONGO_URI)
    .then(() => console.log("Connected to MongoDB"))
    .catch((err) => console.error("MongoDB connection error:", err.message));

const users = new Map();

function updateUsers() {
    io.emit("onlineUsers", [...users.values()]);
}

io.on("connection", (socket) => {
    console.log("Connected:", socket.id);

    // Join Room & Load Room-Specific Chat History
    socket.on("joinRoom", async (data) => {
        if (!data || typeof data.username !== "string") return;

        const username = data.username.trim().slice(0, 30);
        const room = data.room;

        if (!username) return;
        if (!["Class A", "Class B"].includes(room)) return;

        const oldUser = users.get(socket.id);

        if (oldUser) {
            socket.leave(oldUser.room);

            socket.to(oldUser.room).emit(
                "notification",
                `${oldUser.username} left the room`
            );
        }

        socket.join(room);

        users.set(socket.id, {
            username,
            room
        });

        socket.emit("joined", room);

        try {
            // Retrieve previous messages for ONLY this room in chronological order
            const history = await Message.find({ room }).sort({ createdAt: 1 }).lean();
            socket.emit("chatHistory", history);
        } catch (err) {
            console.error("Error retrieving chat history:", err.message);
        }

        io.to(room).emit(
            "notification",
            `${username} joined the room`
        );

        updateUsers();
    });

    // Live Chat & Save Message to Database
    socket.on("chatMessage", async (message) => {
        const user = users.get(socket.id);

        if (!user || typeof message !== "string") return;

        message = message.trim().slice(0, 500);
        if (!message) return;

        const now = new Date();
        const date = now.toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
        const time = now.toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit"
        });

        try {
            const savedMessage = await Message.create({
                username: user.username,
                message: message,
                room: user.room,
                date: date,
                time: time
            });

            io.to(user.room).emit("chatMessage", {
                username: savedMessage.username,
                message: savedMessage.message,
                room: savedMessage.room,
                date: savedMessage.date,
                time: savedMessage.time
            });
        } catch (err) {
            console.error("Error saving message:", err.message);
        }
    });

    // Clear Chat History for Current Room
    socket.on("clearChat", async () => {
        const user = users.get(socket.id);
        if (!user) return;

        try {
            await Message.deleteMany({ room: user.room });
            io.to(user.room).emit("clearChat");
            io.to(user.room).emit(
                "notification",
                `${user.username} cleared the chat history`
            );
        } catch (err) {
            console.error("Error clearing chat history:", err.message);
        }
    });

    // Disconnect
    socket.on("disconnect", () => {
        const user = users.get(socket.id);

        if (user) {
            users.delete(socket.id);

            io.to(user.room).emit(
                "notification",
                `${user.username} went offline`
            );

            updateUsers();
        }

        console.log("Disconnected:", socket.id);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
});
