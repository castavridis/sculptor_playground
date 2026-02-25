"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export default function Home() {
  const boxRef = useRef<HTMLDivElement>(null);
  const circleRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    // Fade in and slide up animation for the title
    if (textRef.current) {
      gsap.from(textRef.current, {
        opacity: 0,
        y: -50,
        duration: 1,
        ease: "power3.out",
      });
    }

    // Bouncing box animation
    if (boxRef.current) {
      gsap.to(boxRef.current, {
        y: -100,
        duration: 1,
        repeat: -1,
        yoyo: true,
        ease: "bounce.out",
      });
    }

    // Rotating circle animation
    if (circleRef.current) {
      gsap.to(circleRef.current, {
        rotation: 360,
        duration: 3,
        repeat: -1,
        ease: "linear",
      });
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col items-center justify-center p-8">
      <h1
        ref={textRef}
        className="text-5xl font-bold text-white mb-16 text-center"
      >
        GSAP Animation Testing Ground
      </h1>

      <div className="flex flex-wrap gap-16 items-center justify-center">
        {/* Bouncing Box */}
        <div className="flex flex-col items-center gap-4">
          <div
            ref={boxRef}
            className="w-24 h-24 bg-gradient-to-br from-pink-500 to-orange-500 rounded-lg shadow-2xl"
          />
          <p className="text-white text-sm font-medium">Bouncing Box</p>
        </div>

        {/* Rotating Circle */}
        <div className="flex flex-col items-center gap-4">
          <div
            ref={circleRef}
            className="w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full shadow-2xl flex items-center justify-center"
          >
            <div className="w-4 h-4 bg-white rounded-full absolute top-2" />
          </div>
          <p className="text-white text-sm font-medium">Rotating Circle</p>
        </div>
      </div>

      <div className="mt-16 text-center">
        <p className="text-gray-300 text-lg mb-4">
          Edit <code className="bg-white/10 px-2 py-1 rounded">app/page.tsx</code> to experiment with more animations
        </p>
        <div className="flex gap-4 justify-center flex-wrap mb-8">
          <a
            href="/input-test"
            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium"
          >
            View Input Test →
          </a>
          <a
            href="https://gsap.com/docs/v3/"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors backdrop-blur-sm"
          >
            GSAP Docs
          </a>
          <a
            href="https://nextjs.org/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors backdrop-blur-sm"
          >
            Next.js Docs
          </a>
        </div>
      </div>
    </div>
  );
}
