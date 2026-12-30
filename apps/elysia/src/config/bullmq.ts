
import { Queue } from "bullmq"

export const queue = new Queue("fix-issue", {
    connection : {
        host : "localhost",
        port : 6379
    }
});


