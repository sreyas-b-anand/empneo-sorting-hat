import { useEffect, useState } from "react";
import { io } from "socket.io-client";

let socket = null;

const SOCKET_URL = "http://localhost:5000";

const App = () => {
  const [connected, setConnected] = useState(false);
  useEffect(() => {
    socket = io(SOCKET_URL);
    socket.on("connect", () => {
      console.log("Connection success");
      setConnected(true);
    });
    socket.on("connect_error", (err) => {
      console.error("Connection failed:", err.message);
      setConnected(false);
    });
  }, []);
  const handleSubmit = () => {
    if (socket && socket.connected) {
      socket.emit("sort-begins");
      console.log("Sort begins! , client 1");
    }
  };

  return (
    <div className="w-screen h-screen bg-gradient-to-br from-purple-900 via-indigo-900 to-black flex items-center justify-center">
      <div className="p-6 bg-white rounded-2xl shadow-2xl text-center space-y-4 max-w-md w-full">
        <h1 className="text-2xl font-bold text-gray-800">
          Client 1 - Sort Trigger
        </h1>
        <p className="text-gray-600">
          Press the button to connect to the Sorting Hat server
        </p>
        <button
          onClick={handleSubmit}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-all"
        >
          Connect to Server
        </button>
        {connected && (
          <div className="text-green-600 font-medium mt-2">Connected</div>
        )}
      </div>
    </div>
  );
};

export default App;
