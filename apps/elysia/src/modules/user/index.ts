import Elysia, { status } from "elysia";
import { UserModels } from "./models";
import { UserService } from "./service";
import jwt from "@elysia/jwt";


export const user = new Elysia({prefix : "/auth"})
    .post("/email",async ({body})=>{
        const { email , password } = body
        const res = await UserService.loginViaEmail({email, password})
        
        if(res.status == 200){
            return status(200,{
                userId : "User123",
                msg : "user is successfully logged in ",
                status : 200
            })
        }
        
        return status(400, {
            msg : res.msg,
            status : res.status
        })
    },{
        body : UserModels.userEmailSchema,
        response : {
            200 : UserModels.userEmailSuccess,
            400 : UserModels.userEmailFailed
        }
    })
    .use(jwt({
        name : "jwt",
        secret : process.env.JWT_SECRET!
    }))
    .post("/google/callback", async({body, jwt, cookie : { auth }})=>{
        const res = await UserService.loginViaGoogle(body)
    },{
        body : UserModels.googleLoginSchema
    })