import React from "react";
import type { IconBaseProps, IconType } from "react-icons";

import {
  HiArrowRight,
  HiArrowTopRightOnSquare,
  HiArrowUpRight,
  HiArrowsPointingOut,
  HiCalendarDays,
  HiCheck,
  HiChevronDown,
  HiChevronLeft,
  HiChevronRight,
  HiCodeBracket,
  HiEnvelope,
  HiOutlineDocument,
  HiOutlineEye,
  HiOutlineEyeSlash,
  HiOutlineGlobeAsiaAustralia,
  HiOutlineLink,
  HiOutlineRocketLaunch,
  HiPlay,
  HiShare,
  HiSparkles,
  HiSwatch,
  HiXMark,
} from "react-icons/hi2";

import {
  PiBookBookmarkDuotone,
  PiGridFourDuotone,
  PiHouseDuotone,
  PiImageDuotone,
  PiUserCircleDuotone,
} from "react-icons/pi";

import { SiFigma, SiJavascript, SiNextdotjs, SiSupabase } from "react-icons/si";

import {
  FaBehance,
  FaDiscord,
  FaFacebook,
  FaGithub,
  FaInstagram,
  FaLinkedin,
  FaPinterest,
  FaReddit,
  FaThreads,
  FaWhatsapp,
  FaX,
  FaXTwitter,
} from "react-icons/fa6";

// Clean 24x24 vector SVG icons with matching optical fill weight alongside LinkedIn, Instagram, and Email.
const TelegramVectorIcon: IconType = ({ size = "1em", color, ...props }: IconBaseProps) =>
  React.createElement(
    "svg",
    {
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 24 24",
      width: size,
      height: size,
      fill: color || "currentColor",
      "aria-hidden": "true",
      ...props,
    },
    React.createElement("path", {
      d: "M21.68 3.92a1.15 1.15 0 0 0-1.22-.18L2.78 10.68a1.1 1.1 0 0 0 .06 2.06l4.53 1.5 1.75 5.38a1 1 0 0 0 1.68.38l2.53-2.45 4.86 3.57a1.14 1.14 0 0 0 1.79-.68l2.33-15.27a1.15 1.15 0 0 0-.63-1.25ZM9.3 13.78l8.76-5.52-6.98 6.84-.27 3.04-1.51-4.36Z",
    }),
  );

const BehanceVectorIcon: IconType = FaBehance;

export const iconLibrary = {
  arrowUpRight: HiArrowUpRight,
  arrowRight: HiArrowRight,
  email: HiEnvelope,
  globe: HiOutlineGlobeAsiaAustralia,
  person: PiUserCircleDuotone,
  grid: PiGridFourDuotone,
  book: PiBookBookmarkDuotone,
  openLink: HiOutlineLink,
  calendar: HiCalendarDays,
  home: PiHouseDuotone,
  gallery: PiImageDuotone,
  discord: FaDiscord,
  eye: HiOutlineEye,
  eyeOff: HiOutlineEyeSlash,
  github: FaGithub,
  linkedin: FaLinkedin,
  x: FaX,
  twitter: FaXTwitter,
  threads: FaThreads,
  arrowUpRightFromSquare: HiArrowTopRightOnSquare,
  document: HiOutlineDocument,
  rocket: HiOutlineRocketLaunch,
  javascript: SiJavascript,
  nextjs: SiNextdotjs,
  supabase: SiSupabase,
  figma: SiFigma,
  facebook: FaFacebook,
  pinterest: FaPinterest,
  whatsapp: FaWhatsapp,
  reddit: FaReddit,
  telegram: TelegramVectorIcon,
  behance: BehanceVectorIcon,
  instagram: FaInstagram,
  close: HiXMark,
  play: HiPlay,
  code: HiCodeBracket,
  sparkles: HiSparkles,
  swatch: HiSwatch,
  share: HiShare,
  expand: HiArrowsPointingOut,
  chevronDown: HiChevronDown,
  chevronLeft: HiChevronLeft,
  chevronRight: HiChevronRight,
  check: HiCheck,
} satisfies Record<string, IconType>;

export type IconLibrary = typeof iconLibrary;
export type IconName = keyof IconLibrary;

// Registers the names above with Once UI, so `<Icon name>` and every `icon`
// prop accept them and a typo is a type error.
declare module "@once-ui-system/core" {
  interface IconLibraryOverrides extends Record<IconName, true> {}
}
