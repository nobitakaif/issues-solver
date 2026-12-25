import { Elysia } from "elysia";
import { user } from "./modules/user";

export const app = new Elysia()
  .use(user)


export type App = typeof app

