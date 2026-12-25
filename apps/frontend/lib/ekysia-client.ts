import { treaty } from "@elysiajs/eden"
import { type App } from "@repo/elysia/src/app"

// @ts-expect-error App and Eden resolve separate Elysia copies; retain App route typing.
export const client = treaty<App>("localhost:8000", {
    fetch: {
        credentials: "include"
    }
})