import { prisma } from "@repo/db"
import { status } from "elysia"
import { createHmac, timingSafeEqual } from "node:crypto"
import { queue } from "../../config/bullmq"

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
        const event = request.headers.get("x-github-event")
        if(event !== "issues") return `ignored : event is ${event}`

        const { action, label, issue, repository } = JSON.parse(raw)

        if(action !== "labeled") return `ignored : action is ${action}`

        const repo = await prisma.orm.public.Repository.where({
            githubRepoId : String(repository.id)
        }).first()

        // if(!repo?.enabled || label?.name !== repo.triggerLabel) return "ignored" 

        console.log("repo:", repo?.fullName, "| enabled:", repo?.enabled, "| label:", label?.name)

        if (!repo) return "ignored: repo not in database"
        if (!repo.enabled) return "ignored: repo not enabled"
        if (label?.name !== repo.triggerLabel) return `ignored: label is ${label?.name}`
        
        const jobs = prisma.orm.public.Job.where({
            repositoryId : repo.id, issueNumber : issue.number
        })

        const existing = await jobs.all()

        if(existing.some( j => j.status === "queued" || j.status === "running")) return "duplicate"
        const job = await prisma.orm.public.Job.create({
            repositoryId : repo.id, issueNumber : issue.number, issueTitle : issue.title
        })
        await queue.add("fix", {
            jobId : job.id
        },{
            attempts : 3, backoff : {  type : "exponential" }
        })
        return "queued"
    }
}