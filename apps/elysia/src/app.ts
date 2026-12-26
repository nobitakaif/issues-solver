import { Elysia } from "elysia";
import { user } from "./modules/user";
import cors from "@elysia/cors";

export const app = new Elysia({prefix : "api/v1"})
  .use(cors({
    origin : ["localhost:3000", "http://localhost:3000"],
    credentials : true
  }))
  .use(user)


export type App = typeof app

