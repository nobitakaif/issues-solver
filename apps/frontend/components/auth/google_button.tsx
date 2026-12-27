"use client"
import { Button } from "@/components/ui/button";
import { client } from "@/lib/ekysia-client";
import { GoogleOAuthProvider, GoogleLogin, type CredentialResponse} from "@react-oauth/google"

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!

export default function GoogleButton(){

  
  return <div>
  <GoogleOAuthProvider clientId={googleClientId}>
    <GoogleLogin shape="pill" onSuccess={async(cre)=>{
        const res = client.api.v1.auth.google.callback.post({idToken : cre.credential!})
        console.log(res)
    }} >
    </GoogleLogin>
  </GoogleOAuthProvider>
    
  </div>
}