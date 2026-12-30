import { Elysia, status } from "elysia";
import { user } from "./modules/user";
import cors from "@elysia/cors";
import { github } from "./modules/github";
import { webhook } from "./modules/webhook";

export const app = new Elysia({prefix : "/api/v1"})
  .use(cors({
    origin : ["localhost:3000", "http://localhost:3000"],
    credentials : true
  }))
  .get("/health", async ()=>{
    return status(200, {
      msg : "server is up and running"
    })
  })
  .use(user)
  .use(github)
  .use(webhook)


export type App = typeof app

