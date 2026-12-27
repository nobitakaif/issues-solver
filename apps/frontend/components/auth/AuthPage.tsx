import { motion } from "motion/react"
import { RightPart } from "./RightPart"
import { LeftPart } from "./LeftPart"

export function AuthPage() {
  return (
    <div className="grid h-155 min-w-255 grid-cols-2 overflow-hidden rounded-xl bg-white shadow-2xl">
      <RightPart />
      <LeftPart />
    </div>
  );
}