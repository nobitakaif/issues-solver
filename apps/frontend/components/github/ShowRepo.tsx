"use client"
import { ArrowRight } from "lucide-react";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { FaSquareGithub } from "react-icons/fa6";
import { client } from "@/lib/elysia-client";
import { useEffect, useState } from "react";

type Me = { connected: boolean; avatarUrl: string | null }

export function GitHub(){
    const [github, setGithub] = useState<Me | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(()=>{
        (async()=>{
            try {
                const { data } = await client.api.v1.github.me.get()
                if (data){
                    setGithub(data)
                } 
                
            } finally {
                setLoading(false)
            }
        })()
    },[])

    const connect = async () => {
        const { data, error } = await client.api.v1.github.connect.get()
        if (error || !data) return console.log(error)
        window.location.href = data.url
    }

    return <div className="flex justify-center items-center">
        <div className="w-160 rounded-[22px] border border-white/90 bg-white/40 shadow-xl shadow-zinc-900/5 backdrop-blur-2xl py-9 px-10">
            <div className="flex flex-col gap-1">
                <Label className="font-[Geist] text-2xl">Connect GitHub & Repositories</Label>
                <span className="text-[#71717A]">Choose the repositories where Patch should watch for issues labeled ai-fix.</span>
            </div>

            <div className="flex flex-col items-center gap-3 mt-6">
                {loading ? (
                    <span className="text-[#71717A]">Loading...</span>
                ) : github?.connected ? (
                    <>
                        {github.avatarUrl
                            ? <img src={github.avatarUrl} alt="GitHub avatar" className="size-24 rounded-full" />
                            : <FaSquareGithub size={96} />}
                        <span className="font-medium">GitHub connected</span>
                    </>
                ) : (
                    <>
                        <FaSquareGithub size={250} />
                        <Button className="w-80 text-xl cursor-pointer" onClick={connect}>
                            Connect GitHub <ArrowRight className="size-5" />
                        </Button>
                    </>
                )}
            </div>
        </div>
    </div>
}