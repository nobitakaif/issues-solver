import Elysia from "elysia";

export const webhook = new Elysia({prefix : "/github/webhook"})
    .post("/", async({request})=>{
        const raw = request.text()
        
    })