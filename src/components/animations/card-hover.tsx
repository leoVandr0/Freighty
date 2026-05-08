"use client";

import { motion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";

interface CardHoverProps extends HTMLMotionProps<"div"> {
  lift?: number;
  scale?: number;
}

export function CardHover({ children, lift = 4, scale = 1.02, ...props }: CardHoverProps) {
  return (
    <motion.div
      whileHover={{ y: -lift, scale, transition: { duration: 0.2, ease: "easeOut" } }}
      whileTap={{ scale: 0.98 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
