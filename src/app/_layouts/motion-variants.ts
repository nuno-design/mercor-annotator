import type { Variants } from "motion/react";

export const listStagger: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.018,
      delayChildren: 0,
    },
  },
};

export const listItem: Variants = {
  hidden: { opacity: 0, y: 1.5 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};
