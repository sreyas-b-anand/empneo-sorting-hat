import Link from "next/link";
import React from "react";

const Home = () => {
  return (
    <>
      <div className="w-screen h-screen flex items-center justify-center">
        <div className="absolute opacity-50 backdrop-blur-3xl bg-black w-screen h-screen" />
        <Link href={'/sort'} className="z-10 absolute">Begin the ceremony</Link>
      </div>
    </>
  );
};

export default Home;
