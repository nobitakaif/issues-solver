import { prisma } from "@repo/db"
import { status } from "elysia"
import { createHmac, timingSafeEqual } from "node:crypto"

export abstract class WebhookService{
    static async issuesLabel({ request} : { request : any}){
        const raw = await request.text()
        const expected = Buffer.from("sha256=" + createHmac("sha256", process.env.GITHUB_WEBHOOK_SECRET!).update(raw).digest("hex"))
        console.log("expected -> ", expected)

        const received = Buffer.from(request.headers.get("x-hub-signature-256") ?? "")
        console.log("received -> ", received)

        if(expected.length !== received.length || !timingSafeEqual(expected, received)){
            return status(401,"Bad Signature")
        }

        if(request.headers.get("x-github-event") !== "issues") return "ignored"

        const { action, label, issue, repository } = JSON.parse(raw)

        if(action !== "labeled") return "ignored"

        const repo = await prisma.orm.public.Repository.where({
            githubRepoId : String(repository.id)
        }).first()

        if(!repo?.enabled || label?.name !== repo.triggerLabel) return "ignored" 

        const jobs = prisma.orm.public.Job.where({
            repositoryId : repo.id, issueNumber : issue.number
        })

        const existing = await jobs.all()

        if(existing.some( j => j.status === "queued" || j.status === "running")) return "duplicate"
        await prisma.orm.public.Job.create({
            repositoryId : repo.id, issueNumber : issue.number, issueTitle : issue.title
        })
        return "queued"
    }
}