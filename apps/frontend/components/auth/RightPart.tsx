"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Label } from "../ui/label";
import GoogleButton from "./google_button";
import { Button } from "../ui/button";
// import GoogleButton from "./GoogleButton";

const input =
  "h-11 w-full rounded-lg border border-zinc-200 bg-white px-4 text-sm text-zinc-900 outline-none focus:border-zinc-400";

export function RightPart() {
  const [show, setShow] = useState(false);

  return (
    <div className="w-full border-r-2 px-13 py-12 font-[Geist]">
      <div className="mx-auto flex h-full max-w-99 flex-col gap-6">
        <div className="flex flex-col gap-4">
          <Label className="text-xl font-semibold text-black">i-solver</Label>
          <h1 className="text-[25px] font-semibold leading-[1.2] tracking-[-0.03em] text-[#18181B]">
            Sign in to Patch
          </h1>
          <p className="text-[13.5px] leading-[1.48] text-[#52525B]">
            Connect GitHub, label an issue ai-fix, and ship pull requests automatically.
          </p>
        </div>

        <GoogleButton />

        <div className="flex items-center gap-3 text-xs text-zinc-400">
          <span className="h-px flex-1 bg-zinc-200" />
          OR
          <span className="h-px flex-1 bg-zinc-200" />
        </div>

        <form className="flex flex-col gap-5" onSubmit={(e) => e.preventDefault()}>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <input id="email" type="email" placeholder="kaif@acme.dev" className={input} />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between">
              <Label htmlFor="password" >Password</Label>
              <a href="#" className="text-xs text-zinc-600">Forgot password?</a>
            </div>
            <div className="relative">
              <input id="password" type={show ? "text" : "password"} className={`${input} pr-11`} />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500"
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <Button type="submit" className="h-11 cursor-pointer rounded-lg bg-[#18181B] text-sm font-medium text-white">
            Sign in
          </Button>
        </form>

        <p className="text-center text-xs text-zinc-500">
          New User? <a href="#" className="font-medium text-zinc-900">Create account</a>
        </p>
      </div>
    </div>
  );
}