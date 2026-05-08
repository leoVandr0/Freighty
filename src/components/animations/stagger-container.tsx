"use client";

import { motion } from "framer-motion";
import type { HTMLMotionProps } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] } },
};

interface StaggerContainerProps extends HTMLMotionProps<"div"> {
  staggerDelay?: number;
  inView?: boolean;
}

export function StaggerContainer({ children, staggerDelay = 0.1, inView = false, ...props }: StaggerContainerProps) {
  const variants = {
    ...containerVariants,
    visible: {
      ...containerVariants.visible,
      transition: { staggerChildren: staggerDelay, delayChildren: 0.1 },
    },
  };

  if (inView) {
    return (
      <motion.div
        variants={variants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        {...props}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div variants={variants} initial="hidden" animate="visible" {...props}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, ...props }: HTMLMotionProps<"div">) {
  return (
    <motion.div variants={itemVariants} {...props}>
      {children}
    </motion.div>
  );
}
