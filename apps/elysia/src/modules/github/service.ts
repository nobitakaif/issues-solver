import { prisma } from "@repo/db"
import { status } from "elysia"
import { readFileSync } from "fs"
import { App } from "@octokit/app";
import { GithubModel } from "./model";


const pem = readFileSync(process.env.GITHUB_PRIVATE_KEY_PATH!, 'utf-8')
const gh = new App({
    appId: process.env.GITHUB_APP_ID!,
    privateKey: pem
})

export abstract class GithubServices {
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

    static async myRepos({ userId, count }: { userId: string, count: number }): Promise<GithubModel.MyRepoSuccess | GithubModel.MyReposFailed> {
        const installation = await prisma.orm.public.Installation.first({ userId })
        if (!installation) return {
            status: 404,
            msg: "Github not Connected"
        }
        
        const octokit = await gh.getInstallationOctokit(Number(installation.githubInstallationId))
        
        const fetchPage = async (page: number) =>
            (await octokit.request("GET /installation/repositories", { per_page: 100, page })).data

        const first = await fetchPage(1)
        const repos = [...first.repositories]

        for (let page = 2; repos.length < first.total_count; page++) {
            const next = await fetchPage(page)
            if (next.repositories.length === 0) break
            repos.push(...next.repositories)
        }

        
        
        const res =  repos
            .sort((a, b) => Date.parse(b.pushed_at ?? "") - Date.parse(a.pushed_at ?? ""))
            .slice(0, count)
            .map((r) => ({
                id: Number(r.id),
                name: r.full_name,
                language: r.language ?? "",
                private: r.private,
                defaultBranch: r.default_branch,
                pushedAt: r.pushed_at ?? "",
                installationId : installation.githubInstallationId
            }))

        const repId = res.map((r) => String(r.id))

        const isSynced = await prisma.orm.public.Repository
            .where((r) =>r.githubRepoId.in(repId)).select("enabled", "githubRepoId")
            .all()
        
        const enabledById = new Map(isSynced.map((r) => [r.githubRepoId, r.enabled]))
        console.log("only rep id ",repId)
        console.log('latest 4 ', isSynced)
        return res.map((re)=>({
            ...re,
            enabled : enabledById.get(String(re.id)) ?? false,
        }))
        
    }

    static async searchRepos({userId, search } : {userId : string, search : string}) : Promise<GithubModel.SearchRepoSuccess | GithubModel.SearchRepoFailed>{
        const installation = await prisma.orm.public.Installation.first({ userId })
        if (!installation) return {
            status : 404,
            msg : "Github not Connected"
        }

        const octokit = await gh.getInstallationOctokit(Number(installation.githubInstallationId))

        const { data } = await octokit.request("GET /search/repositories", {
            q: `${search} in:name user:${installation.accountLogin} fork:true`,
            sort: "updated",
            per_page: 5,
        })

        return data.items.map((r) => ({ id: r.id, name: r.full_name }))
    }

    static async disconnectGithub({userId } : {userId : string}){
        const installation = await prisma.orm.public.Installation.first({
            userId,
        })
        if (!installation) return status(404, "Github is not Connected")

        try {
            await gh.octokit.request("DELETE /app/installations/{installation_id}", {
                installation_id: Number(installation.githubInstallationId)
            })
        }
        catch (e: any) {
            if (e.status !== 404) throw e
        }

        await prisma.orm.public.Installation.where({
            githubInstallationId: installation.githubInstallationId
        }).deleteFirst()
        return status(200, {
            disconnected: true
        })
    }

    static async saveRepo({repo}: {repo : GithubModel.SaveRepoSchema}){
        
        const table = prisma.orm.public.Repository
        const row = await table.where({
            githubRepoId : repo.githubRepoId
        }).first()
        if(row){
            await table.where({
                id : row.id
            }).updateFirst({
                enabled : repo.isEnabled,
            })
            return{
                msg : "un-watching successful"
            }
        }else{
            
            
            const installation = await prisma.orm.public.Installation.where({
                githubInstallationId : repo.installationId
            }).first()
            if(!installation){
                return {
                    msg : "something went wrong"
                }
            }
            const res = await table.create({
                githubRepoId : repo.githubRepoId,
                fullName : repo.fullName,
                defaultBranch : repo.defaultBranch,
                installationId : installation.id,
                enabled : repo.isEnabled,
                triggerLabel : "ai-fix"
            })
        }

        return{
            msg : "watching successful"
        }
    }

}

