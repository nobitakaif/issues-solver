"use client"
import Image from "next/image";
import { client } from "@/lib/ekysia-client";

import { useEffect, useState } from "react";
import { getCookie } from "cookies-next"

export function UserProfile() {

    const [picture, setPicture] = useState<string | null>()

    useEffect(() => {
        (async () => {
            // alert("aright")
            const cookie = getCookie("auth")
            const res = await client.api.v1.auth.me.get({
                headers: {
                    token: cookie?.toString()!
                }
            })
            console.log()
            setPicture(res.data?.avatarUrl!)
        })()
    }, [])

    return <div>
        {picture && <Image src={picture} alt="" width={100} height={100} />}
        <h1>alright</h1>
    </div>
}