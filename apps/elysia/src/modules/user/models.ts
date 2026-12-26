import { t, UnwrapSchema } from "elysia";

export namespace UserModels{
    export const userEmailSchema = t.Object({
        email : t.String({format : "email"}),
        password : t.String({maxLength : 60, minLength : 8})
    })
    export type UserEmailSchema = UnwrapSchema<typeof userEmailSchema>

    export const userEmailSuccess = t.Object({
        userId : t.String(),
        msg : t.String({}),
        status : t.Number({default : 200})
    })
    export type UserEmailSuccess = UnwrapSchema<typeof userEmailSuccess>

    export const userEmailFailed = t.Object({
        error : t.Optional(t.Any()),
        msg : t.String(),
        status : t.Number({default: 400})
    })
    export type UserEmailFailed = UnwrapSchema<typeof userEmailFailed>

    export const googleLoginSchema = t.Object({
        idToken : t.String()
    })
    export type GoogleLoginSchema = UnwrapSchema<typeof googleLoginSchema>

    export const googleLoginSuccess = t.Object({
        msg : t.String(),
        status : t.Number({default : 200}),
        name : t.String(),
        userId : t.Optional(t.String())
    })
    export type GoogleLoginSuccess = UnwrapSchema<typeof googleLoginSuccess>

    export const googleLoginFailed = t.Object({
        msg : t.String(),
        error : t.Optional(t.Any()),
        status : t.Number({default:400})
    })
    export type GoogleLoginFailed = UnwrapSchema<typeof googleLoginFailed>

    export const userSuccess = t.Object({
        name : t.String(),
        email : t.String(),
        avatarUrl : t.String()
    })
    export type UserSuccess= UnwrapSchema<typeof userSuccess>

    export const userFailed = t.Object({
        msg : t.String(),
        error : t.Optional(t.Any())
    })
    export type UserFailed = UnwrapSchema<typeof userFailed>
    
}