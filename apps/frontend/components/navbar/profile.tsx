"use client"
import { client } from "@/lib/elysia-client"
import Image from "next/image"
import { useEffect, useState } from "react"
import { Button } from "../ui/button"
import { redirect } from "next/navigation"

type User = {
    name: string
    avatarUrl: string
    email: string
}

export function Profile() {
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        let cancelled = false

        ;(async () => {
            try {
                const res = await client.api.v1.auth.me.get()
                if (cancelled) return

                if (res.data) {
                    setUser({
                        email: res.data.email ?? "",
                        name: res.data.name ?? "",
                        avatarUrl: res.data.avatarUrl ?? "",
                    })
                }
            } catch (err) {
                console.error("Failed to fetch user:", err)
            } finally {
                if (!cancelled) setLoading(false)
            }
        })()

        return () => { cancelled = true }
    }, [])

    if (loading) {
        return (
            <div className="h-9 w-28 bg-white rounded-2xl flex items-center px-3 animate-pulse">
                <span className="text-sm text-gray-400">Loading…</span>
            </div>
        )
    }

    if (!user) return <Button className="px-8 py-2 rounded-3xl cursor-pointer text-lg text-white bg-black" 
        onClick={()=>{
            redirect("/auth")
        }}
    >
        login
    </Button>

    const firstName = user.name.trim().split(/\s+/)[0]

    return (
        <div className="h-9 w-28 bg-white rounded-2xl flex items-center gap-2 px-2   ">
            {user.avatarUrl ? (
                <Image
                    src={user.avatarUrl}
                    alt="user-photo"
                    width={28}
                    height={28}
                    className="rounded-full object-cover"
                />
            ) : (
                <span className="text-sm truncate">{user.email}</span>
            )}
            <span className="truncate text-xl">
                {firstName || user.email}
            </span>
        </div>
    )
}