import { Worker } from "bullmq"
import { prisma } from "@repo/db"


const worker = new Worker("fix-issue", async ({data}) =>{
    const jobs = prisma.orm.public.Job
    await jobs.where({
        id : data.jobId
    }).updateFirst({
        status : "running"
    })
    
    
    console.log("picked job", data.jobId)


}, {
    connection : {
        host : "localhost", 
        port : 6379
    }
})

worker.on("failed", (job, err) => console.log("failed:", job?.id, err.message))
console.log("worker waiting for jobs...")