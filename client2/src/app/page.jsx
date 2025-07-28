'use client'

import { useEffect, useState , useRef } from "react";
import { io } from "socket.io-client";
export default function Home() {
  const SOCKET_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  const socketRef = useRef(null);
  const [data, setData] = useState({ name: "", track: "", house: "" });
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"], // ensure WS is prioritized
      withCredentials: true,
    });

    socketRef.current.on("connect", () => {
      console.log("Client connected");
    });

    socketRef.current.on("result", ({ name, track, house }) => {
      console.log(name, track, house);
      setData({ name, track, house });
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  return (
    <>
      {/* <div>{`Name : ${data.name}`}</div>
      <div>{`Track : ${data.track}`}</div>
      <div>{`House : ${data.house}`}</div> */}
      
      
    </>
  );
}
