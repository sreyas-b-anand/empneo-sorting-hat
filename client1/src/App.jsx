import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { supabase } from "./supabase/supabase";

const SOCKET_URL = import.meta.env.VITE_BACKEND_URL;
let socket = null;

const App = () => {
  const [connected, setConnected] = useState(false);
  const [track, setTrack] = useState("");
  const [name, setName] = useState("");
  const [data, setData] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  
  // Load from Supabase
  useEffect(() => {
    const fetchStudents = async () => {
      const { data, error } = await supabase.from("students").select("*");
      if (error) console.error("Error fetching students:", error);
      else setData(data);
      //console.log(data);
    };
    fetchStudents();
  }, []);

  useEffect(() => {
    socket = io(SOCKET_URL, {
      transports: ["websocket"], // ensure WS is prioritized
      withCredentials: true,
    });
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
    const filtered = data.filter(
      (entry) => entry.track === track && !entry.is_sorted
    );
    setFilteredStudents(filtered);
    setName("");
  }, [track, data]);

 const handleSubmit = async () => {
  if (socket && socket.connected && name && track) {
    socket.emit("sort-begins", { name, track });
    console.log("Sent to server:", { name, track });

    // Update local data (simulate that this student is now sorted)
    setData((prev) =>
      prev.map((student) =>
        student.name === name && student.track === track
          ? { ...student, is_sorted: true }
          : student
      )
    );

    // Clear name selection
    setName("");
  }
};


  const uniqueTracks = [...new Set(data.map((d) => d.track))];

  return (
    <div className="w-screen h-screen p-3 bg-gradient-to-br from-yellow-100 via-pink-100 to-purple-200 flex items-center justify-center">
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
              <option key={i} value={s.name}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={handleSubmit}
          disabled={!track || !name}
          className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50"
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
