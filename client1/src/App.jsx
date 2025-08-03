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
  const [unfiltered, setUnfiltered] = useState([]);
  const [scoreTrack, setScoreTrack] = useState("");
  const [scoreName, setScoreName] = useState("");
  const [score, setScore] = useState(0);
  const fetchStudents = async () => {
    const { data: s_data, error } = await supabase.from("students").select("*");

    console.log(s_data);
    if (error) console.error("Error fetching students:", error);
    else {
      setData(s_data);
      setUnfiltered(s_data);
    }
  };
  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    socket = io(SOCKET_URL, {
      transports: ["websocket"],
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

  const handleSubmit = async () => {
    if (socket && socket.connected && name && track) {
      socket.emit("sort-begins", { name, track });
      setData((prev) =>
        prev.map((student) =>
          student.name === name && student.track === track
            ? { ...student, is_sorted: true }
            : student
        )
      );
      setName("");
    }
  };

  const handleScoreSubmit = async () => {
    const target = unfiltered.find(
      (s) => s.name === scoreName && s.track === scoreTrack
    );
    if (!target) {
      alert("Student not found");
      return;
    }
    console.log(target);

    const currentScore = target.score || 0; // handle null or undefined
    console.log(currentScore);
    const newScore = parseInt(score) || 0;
    const total = currentScore + newScore;
    const { error } = await supabase
      .from("students")
      .update({ score: total })
      .eq("id", target.id);

    if (error) alert("Error updating score");
    else {
      alert("Score added!");
      fetchStudents();
    }
  };

  const uniqueTracks = [...new Set(data.map((d) => d.track))];

  const filteredNames = (trackKey) =>
    data.filter((s) => s.track === trackKey && !s.is_sorted).map((s) => s.name);

  const filteredStudentsOnTrack = (trackKey) => {
    const seen = new Set();
    return unfiltered
      .filter((s) => s.track === trackKey)
      .filter((s) => {
        if (seen.has(s.name)) return false;
        seen.add(s.name);
        return true;
      });
  };

  return (
    <div className="w-screen h-screen p-3 bg-gradient-to-br from-yellow-100 via-pink-100 to-purple-200 flex items-center justify-center gap-4 flex-wrap ">
      {/* Left: Sorting */}
      <div className="p-6 bg-white rounded-2xl shadow-xl space-y-4">
        <h1 className="text-xl font-bold text-gray-800">🎩 Sorting Trigger</h1>
        <p className="text-gray-600">
          Select a track and student to trigger sorting.
        </p>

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
          {filteredNames(track).map((n, i) => (
            <option key={i} value={n}>
              {n}
            </option>
          ))}
        </select>

        <button
          onClick={handleSubmit}
          disabled={!track || !name}
          className="w-full px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50"
        >
          Trigger Sorting
        </button>

        {connected && (
          <div className="text-green-600 font-medium mt-2">🟢 Connected</div>
        )}
      </div>

      {/* Right: Score Updater */}
      <div className="p-6 bg-white rounded-2xl shadow-xl  space-y-4">
        <h1 className="text-xl font-bold text-gray-800">🏆 Score Input</h1>
        <p className="text-gray-600">Choose track & student to assign score.</p>

        <select
          value={scoreTrack}
          onChange={(e) => setScoreTrack(e.target.value)}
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
          value={scoreName}
          onChange={(e) => setScoreName(e.target.value)}
          className="w-full p-2 border rounded-lg"
          disabled={!scoreTrack}
        >
          <option value="">Select Student</option>

          {filteredStudentsOnTrack(scoreTrack).map((student) => (
            <option key={student.id} value={student.name}>
              {student.name}
            </option>
          ))}
        </select>

        <input
          type="number"
          className="w-full p-2 border rounded-lg"
          placeholder="Enter Score"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          disabled={!scoreName}
        />

        <button
          onClick={handleScoreSubmit}
          disabled={!scoreName || !scoreTrack}
          className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold transition-all disabled:opacity-50"
        >
          Save Score
        </button>
      </div>
    </div>
  );
};

export default App;
