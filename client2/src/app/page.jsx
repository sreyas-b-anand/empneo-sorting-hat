'use client'

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
export default function Home() {
  const SOCKET_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  let socket = null;
  const [data , setData] = useState({})
  useEffect(() => {
    socket = io(SOCKET_URL);
    socket.on('connect' , ()=>{
      console.log('client2 connected');

      socket.on('result' , ({name , track , house})=>{
        console.log(name , track , house)
        setData({name , track , house})
      })
    })
  }, []);
  return (
    <>
      <div>{`Name : ${data.name}`}</div>
      <div>{`Track : ${data.track}`}</div>
      <div>{`House : ${data.house}`}</div>
      
    </>
  );
}
