require("dotenv").config();
const express = require("express");
const CORS = require("cors");
const { createServer } = require("node:http");
const { Server } = require("socket.io");
const morgan = require("morgan");
const { sortStudent } = require("./sort");
const app = express();
app.use(express.json());
app.set("trust proxy", 1);

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: [process.env.CORS_ORIGIN_URL_1, process.env.CORS_ORIGIN_URL_2],
    methods: ["GET", "POST"],
    credentials: true,
  },
});
app.use(
  CORS({
    origin: ["*" ,process.env.CORS_ORIGIN_URL_1, process.env.CORS_ORIGIN_URL_2],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(morgan("dev"));
app.get("/ping", (req, res) => {
  res.status(200).send("pong");
});

io.on("connection", (socket) => {
  console.log("a user connected", socket.id);
  socket.on("sort-begins", async ({ name, track }) => {
    console.log("sorting begins , server", name, track);

    const house = await sortStudent(name, track);
    console.log("result", house);
    io.emit("result", house);
  });
});

server.listen(process.env.PORT || 5000, () => {
  console.log("server running ");
});
