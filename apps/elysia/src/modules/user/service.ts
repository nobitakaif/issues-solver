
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

    static async loginViaGoogle(body : UserModels.GoogleLoginSchema){
        try{
            const ticket = await GoogleOAuthClient.verifyIdToken({
                idToken : body.idToken,
                audience : clientId
            })
            const payload = ticket.getPayload()

            console.log(payload)
            
            // const user = await prisma.orm.public.User.create({
            //     email : payload?.email!,
            //     emailVerified : payload?.email_verified!,
            //     googleId : payload?.sub
            // })
        }catch(e){
            
        }
        
    }
}