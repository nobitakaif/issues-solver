import Elysia from "elysia";
import { WebhookService } from "./service";

export const webhook = new Elysia({prefix : "/webhook"})
    .post("/", async({request})=>{
        
        const res = await WebhookService.issuesLabel({request})

        return res
        
    }, {
        parse : "none"
    })