const express = require("express");
const CORS = require("cors");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
const morgan = require("morgan");
const app = express();
app.use(express.json());
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:5173", "http://localhost:3000"],
    methods: ["GET", "POST"],
    credentials: true,
  },
});
app.use(
  CORS({
    origin: "http://localhost:5173",
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(morgan("dev"));

io.on("connection", (socket) => {
  console.log("a user connected", socket.id);
  socket.on("sort-begins", (socket) => {
    console.log("sorting begins , server");
    let message = "Gryffindor";
    io.emit("result", message);
  });
});

server.listen(5000, () => {
  console.log("server running at http://localhost:5000");
});
