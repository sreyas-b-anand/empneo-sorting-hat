"use client";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { io } from "socket.io-client";

export default function Home() {
  const SOCKET_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  const socketRef = useRef(null);
  const [house, setHouse] = useState("");
  const audioRefs = useRef({});

  useEffect(() => {
    audioRefs.current = {
      Gryffindor: new Audio("/audio/gryffindor.wav"),
      Slytherin: new Audio("/audio/slytherin.wav"),
      Hufflepuff: new Audio("/audio/hufflepuff.wav"),
      Ravenclaw: new Audio("/audio/ravenclaw.wav"),
    };

    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"],
      withCredentials: true,
    });

    socketRef.current.on("connect", () => {
      console.log("Client connected");
    });

    socketRef.current.on("result", ({ house }) => {
      setHouse(house);

      Object.values(audioRefs.current).forEach((audio) => {
        audio.pause();
        audio.currentTime = 0;
      });

      const audio = audioRefs.current[house];
      if (audio) {
        audio.load(); // ensure fresh play
        audio.play().catch((err) => console.error("Audio play failed", err));
      }
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  return (
    <main className="relative w-screen h-screen overflow-hidden text-white font-harry bg-[url('/images/bg.jpg')] bg-cover bg-center">
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-0" />

      {/* Magical sparkles */}
      <div className="pointer-events-none z-0 absolute inset-0 overflow-hidden">
        {Array.from({ length: 20 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 bg-white rounded-full opacity-60"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: ["0%", "-20%", "0%"],
              opacity: [0.3, 1, 0.3],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              repeatType: "mirror",
              delay: Math.random(),
            }}
          />
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full gap-10 px-4">
        {!house ? (
          <motion.div
            className="text-3xl md:text-5xl text-center leading-snug tracking-wider text-yellow-300"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2 }}
          >
            <TypewriterText text="🧙‍♂️ Place the Sorting Hat on your head... The magic is about to begin." />
          </motion.div>
        ) : (
          <>
            <motion.img
              key={house}
              src={`/images/${house.toLowerCase()}.jpeg`}
              alt={house}
              className="w-72 h-72 object-contain rounded-xl shadow-2xl border-4 border-yellow-200 glowImg"
              initial={{ opacity: 0, scale: 0.6, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1 }}
            />
            <motion.div
              className="text-6xl md:text-7xl text-white drop-shadow-2xl font-harry glow"
              initial={{ opacity: 0, letterSpacing: "-0.3em" }}
              animate={{ opacity: 1, letterSpacing: "0.05em" }}
              transition={{ duration: 1.2, delay: 0.3 }}
            >
              {house}
            </motion.div>
          </>
        )}
      </div>

      <style jsx global>{`
        .glow {
          animation: glowPulse 2s ease-in-out infinite alternate;
        }
        .glowImg {
          animation: floatGlow 3s ease-in-out infinite;
        }

        @keyframes glowPulse {
          from {
            text-shadow: 0 0 10px rgba(255, 255, 255, 0.4);
          }
          to {
            text-shadow: 0 0 25px rgba(255, 255, 255, 0.9);
          }
        }

        @keyframes floatGlow {
          0% {
            transform: translateY(0px) scale(1);
          }
          50% {
            transform: translateY(-10px) scale(1.02);
            box-shadow: 0 0 30px rgba(255, 255, 255, 0.4);
          }
          100% {
            transform: translateY(0px) scale(1);
          }
        }
      `}</style>
    </main>
  );
}

// Typewriter text component
function TypewriterText({ text }) {
  const [displayed, setDisplayed] = useState("");

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      setDisplayed((prev) => prev + text[i]);
      i++;
      if (i === text.length) clearInterval(interval);
    }, 60);

    return () => clearInterval(interval);
  }, [text]);

  return <div>{displayed}</div>;
}
