import Elysia, { status, t } from "elysia";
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

        if(res.status == 200 && 'name' in res){

            const token = await jwt.sign({userId : res.userId})

            auth.set({
                value : token,
                httpOnly : true,
                maxAge : 7 * 84600, 
                path : "/"
            })
            
            return status(200, {
                msg : res.msg,
                name : res?.name,
                status : res.status
            })
        }
        return status(400, {
            msg : res.msg,
            status : res.status
        })
    },{
        body : UserModels.googleLoginSchema,
        response : {
            200 : UserModels.googleLoginSuccess,
            400 : UserModels.googleLoginFailed
        }
    })
    .derive(async ({cookie : {auth}, jwt})=>{
        if(!auth.value){
            console.log("this user is not logged in no auth value", auth.value)
            return status(400, {
                msg : "your not logged in :("
            })
        }
        const token = auth.value as string 

        try{
            const decodedToken = await jwt.verify(token)
            if(!decodedToken){
                return status(401, {
                    msg : "invalid token!"
                })
            }
            console.log("userId -> ", decodedToken.userId)
            if (typeof decodedToken.userId !== "string") {
                return status(401, { msg: "invalid token!" })
            }
            return {
                userId : decodedToken.userId
            }
        }
        catch(e){
            return status(401, {
                msg : "token incorrect!"
            })
        }
    })
    .get("/me", async({headers, cookie : {auth},userId})=>{

        const res = await UserService.getUserData({userId : userId})
        
        if('email' in res){
            return status(200, {
                avatarUrl : res.avatarUrl,
                name : res.name,
                email : res.email
            })
        }
        return status(400, {
            msg : res.msg
        })
        
    }, {
        cookie : t.Object({
            auth : t.String()
        }),
        response : {
            200 : UserModels.userSuccess,
            400 : UserModels.userFailed
        }
    })