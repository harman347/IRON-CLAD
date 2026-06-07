"use client";

import { motion } from "framer-motion";

/**
 * App Router template: re-mounts on every navigation, so it gives each route a
 * cinematic fade + rise transition (Framer Motion). Reduced motion users get
 * an instant, non-animated render via the reduced-motion media query.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}
