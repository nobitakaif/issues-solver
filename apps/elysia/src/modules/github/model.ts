import { t, UnwrapSchema } from "elysia";


export namespace GithubModel {
    export const myReposSuccess = t.Array(t.Object({
        id: t.Number(),
        name: t.String(),
        language: t.String(),
        private: t.Boolean(),
        defaultBranch: t.String(),
        pushedAt: t.String(),
    }))
    export type MyRepoSuccess = UnwrapSchema<typeof myReposSuccess>

    export const myReposFailed = t.Object({
        status : t.Numeric(),
        msg : t.String()
    })
    export type MyReposFailed = UnwrapSchema<typeof myReposFailed>

    export const searchRepoSuccess  = t.Array(t.Object({
        id: t.Number(), 
        name: t.String() 
    }))
    export type SearchRepoSuccess = UnwrapSchema<typeof searchRepoSuccess>

    export const searchReposFailed = t.Object({
        status : t.Number(),
        msg : t.String()
    })
    export type SearchRepoFailed = UnwrapSchema<typeof searchReposFailed>
}