import { prisma } from "@repo/db"

export abstract class GithubServices{
   static async githubCallback({ code, userId, installationId }: { code: string, userId: string, installationId: string }) {
        const { access_token } = await fetch("https://github.com/login/oauth/access_token", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
                client_id: process.env.GITHUB_CLIENT_ID!,
                client_secret: process.env.GITHUB_CLIENT_SECRET!,
                code,
                redirect_uri: "http://localhost:8000/api/v1/github/callback"
            })
        }).then(r => r.json()) as { access_token?: string }

        if (!access_token) throw new Error("GitHub token exchange failed")

        const get = async (path: string) => {
            const res = await fetch(`https://api.github.com${path}`, {
                headers: {
                    Authorization: `Bearer ${access_token}`,
                    Accept: "application/vnd.github+json",
                    "User-Agent": "patch-app"
                }
            })
            if (!res.ok) throw new Error(`GitHub ${path}: ${res.status} ${await res.text()}`)
            return res.json() as Promise<any>
        }

        const userData = await get("/user")
        const emails = await get("/user/emails")
        const { installations } = await get("/user/installations?per_page=100")

        if (!installations.some((i: any) => String(i.id) === installationId)) {
            throw new Error("This installation does not belong to the user")
        }

        const fields = {
            accountLogin: userData.login,
            githubInstallationId: installationId,
            userId,
            githubAvatarUrl: userData.avatar_url,
            githubEmail: emails.find((e: any) => e.primary && e.verified)?.email
        }

        const saved = await prisma.orm.public.Installation.upsert({
            create: fields,
            update: fields,
            conflictOn: ['githubInstallationId']
        })

        return { githubId: saved.id, githubProfile: saved.githubAvatarUrl }
    }
}

