const socket = io();

const messages = document.getElementById("messages");
const status = document.getElementById("status");

let currentUser = null;

// Helper to render a single message with date & time
function renderMessage(data) {
    const div = document.createElement("div");
    div.className = "message-item";

    const header = document.createElement("div");
    header.className = "message-header";

    const userSpan = document.createElement("strong");
    userSpan.textContent = data.username;

    const timeSpan = document.createElement("span");
    timeSpan.className = "timestamp";
    timeSpan.textContent = `${data.date} • ${data.time}`;

    header.appendChild(userSpan);
    header.appendChild(timeSpan);

    const body = document.createElement("p");
    body.className = "message-text";
    body.textContent = data.message;

    div.appendChild(header);
    div.appendChild(body);

    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
}

// Helper to render system notifications
function renderNotification(text) {
    const p = document.createElement("p");
    p.className = "notification";
    p.textContent = text;
    messages.appendChild(p);
    messages.scrollTop = messages.scrollHeight;
}

// Join Room
function joinRoom() {
    const username = document.getElementById("username").value.trim();
    const room = document.getElementById("room").value;

    if (!username) {
        alert("Enter your name");
        return;
    }

    currentUser = { username, room };
    socket.emit("joinRoom", currentUser);
}

// Connection
socket.on("connect", () => {
    status.textContent = "Connected";

    if (currentUser) {
        socket.emit("joinRoom", currentUser);
    }
});

socket.on("disconnect", () => {
    status.textContent = "Disconnected";
});

// Room joined
socket.on("joined", (room) => {
    messages.replaceChildren();
    status.textContent = "Joined: " + room;
});

// Receive Previous Chat History
socket.on("chatHistory", (history) => {
    if (history.length > 0) {
        renderNotification("--- Previous Chat History ---");
        history.forEach((msg) => renderMessage(msg));
        renderNotification("--- Live Chat ---");
    }
});

// Send Message
document.getElementById("chatForm").addEventListener("submit", (event) => {
    event.preventDefault();

    const input = document.getElementById("message");
    const message = input.value.trim();

    if (!currentUser || !socket.connected) {
        alert("Connect and join a room first");
        return;
    }

    if (message) {
        socket.emit("chatMessage", message);
        input.value = "";
    }
});

// Receive Live Message
socket.on("chatMessage", (data) => {
    renderMessage(data);
});

// Notifications
socket.on("notification", (message) => {
    renderNotification(message);
});

// Online Users
socket.on("onlineUsers", (users) => {
    const list = document.getElementById("users");
    list.replaceChildren();

    users.forEach((user) => {
        const li = document.createElement("li");
        li.textContent = `🟢 ${user.username} (${user.room})`;
        list.appendChild(li);
    });
});

// Clear Chat History
document.getElementById("clearChat").addEventListener("click", () => {
    if (!currentUser || !socket.connected) {
        alert("Connect and join a room first");
        return;
    }

    const confirmClear = confirm(
        `Are you sure you want to clear all chat history for ${currentUser.room}?`
    );

    if (confirmClear) {
        socket.emit("clearChat");
    }
});

socket.on("clearChat", () => {
    messages.replaceChildren();
});
