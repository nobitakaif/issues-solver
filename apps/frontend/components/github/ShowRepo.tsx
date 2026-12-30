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
    const [searchResults, setSearchResults] = useState<any[] | null>(null)
    const [searching, setSearching] = useState(false)
    const [enabled, setEnabled] = useState<Record<number, boolean>>({})
    const [loading, setLoading] = useState(true)

    const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
    const abortRef = useRef<AbortController | null>(null)


    useEffect(() => {
        (async () => {
            try {
                const { data, status } = await client.api.v1.github["my-repos"].get({ query: { count: 4 } })
                const res = data
                console.log("res -> ", res)
                if (status === 200) {
                    const dump = (res ?? []).map((el) => ({
                        id: el.id,
                        name: el.name,
                        language: el.language,
                        private: el.private,
                        defaultBranch: el.defaultBranch,
                        pushedAt: el.pushedAt,
                        installationId : el.installationId
                    }))
                    setRepo(dump)
                }
                else if (status === 400) {
                    setRepo([])
                }

            } finally {
                setLoading(false)
            }
        })()
    }, [])


    const handleSearch = (value: string) => {
        setSearch(value)

        if (timerRef.current) clearTimeout(timerRef.current)
        abortRef.current?.abort()

        if (!value.trim()) {
            setSearchResults(null)
            setSearching(false)
            return
        }

        setSearching(true)
        const controller = new AbortController()
        abortRef.current = controller

        timerRef.current = setTimeout(async () => {
            try {
                const { data } = await client.api.v1.github["search-repos"].get({
                    query: { search: value },
                    fetch: { signal: controller.signal },
                })
                console.log("data", data)
                const list = Array.isArray(data) ? data.map((r) => ({
                    id: r.id,
                    name: r.name,
                    full_name: r.name,
                })) : []
                setSearchResults(list)
            } catch (err) {
                if ((err as Error).name !== "AbortError") {
                    console.error("search failed", err)
                    setSearchResults([])
                }
            } finally {
                if (!controller.signal.aborted) setSearching(false)
            }
        }, 400)
    }

    const baseList = searchResults ?? repos
    const filtered = searchResults
        ? searchResults
        : baseList?.filter((r) =>
            (r.full_name ?? r.name).toLowerCase().includes(search.toLowerCase())
        )

    return (
        <div className="flex w-full flex-col gap-3 font-[Geist]">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-zinc-900">Select repositories</h3>
                <div className="relative w-65">
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
                    <Input
                        value={search}
                        onChange={(e) => handleSearch(e.target.value)}
                        placeholder="Search repositories..."
                        className="w-full rounded-lg bg-white/60 pl-9"
                    />
                </div>
            </div>

            <div className="flex max-h-80 flex-col gap-3 overflow-y-auto">
                {loading && <p className="text-sm text-zinc-500">Loading...</p>}
                {searching && <p className="text-sm text-zinc-500">Searching...</p>}
                {!loading && !searching && filtered.length === 0 && (
                    <p className="text-sm text-zinc-500">No repositories found</p>
                )}

                {filtered.map((repo : RepoType) => {
                    const on = !!enabled[repo.id]
                    const branch = repo.defaultBranch ?? repo.defaultBranch
                    return (
                        <div
                            key={repo.id}
                            className="flex shrink-0 items-center gap-3 rounded-xl border border-zinc-900/5 bg-white/60 px-4 py-3"
                            onClick={async()=>{
                                // const data = {
                                //     default : repo
                                // }
                                repo.id
                                console.log("current repo ->", repo)
                                
                                const res = await client.api.v1.github["save-repo"].post({
                                    defaultBranch : repo.defaultBranch,
                                    fullName : repo.name,
                                    githubRepoId : repo.id.toString(),
                                    installationId : repo.installationId,
                                    isEnabled : true,
                                    triggerLabel : "ai"
                                })
                                console.log("backend response -> ",res.data?.msg)
                            }}
                        >
                            <BookMarked className="size-4 shrink-0 text-zinc-600" />
                            <div className="min-w-0 flex-1">
                                <p className="truncate font-mono text-[13px] text-zinc-900">
                                    {repo.name ?? repo.name}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                    {[repo.language, branch && `Default: ${branch}`]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                            </div>
                            {on && (
                                <span className="rounded-full border border-zinc-900/9 bg-zinc-900/5 px-2.5 py-1 font-mono text-[11px] text-zinc-700">
                                    ai-fix synced
                                </span>
                            )}
                            <button
                                type="button"
                                role="switch"
                                aria-checked={on}
                                aria-label={`Watch ${repo.name ?? repo.name}`}
                                onClick={() =>
                                    setEnabled((p) => ({ ...p, [repo.id]: !on }))
                                }
                                className={`flex h-5 w-9 shrink-0 cursor-pointer rounded-full p-0.5 ${on ? "justify-end bg-[#18181B]" : "justify-start bg-zinc-300"
                                    }`}
                            >
                                <span className="size-4 rounded-full bg-white" />
                            </button>
                        </div>
                    )
                })}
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