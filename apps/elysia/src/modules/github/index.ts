import jwt from "@elysia/jwt";
import { prisma } from "@repo/db";
import Elysia, { status, t } from "elysia";
import { GithubServices } from "./service";
import {readFileSync} from "fs"
import { SignJWT, importPKCS8 } from 'jose'
import { join } from "path"
import { createPrivateKey, sign as nodeSign } from 'crypto'
import { App } from "@octokit/app";

const pem = readFileSync(process.env.GITHUB_PRIVATE_KEY_PATH!, 'utf-8')
const gh = new App({
    appId : process.env.GITHUB_APP_ID!,
    privateKey : pem
}) 

export const github = new Elysia({prefix : "/github"})
    .use(jwt({
            name : "jwt",
            secret : process.env.JWT_SECRET!
        }))
    .derive(async ({cookie : {auth}, jwt})=>{
        if(!auth.value){
            console.log("this user is not logged in no auth value", auth.value)
            return status(400, {
                msg : "your not logged in :("
            })
        }
        const token = auth.value as string 

        try{
            const decodedToken = await jwt.verify(token)
            if(!decodedToken){
                return status(401, {
                    msg : "invalid token!"
                })
            }
            console.log("userId -> ", decodedToken.userId)
            if (typeof decodedToken.userId !== "string") {
                return status(401, { msg: "invalid token!" })
            }
            return {
                userId : decodedToken.userId
            }
        }
        catch(e){
            return status(401, {
                msg : "token incorrect!"
            })
        }
    })
    .get("/connect", async ({ userId, jwt, redirect }) => {
        const state = await jwt.sign({ userId, purpose: "github", exp: "10m" })
        return {
            url :`https://github.com/apps/${process.env.GITHUB_APP_SLUG}/installations/new?state=${state}`
        }
    })
    .get("/callback", async({query, userId, jwt})=>{
        const { code, state, installation_id } = query
        console.log("-----------------reached here--------------------- ")
        console.log("code -> ", code)
        if (!code || !state) return status(400, "Missing code or state")

        const payload = await jwt.verify(state)
        if (!payload || payload.purpose !== "github") return status(401, "Invalid or expired state")
        await GithubServices.githubCallback({code, userId : payload.userId as string, installationId : installation_id})

        return  Response.redirect("http://localhost:3000")
        
    }, {
        query : t.Object({
            code : t.String(),
            state : t.String(), 
            installation_id : t.String()
        })
    })

    .get("/me", async ({ userId, status }) => {
        if (!userId) return status(401, "Please log in")

        const installation = await prisma.orm.public.Installation.first({ userId })

        return {
            connected: Boolean(installation),
            avatarUrl: installation?.githubAvatarUrl ?? null,
            username : installation?.accountLogin ?? null
        }
    })
    .get('/my-repos', async ({ query, userId, status }) => {
        const { count } = query
        const installation = await prisma.orm.public.Installation.first({ userId })
        if (!installation) return status(404, "Github not Connected")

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

        return repos
            .sort((a, b) => Date.parse(b.pushed_at ?? "") - Date.parse(a.pushed_at ?? ""))
            .slice(0, count)
            .map((r) => ({
                id: r.id,
                name: r.full_name,
                language: r.language,
                private: r.private,
                defaultBranch: r.default_branch,
                pushedAt: r.pushed_at,
            }))
    }, {
        query: t.Object({
            count: t.Number({ minimum: 1, maximum: 100 })
        })
    })

    .get('/search-repos', async ({ query, userId, status }) => {
        const installation = await prisma.orm.public.Installation.first({ userId })
        if (!installation) return status(404, "Github not Connected")

        const octokit = await gh.getInstallationOctokit(Number(installation.githubInstallationId))

        const { data } = await octokit.request("GET /search/repositories", {
            q: `${query.search} in:name user:${installation.accountLogin} fork:true`,
            sort: "updated",
            per_page: 5,
        })

        return data.items.map((r) => ({ id: r.id, name: r.full_name }))
    }, {
        query: t.Object({ search: t.String({ minLength: 1 }) })
    })
    .delete("/disconnect", async({ userId })=>{
        const installation = await prisma.orm.public.Installation.first({
            userId,
        })
        if(!installation) return status(404, "Github is not Connected")
        
        try{
            await gh.octokit.request("DELETE /app/installations/{installation_id}", {
                installation_id : Number(installation.githubInstallationId)
            })
        }
        catch(e : any){
            if(e.status !== 404) throw e
        }

        await prisma.orm.public.Installation.where({
            githubInstallationId : installation.githubInstallationId
        }).deleteFirst()
        return status(200, {
            disconnected : true
        })
    })