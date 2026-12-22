# Real-Time Chat Application with Chat History

A real-time chat application built with **Node.js**, **Express**, **Socket.IO**, and **MongoDB**. Users can join rooms (`Class A` or `Class B`), chat in real time, see online users, and view previous room-specific chat history stored in MongoDB.

---

## Features

- **Room-Based Chat:** Join `Class A` or `Class B` with isolated messages for each room.
- **Real-Time Messaging:** Instant message delivery using Socket.IO.
- **Persistent Chat History:** Messages are saved in MongoDB with username, room, date, and time, and load automatically in chronological order upon joining.
- **Online Users & Notifications:** Live online user list and join/leave alerts.
- **Clear Chat:** Option to clear stored chat history for the current room.

---

## Tech Stack

- **Backend:** Node.js, Express.js, Socket.IO
- **Database:** MongoDB, Mongoose
- **Frontend:** HTML, CSS, JavaScript

---

## Setup & Installation

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory and add your MongoDB connection string:
```env
PORT=3000
MONGO_URI=mongodb://127.0.0.1:27017/socketChat
```
*(Replace `MONGO_URI` with your MongoDB Atlas connection string if using cloud MongoDB.)*

### 3. Run the Application
```bash
node server.js
```

Open your browser and go to:
```text
http://localhost:3000
```

---

## Database Schema (`Message`)

| Field | Type | Description |
| :--- | :--- | :--- |
| `username` | String | Name of the sender |
| `message` | String | Chat message content |
| `room` | String | Chat room (`Class A` or `Class B`) |
| `date` | String | Date the message was sent |
| `time` | String | Time the message was sent |
| `createdAt` | Date | Timestamp used for chronological sorting |

---

## How to Test

1. Open `http://localhost:3000` in multiple browser tabs.
2. Enter different usernames and join `Class A` or `Class B`.
3. Send messages and verify that each room only receives its own messages.
4. Refresh the page or restart the server (`node server.js`), rejoin a room, and confirm previous chat history loads automatically.
