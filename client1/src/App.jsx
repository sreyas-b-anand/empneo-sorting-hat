import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import * as XLSX from "xlsx";

const SOCKET_URL = "http://localhost:5000";
let socket = null;

const App = () => {
  const [connected, setConnected] = useState(false);
  const [track, setTrack] = useState("");
  const [name, setName] = useState("");
  const [data, setData] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);

  // Load Excel from public folder
  useEffect(() => {
    fetch("/book1.xlsx")
      .then((res) => res.arrayBuffer())
      .then((ab) => {
        const workbook = XLSX.read(ab, { type: "array" });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const json = XLSX.utils.sheet_to_json(sheet);
        setData(json);
      });
  }, []);

  // Connect to socket
  useEffect(() => {
    socket = io(SOCKET_URL);
    socket.on("connect", () => {
      console.log("Connected to server");
      setConnected(true);
    });
    socket.on("connect_error", (err) => {
      console.error("Connection failed:", err.message);
      setConnected(false);
    });
  }, []);

  useEffect(() => {
    const filtered = data.filter((entry) => entry.Track === track);
    setFilteredStudents(filtered);
    setName("");
  }, [track, data]);

  const handleSubmit = () => {
    if (socket && socket.connected && name && track) {
      socket.emit("sort-begins", { name, track });
      console.log("Sent to server:", { name, track });
    }
  };

  const uniqueTracks = [...new Set(data.map((d) => d.Track))];

  return (
    <div className="w-screen h-screen p-3 bg-gradient-to-br from-purple-900 via-indigo-900 to-black flex items-center justify-center">
      <div className="p-6 bg-white rounded-2xl shadow-2xl text-center space-y-4 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800">Client 1 - Sort</h1>
        <p className="text-gray-600">Select Track and Student</p>

        <div className="space-y-2">
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="w-full p-2 border rounded-lg"
          >
            <option value="">Select Track</option>
            {uniqueTracks.map((t, i) => (
              <option key={i} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-2 border rounded-lg"
            disabled={!track}
          >
            <option value="">Select Student</option>
            {filteredStudents.map((s, i) => (
              <option key={i} value={s.Name}>
                {s.Name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!track || !name}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50"
        >
          Trigger Sorting
        </button>

        {connected && (
          <div className="text-green-600 font-medium mt-2">Connected</div>
        )}
      </div>
    </div>
  );
};

export default App;
