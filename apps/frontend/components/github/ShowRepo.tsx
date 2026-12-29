"use client"
import { ArrowRight } from "lucide-react";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { FaSquareGithub } from "react-icons/fa6";

export function GitHub(){
    return <div className="flex justify-center items-center ">
        <div className=" w-160 rounded-[22px] border border-white/90 bg-white/40 shadow-xl shadow-zinc-900/5 backdrop-blur-2xl py-9 px-10">
            <div className="">
                <Label className="font-[Geist] text-2xl  ">Connect Github & Repositories</Label>
                <span className="text-[#71717A]">Choose the repositories where Patch should watch for issues labeled ai-fix.</span>
            </div>
            <div className="flex justify-center items-center flex-col gap-3">
                <FaSquareGithub size={250}/>
                <Button className="w-80 text-xl cursor-pointer" onClick={()=>{
                    
                }}>Connect Github <ArrowRight className="size-5" /></Button>
            </div>
        </div>
    </div>
}