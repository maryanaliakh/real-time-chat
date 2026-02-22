# Real-time chat 
This project is a real-time chat application built with React and Node.js. I created it to practice working with WebSockets, state management, and building full-stack applications with multiple services.

The goal of the project is to allow users to join chat rooms, send and receive messages in real time, see who is online, and manage chat history per room. The frontend is served via Nginx, and Docker Compose is used to run all services easily.

## You can run the Project with Docker

### Step 1
```bash
git clone https://github.com/maryanaliakh/real-time-chat.git
```

### Step 2
```bash
docker compose up --build
```

### Step 3
Open in browser: http://localhost:3000