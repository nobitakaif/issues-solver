
import { prisma } from "@repo/db";
import { UserModels } from "./models";
import { GoogleAuth, OAuth2Client } from "google-auth-library";


const clientId = process.env.GOOGLE_CLIENT_ID
const GoogleOAuthClient = new OAuth2Client(clientId)

export abstract class UserService {
    static async loginViaEmail(body : UserModels.UserEmailSchema) : Promise<UserModels.UserEmailSuccess |UserModels.UserEmailFailed>{
        try{
            const hashPassword = await Bun.password.hash(body.password)
            const res = await prisma.orm.public.User.create({
                email : body.email,
                passwordHash : hashPassword,
            })
            return {
                msg : "you're successfully logged-in",
                userId : res.id,
                status : 200
            }
        }catch(e){
            return {
                msg: "something happened wrong !",
                status : 400,
                error : e
            }
        }
    }

    static async loginViaGoogle(body: UserModels.GoogleLoginSchema): Promise<UserModels.GoogleLoginSuccess | UserModels.GoogleLoginFailed> {
        try {
            const ticket = await GoogleOAuthClient.verifyIdToken({
                idToken: body.idToken,
                audience: clientId
            })
            const payload = ticket.getPayload()

            if (!payload?.email || !payload.email_verified) {
                return { msg: "Invalid Google account", status: 400 }
            }

            const googleId = payload.sub
            const email = payload.email.toLowerCase()
            const profile = { name: payload.name ?? null, avatarUrl: payload.picture ?? null }
            const users = prisma.orm.public.User

            let user = await users.where({ googleId }).first()

            if (user) {
                user = await users.where({ id: user.id }).updateFirst(profile)
            } else {
                const existing = await users.where({ email }).first()

                if (existing && (!existing.emailVerified || existing.googleId)) {
                    return { msg: "Please log in the way you signed up", status: 400 }
                }

                user = existing
                    ? await users.where({ id: existing.id }).updateFirst({ googleId, ...profile })
                    : await users.create({ email, googleId, emailVerified: true, ...profile })
            }

            if (!user) {
                return { msg: "Something went wrong", status: 400 }
            }

            return { msg: "You're successfully logged in", name: user.name ?? email, status: 200, userId : user.id }
        } catch (e) {
            console.error(e)
            return { msg: "Something went wrong, please try again", status: 400 }
        }
    }

    static async getUserData({ userId } : {userId : string} ) : Promise<UserModels.UserSuccess | UserModels.UserFailed>{
        try{
            const user = await prisma.orm.public.User.select("avatarUrl", "email", "name").where({
                id : userId
            }).first()
            
            if(!user){
                return {
                    msg : "something went wrong",
                }
            }
            
            return {
                avatarUrl : user.avatarUrl!,
                email : user.email,
                name : user.name!,
            }
        }
        catch(e){
            return {
                msg : "something went wrong!",
            }
        }
    }

}