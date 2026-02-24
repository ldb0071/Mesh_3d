import { motion } from "framer-motion";

export function HeroHeader() {
  return (
    <header className="relative overflow-hidden py-12 md:py-16">
      {/* Floating gradient blobs */}
      <div className="pointer-events-none absolute inset-0">
        <motion.div
          className="absolute -left-20 top-1/4 h-64 w-64 rounded-full bg-cyan-500/20 blur-3xl"
          animate={{
            x: [0, 30, 0],
            y: [0, -20, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute -right-20 top-1/3 h-80 w-80 rounded-full bg-violet-500/20 blur-3xl"
          animate={{
            x: [0, -40, 0],
            y: [0, 30, 0],
            scale: [1.1, 1, 1.1],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="absolute bottom-0 left-1/2 h-48 w-96 -translate-x-1/2 rounded-full bg-pink-500/10 blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.5, 0.8, 0.5],
          }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <div className="relative z-10 text-center">
        <motion.h1
          className="text-4xl font-bold tracking-tight md:text-6xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="gradient-text">Image to 3D Mesh</span>
        </motion.h1>
        <motion.p
          className="mt-4 text-lg text-white/70 md:text-xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          Transform any 2D image into a textured 3D model with AI
        </motion.p>
      </div>
    </header>
  );
}
