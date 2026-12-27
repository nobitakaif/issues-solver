import jwt from "@elysia/jwt";
import { prisma } from "@repo/db";
import Elysia, { status, t } from "elysia";
import { GithubServices } from "./service";
import {readFileSync} from "fs"
import { SignJWT, importPKCS8 } from 'jose'
import { join } from "path"
import { createPrivateKey, sign as nodeSign } from 'crypto'

const pem = readFileSync(process.env.GITHUB_PRIVATE_KEY_PATH!, 'utf-8')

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
        return redirect(`https://github.com/apps/${process.env.GITHUB_APP_SLUG}/installations/new?state=${state}`)
    })

    // .get("/callback", async ({ query, userId, jwt, redirect, status }) => {
    //     const state = await jwt.verify(query.state)
    //     if (!state || state.purpose !== "github" || state.userId !== userId || !query.code)
    //         return status(400, "Invalid request")

        
    //     const { access_token } = await fetch("https://github.com/login/oauth/access_token", {
    //         method: "POST",
    //         headers: { Accept: "application/json", "Content-Type": "application/json" },
    //         body: JSON.stringify({
    //             client_id: process.env.GITHUB_CLIENT_ID,
    //             client_secret: process.env.GITHUB_CLIENT_SECRET,
    //             code: query.code,
    //         }),
    //     }).then(r => r.json()) as { access_token?: string }
    //     if (!access_token) return status(400, "GitHub login failed")

    //     const gh = (path: string) =>
    //         fetch(`https://api.github.com${path}`, {
    //             headers: { Authorization: `Bearer ${access_token}` },
    //         }).then(r => r.json() as Promise<any>)

        
    //     const { installations } = await gh("/user/installations?per_page=100")
    //     const found = installations?.find((i: any) => String(i.id) === query.installation_id)
    //     if (!found) return status(403, "Not your installation")

    //     const ghUser = await gh("/user")
    //     await prisma.orm.public.User.where({ id: userId })
    //         .updateFirst({ githubUserId: String(ghUser.id) })

    //     const table = prisma.orm.public.Installation
    //     const githubInstallationId = String(found.id)
    //     let installation = await table.where({ githubInstallationId }).first()
    //     if (installation && installation.userId !== userId)
    //         return status(409, "Already connected to another account")
    //     installation ??= await table.create({
    //         githubInstallationId, accountLogin: found.account.login, userId,
    //     })

    //     const { repositories } = await gh(`/user/installations/${found.id}/repositories?per_page=100`)
    //     const repos = prisma.orm.public.Repository
    //     for (const r of repositories) {
    //         const githubRepoId = String(r.id)
    //         if (await repos.where({ githubRepoId }).first()) continue
    //         await repos.create({
    //             githubRepoId, fullName: r.full_name,
    //             defaultBranch: r.default_branch, installationId: installation.id,
    //         })
    //     }

    //     return redirect("http://localhost:3000/repos")
    // },{
    //     query: t.Object({
    //         code: t.String(),
    //         state: t.String(),
    //         installation_id: t.String(),
    //         setup_action: t.Optional(t.String()),
    //     })
    // })

    .get("/callback", async({query, userId})=>{
        const { code } = query
        console.log("-----------------reached here--------------------- ")
        console.log("code -> ", code)
        const res = GithubServices.githubCallback({code, userId})

        return  Response.redirect("http://localhost:3000")
        
    }, {
        query : t.Object({
            code : t.String()
        })
    })

    .get("/me", async ({ userId })=>{
        const res = await prisma.orm.public.Installation.first({
            userId : userId,
        })
        const avatar_url = res?.githubAvatarUrl
        return {
            avatarUrl : avatar_url
        }
    })
   
    .get('/my-repos', async({})=>{
        
    })

    