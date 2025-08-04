"use client";
import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { io } from "socket.io-client";
import { Card, CardContent } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { Home } from "lucide-react";
import Link from "next/link";
export default function Sort() {
  const SOCKET_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  const socketRef = useRef(null);
  const [house, setHouse] = useState("");
  const audioRefs = useRef({});
  const router = useRouter();
  useEffect(() => {
    audioRefs.current = {
      Gryffindor: new Audio("/audio/gryffindor.mp3"),
      Slytherin: new Audio("/audio/slytherin.mp3"),
      Hufflepuff: new Audio("/audio/hufflepuff.mp3"),
      Ravenclaw: new Audio("/audio/ravenclaw.mp3"),
    };
    const timeoutRef = { current: null };
    socketRef.current = io(SOCKET_URL, {
      transports: ["websocket"],
      withCredentials: true,
    });

    socketRef.current.on("connect", () => {
      console.log("Client connected");
    });

    socketRef.current.on("result", ({ house }) => {
      setHouse(house);
      confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
      });
      Object.values(audioRefs.current).forEach((audio) => {
        audio.pause();
        audio.currentTime = 0;
      });
      const audio = audioRefs.current[house];
      if (audio) {
        audio.load();
        audio.play().catch((err) => console.error("Audio play failed", err));
      }

      timeoutRef.current = setTimeout(() => {
        setHouse(null);
      }, 5000);
    });

    return () => {
      socketRef.current?.disconnect();
      clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <main className="relative w-screen h-screen bg-[url('/images/bg.jpg')] bg-cover bg-center font-fantasy text-white">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-0" />

      {/* Sparkles */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        {Array.from({ length: 25 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-2 h-2 bg-white rounded-full opacity-50"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
            }}
            animate={{
              y: ["0%", "-80%", "0%"],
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
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-4">
        <div className="top-10 right-20 text-white absolute flex items-center gap-2">
          <button
            className="hover:cursor-pointer  border-[1px] p-2 rounded-md"
            onClick={() => {
              router.push("/");
            }}
          >
            <Home />
          </button>
          <Link className="border-[1px] p-2 rounded-md" href={"/leaderboard"}>
            LeaderBoard
          </Link>
        </div>
        {!house ? (
          <motion.div
            className="text-3xl md:text-5xl lg:text-6xl text-center text-yellow-300 tracking-wider max-w-4xl leading-snug"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.5 }}
          >
            <AnimatedText
              text1="Place the Sorting Hat on your head..."
              text2="Let the magic begin"
            />
          </motion.div>
        ) : (
          <motion.div
            key={house}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="flex flex-col items-center gap-6"
          >
            <Card className="bg-white/10 backdrop-blur-lg  border-2 shadow-xl p-6 rounded-2xl glow-card">
              <CardContent className="flex flex-col items-center justify-center gap-6">
                <motion.img
                  src={`/images/${house.toLowerCase()}.jpeg`}
                  alt={house}
                  className="w-64 h-64 object-cover rounded-xl border-4 border-yellow-300 shadow-2xl glowImg"
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 1.2 }}
                />
                <motion.h1
                  className="text-6xl md:text-7xl font-bold text-[#fee502] drop-shadow-xl glow-text tracking-widest"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {house}
                </motion.h1>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
      <style jsx global>{`
        .glow-text {
          animation: glowPulse 2s ease-in-out infinite alternate;
        }
        .glowImg {
          animation: floatGlow 3.5s ease-in-out infinite;
        }
        .glow-card {
          box-shadow: 0 0 40px rgba(255, 255, 150, 0.25);
        }

        @keyframes glowPulse {
          from {
            text-shadow: 0 0 8px rgba(255, 255, 255, 0.4);
          }
          to {
            text-shadow: 0 0 24px rgba(255, 255, 255, 0.9);
          }
        }

        @keyframes floatGlow {
          0% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px) scale(1.02);
            box-shadow: 0 0 20px rgba(255, 255, 255, 0.3);
          }
          100% {
            transform: translateY(0px);
          }
        }

        @font-face {
          font-family: "FantasyFont";
          src: url("/fonts/hp.ttf");
        }

        .font-fantasy {
          font-family: "FantasyFont", "serif";
        }
      `}</style>
    </main>
  );
}

// Framer Motion animated character-by-character text
function AnimatedText({ text1, text2 }) {
  const container = {
    hidden: { opacity: 0 },
    visible: (i = 1) => ({
      opacity: 1,
      transition: { staggerChildren: 0.045, delayChildren: 0.3 * i },
    }),
  };

  const child = {
    hidden: {
      opacity: 0,
      y: 10,
    },
    visible: {
      opacity: 1,
      y: 0,
    },
  };

  return (
    <motion.div
      className="inline-block"
      variants={container}
      initial="hidden"
      animate="visible"
    >
      {text1.split("").map((char, index) => (
        <motion.span key={index} variants={child} className="space-x-[0.5px]">
          {char}
        </motion.span>
      ))}
      <br />
      {text2.split("").map((char, index) => (
        <motion.span key={index} variants={child} className="space-x-[0.5px]">
          {char}
        </motion.span>
      ))}
    </motion.div>
  );
}
