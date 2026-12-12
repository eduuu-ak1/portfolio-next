"use client";

import { motion } from "framer-motion";

// Opacity only: a transform here would break the fixed 3D stage on the homepage.
export default function Template({ children }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
      {children}
    </motion.div>
  );
}
