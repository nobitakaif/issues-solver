import jwt from "@elysia/jwt";
import { prisma } from "@repo/db";
import Elysia, { status, t } from "elysia";
import { GithubServices } from "./service";
import { GithubModel } from "./model";



export const github = new Elysia({ prefix: "/github" })
    .use(jwt({
        name: "jwt",
        secret: process.env.JWT_SECRET!
    }))
    .derive(async ({ cookie: { auth }, jwt }) => {
        if (!auth.value) {
            console.log("this user is not logged in no auth value", auth.value)
            return status(400, {
                msg: "your not logged in :("
            })
        }
        const token = auth.value as string

        try {
            const decodedToken = await jwt.verify(token)
            if (!decodedToken) {
                return status(401, {
                    msg: "invalid token!"
                })
            }
            console.log("userId -> ", decodedToken.userId)
            if (typeof decodedToken.userId !== "string") {
                return status(401, { msg: "invalid token!" })
            }
            return {
                userId: decodedToken.userId
            }
        }
        catch (e) {
            return status(401, {
                msg: "token incorrect!"
            })
        }
    })
    .get("/connect", async ({ userId, jwt, redirect }) => {
        const state = await jwt.sign({ userId, purpose: "github", exp: "10m" })
        return {
            url: `https://github.com/apps/${process.env.GITHUB_APP_SLUG}/installations/new?state=${state}`
        }
    })
    .get("/callback", async ({ query, userId, jwt }) => {
        const { code, state, installation_id } = query
        console.log("-----------------reached here--------------------- ")
        console.log("code -> ", code)
        if (!code || !state) return status(400, "Missing code or state")

        const payload = await jwt.verify(state)
        if (!payload || payload.purpose !== "github") return status(401, "Invalid or expired state")
        await GithubServices.githubCallback({ code, userId: payload.userId as string, installationId: installation_id })

        return Response.redirect("http://localhost:3000")

    }, {
        query: t.Object({
            code: t.String(),
            state: t.String(),
            installation_id: t.String()
        })
    })

    .get("/me", async ({ userId, status }) => {
        if (!userId) return status(401, "Please log in")

        const installation = await prisma.orm.public.Installation.first({ userId })

        return {
            connected: Boolean(installation),
            avatarUrl: installation?.githubAvatarUrl ?? null,
            username: installation?.accountLogin ?? null
        }
    })
    .get('/my-repos', async ({ query, userId, status }) => {
        const { count } = query
        const repos = await GithubServices.myRepos({ userId, count })
        if (!Array.isArray(repos)) return status(400, repos)
        return status(200, repos)
    }, {
        query: t.Object({
            count: t.Number({ minimum: 1, maximum: 100 })
        }),
        response : {
            200 : GithubModel.myReposSuccess,
            400 : GithubModel.myReposFailed
        }
    })

    .get('/search-repos', async ({ query, userId, status }) => {
        const res = await GithubServices.searchRepos({userId, search : query.search})
        return res
    }, {
        query: t.Object({ search: t.String({ minLength: 1 }) })
    })
    .delete("/disconnect", async ({ userId }) => {
        const res = await GithubServices.disconnectGithub({userId})
        return res
    })
    .post("/save-repo/", async ({ body }) => {
        console.log("user body ->", body)
        const res = GithubServices.saveRepo({repo : body})
        return res
    }, {
        body : GithubModel.saveRepoSchema
    })