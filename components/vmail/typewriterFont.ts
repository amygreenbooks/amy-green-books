import { Courier_Prime } from "next/font/google";

/** Sets --typewriter-font-family for the V-mail styles */
export const typewriterFont = Courier_Prime({
  subsets: ["latin"],
  weight: "400",
  variable: "--typewriter-font-family",
  display: "swap",
});
