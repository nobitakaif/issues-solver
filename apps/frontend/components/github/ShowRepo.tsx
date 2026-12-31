"use client"
import { ArrowRight, BookMarked, Search } from "lucide-react";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { FaSquareGithub } from "react-icons/fa6";
import { client } from "@/lib/elysia-client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react"
import { Input } from "../ui/input";
import { Separator } from "../ui/separator";
import { useRepoStore } from "@/zustand/RepoStore";
import { RepoType } from "@/zustand/state";

type Me = { connected: boolean; avatarUrl: string | null, username: string | null }

export function GitHub() {
    const [github, setGithub] = useState<Me | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        (async () => {
            try {
                const { data } = await client.api.v1.github.me.get()
                if (data) {
                    setGithub(data)

                }

            } finally {
                setLoading(false)
            }
        })()
    }, [])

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
                        <ConnectedCard username={github.username!} avatarUrl={github.avatarUrl} />
                        <GithubRepos />
                        <Separator className={"w-full bg-[#71717a]/30"} />
                        <Footer />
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


function ConnectedCard({ username, avatarUrl }: { username: string, avatarUrl: string | null }) {
    return <div className="w-full bg-white h-14 rounded-lg px-4.5 py-4 flex items-center gap-2">
        <div className="flex gap-2 items-center w-full">
            <FaSquareGithub size={40} />
            <div className="flex flex-col gap ">
                <h1 className="text-sm font-[Geist] font-semibold">
                    GitHub Account Connected
                </h1>
                <span className="text-[#71717A] text-xs">
                    {username} . Github App installed
                </span>
            </div>
        </div>
        <div className="flex justify-end w-full items-center gap-4">
            {avatarUrl ?
                <Image src={avatarUrl} alt="user github profile" width={30} height={30} className="rounded-lg" />
                :
                <span className="text-[#3F3F46] rounded-xl border w-fit px-3 text-xs border-[#18181B]/9 font-mono bg-[#18181B]/5">
                    Connected
                </span>
            }
            <motion.span whileHover={{
                y: -1
            }} className="underline font-[Geist] uppercase text-xs cursor-pointer">
                Manage
            </motion.span>
        </div>
    </div>
}



export function GithubRepos() {
    const { repos, setRepo } = useRepoStore()
    const [search, setSearch] = useState("")
    const [results, setResults] = useState<RepoType[]>([])
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState<number | null>(null)

    useEffect(() => {
        let cancelled = false
        const text = search.trim()
        setLoading(true)
        setResults([])

        const timer = setTimeout(async () => {
            const { data } = await client.api.v1.github["my-repos"].get({
                query: text ? { count: 20 } : { count: 4 }
            })
            if (cancelled) return
            if (Array.isArray(data)) {
                const list = data as RepoType[]
                text ? setResults(list) : setRepo(list)
            }
            setLoading(false)
        }, text ? 400 : 0)

        return () => { cancelled = true; clearTimeout(timer) }
    }, [search, setRepo])

   
    const markRepo = (id: number, enabled: boolean) => {
        const update = (list: RepoType[]) => list.map((r) => r.id === id ? { ...r, enabled } : r)
        setRepo(update(useRepoStore.getState().repos))
        setResults(update)
    }

    const toggle = async (repo: RepoType) => {
        const next = !repo.enabled
        setSaving(repo.id)
        markRepo(repo.id, next)   

        const { error, data } = await client.api.v1.github["save-repo"].post({
            githubRepoId: String(repo.id),
            fullName: repo.name,
            defaultBranch: repo.defaultBranch,
            installationId: repo.installationId,
            isEnabled: next,
            triggerLabel: "ai-fix"
        })
        console.log("msg -> ",data?.msg)
        if (error) markRepo(repo.id, !next)
        setSaving(null)
    }

    const list = search.trim() ? results : repos

    return (
        <div className="flex w-full flex-col gap-3 font-[Geist]">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900">Select repositories</h3>
                <div className="relative w-65">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                    <Input value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search repositories..." className="w-full rounded-lg bg-white/60 pl-9" />
                </div>
            </div>

            <div className="flex max-h-80 flex-col gap-3 overflow-y-auto">
                {loading && <p className="text-sm text-zinc-500">Loading...</p>}
                {!loading && list.length === 0 && <p className="text-sm text-zinc-500">No repositories found</p>}

                {list.map((repo) => (
                    <div key={repo.id} className="flex shrink-0 items-center gap-3 rounded-xl border border-zinc-900/5 bg-white/60 px-4 py-3">
                        <BookMarked className="size-4 shrink-0 text-zinc-600" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate font-mono text-[13px] text-zinc-900">{repo.name}</p>
                            <p className="text-[11px] text-zinc-500">
                                {[repo.language, repo.defaultBranch && `Default: ${repo.defaultBranch}`].filter(Boolean).join(" · ")}
                            </p>
                        </div>
                        {repo.enabled && <span className="rounded-full bg-zinc-900/5 px-2.5 py-1 font-mono text-[11px] text-zinc-700">ai-fix enabled</span>}
                        <button type="button" role="switch" aria-checked={repo.enabled} aria-label={`Watch ${repo.name}`}
                            disabled={saving !== null} onClick={() => toggle(repo)}
                            className={`flex h-5 w-9 shrink-0 cursor-pointer rounded-full p-0.5 disabled:opacity-50 ${repo.enabled ? "justify-end bg-[#18181B]" : "justify-start bg-zinc-300"}`}>
                            <span className="size-4 rounded-full bg-white" />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    )
}

function Footer() {
    return <div className="flex justify-between w-full items-center">
        <div className="flex gap-2 items-center">
            <span className="border rounded-xl px-3 bg-[#3F3F46]/14 font-[Geist] text-sm text-center">ai-fix</span>
            <span className="text-sm">label automatically created in connected repos</span>
        </div>
        <div>
            <Button className={"h-10 px-5 cursor-pointer font-[Geist]"}>Continue to dashboard  <ArrowRight className="size-5" /> </Button>
        </div>
    </div>
}