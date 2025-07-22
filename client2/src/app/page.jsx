'use client'

import { useEffect } from "react";
import { io } from "socket.io-client";
export default function Home() {
  const SOCKET_URL = "http://localhost:5000";
  let socket = null;
  useEffect(() => {
    socket = io(SOCKET_URL);
    socket.on('connect' , ()=>{
      console.log('client2 connected');

      socket.on('result' , (msg)=>{
        console.log(msg)
      })
    })
  }, []);
  return (
    <>
      <div>Home</div>
    </>
  );
}
