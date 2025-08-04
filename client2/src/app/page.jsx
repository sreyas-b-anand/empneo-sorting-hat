"use client";

import Link from "next/link";
import React from "react";
import { motion } from "framer-motion";
const Home = () => {
  return (
    <>
      <div className="w-screen h-screen flex items-center justify-center">
        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm z-0" />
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
        <Link
          href={"/sort"}
          className="z-10 absolute font-fantasy tracking-widest font-bold text-4xl text-yellow-300 border-2 py-2 px-3 rounded-md"
        >
          Begin the ceremony
        </Link>
      </div>
    </>
  );
};

export default Home;
