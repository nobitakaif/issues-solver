import { prisma } from "@repo/db"

export abstract class GithubServices{
    static async githubCallback({ code, userId } : {code : string, userId : string}){
        const { access_token } = await fetch("https://github.com/login/oauth/access_token",{
            method : "POST",
            headers : {
                "Content-Type" : "application/json",
                Accept : "application/json"
            },
            body : JSON.stringify({
                client_id : process.env.GITHUB_CLIENT_ID!,
                client_secret : process.env.GITHUB_CLIENT_SECRET!,
                code : code,
                redirect_uri : "http://localhost:8000/api/v1/github/callback"
            })
        }).then(r => r.json()) as {access_token? : string}

        console.log("access token -> ",access_token)
        
        const userData = await fetch("https://api.github.com/user", {
            method : "GEt",
            headers : {
                Authorization : `Bearer ${access_token}`,
                Accept : 'application/vnd.github+json'
            }
        }).then(r => r.json()) 

        const emailsRes = await fetch("https://api.github.com/user/emails", {
            headers: { Authorization: `Bearer ${access_token}` },
        });
        const emails = await emailsRes.json();

        console.log("user information -> ",userData)
        
        console.log("email ",emails)
        const isExist = await prisma.orm.public.Installation.upsert({
            create : {
                accountLogin : userData.login,
                githubInstallationId : userData.id,
                userId : userId,
                githubEmail : emails[0].email,
                githubAvatarUrl : userData.avatar_url
            },
            update : {
                accountLogin : userData.login,
                githubInstallationId : userData.id,
                userId : userId,
                githubAvatarUrl : userData.avatar_url,
                githubEmail : emails[0].email
            },
            conflictOn:['githubInstallationId']
        })

        return {
            githubId : isExist.id,
            githubProfile : isExist.githubAvatarUrl
        }

        
    }
}

