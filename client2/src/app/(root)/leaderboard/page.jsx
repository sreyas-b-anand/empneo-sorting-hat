"use client";
import React, { useEffect, useState } from "react";
import { supabase } from "@/supabase/supabase";
import { motion } from "framer-motion";
import { Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
// import {motion} from "framer-motion"
const houseColors = {
  Gryffindor: "text-red-500",
  Slytherin: "text-green-500",
  Ravenclaw: "text-blue-400",
  Hufflepuff: "text-yellow-400",
};

const Leaderboard = () => {
  const [scores, setScores] = useState([]);
  const router = useRouter();
  useEffect(() => {
    const fetchScores = async () => {
      const { data, error } = await supabase
        .from("students")
        .select("house, score");

      if (error) {
        console.error(error);
        return;
      }

      const houseScores = {};

      for (const student of data) {
        if (!student.house) continue;
        if (!houseScores[student.house]) {
          houseScores[student.house] = 0;
        }
        houseScores[student.house] += student.score || 0;
      }

      const sorted = Object.entries(houseScores)
        .map(([house, total]) => ({ house, score: total }))
        .sort((a, b) => b.score - a.score);

      setScores(sorted);
    };

    // Initial fetch
    fetchScores();

    // Realtime subscription
    const channel = supabase
      .channel("realtime:students")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "students" },
        () => {
          fetchScores(); // Re-fetch on any insert/update/delete
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center text-white font-fantasy px-4">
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
      <div className="top-10 right-20 text-white absolute flex items-center gap-2">
        <button
          className="hover:cursor-pointer  border-[1px] p-2 rounded-md"
          onClick={() => {
            router.push("/");
          }}
        >
          <Home />
        </button>
        <Link className="border-[1px] p-2 rounded-md" href={"/sort"}>
          Sort
        </Link>
      </div>
      <h1 className="text-4xl backdrop-blur-2xl p-3 rounded-md font-fantasy md:text-5xl mb-8 font-bold text-[#fee502] tracking-wider">
        House Leaderboard
      </h1>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="w-full max-w-xl space-y-6"
      >
        {scores.map((entry, index) => (
          <motion.div
            key={entry.house}
            className={`p-6 rounded-xl bg-white/10 backdrop-blur-lg border-l-8 ${
              houseColors[entry.house] || "border-gray-500"
            } shadow-md flex justify-between items-center`}
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.15 }}
          >
            <span className="text-xl md:text-2xl font-bold tracking-wider">
              {entry.house}
            </span>
            <span className="text-2xl md:text-3xl font-semibold">
              {entry.score}
            </span>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Leaderboard;
