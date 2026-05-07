"use client";

import { motion } from "motion/react";
import FacebookIcon from "@/assets/images/home/facebook-icon";
import InstagramIcon from "@/assets/images/home/instagram-icon";
import LinkedInIcon from "@/assets/images/home/linkedin-icon";
import MetaIcon from "@/assets/images/home/meta-icon";
import ThreadIcon from "@/assets/images/home/thread-icon";
import TiktokIcon from "@/assets/images/home/tiktok-icon";
import XIcon from "@/assets/images/home/x-icon";
import YoutubeIcon from "@/assets/images/home/youtube-icon";

const icons = [
  // Left side - closer to center
  {
    Icon: FacebookIcon,
    color: "#1877F2",
    position: "top-[5%] left-[15%]",
    delay: 0,
    blur: false,
  },
  {
    Icon: LinkedInIcon,
    color: "#0A66C2",
    position: "top-[22%] left-[10%]",
    delay: 0.5,
    blur: true,
  },
  {
    Icon: ThreadIcon,
    color: "#000000",
    position: "top-[42%] left-[8%]",
    delay: 1,
    blur: true,
  },
  {
    Icon: InstagramIcon,
    color: "#E4405F",
    position: "top-[62%] left-[12%]",
    delay: 1.5,
    blur: false,
  },

  // Right side - closer to center
  {
    Icon: TiktokIcon,
    color: "#000000",
    position: "top-[5%] right-[15%]",
    delay: 0.3,
    blur: false,
  },
  {
    Icon: XIcon,
    color: "#000000",
    position: "top-[22%] right-[10%]",
    delay: 0.8,
    blur: true,
  },
  {
    Icon: MetaIcon,
    color: "#0081FB",
    position: "top-[42%] right-[8%]",
    delay: 1.2,
    blur: true,
  },
  {
    Icon: YoutubeIcon,
    color: "#FF0000",
    position: "top-[62%] right-[12%]",
    delay: 1.7,
    blur: false,
  },
];

export function FloatingIcons() {
  return (
    <div className="absolute inset-0 max-w-[1600px] mt-20 mx-auto">
      {icons.map(({ Icon, position, delay, blur }, index) => (
        <motion.div
          key={index}
          className={`absolute ${position} hidden lg:flex items-center justify-center w-12 h-12 bg-white rounded-xl shadow-lg ${
            blur ? "blur-[2px] opacity-70" : ""
          }`}
          initial={{ y: 0 }}
          animate={{
            y: [0, -12, 0],
            rotate: [-2, 2, -2],
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut",
            delay: delay,
          }}
        >
          <Icon />
        </motion.div>
      ))}
    </div>
  );
}
