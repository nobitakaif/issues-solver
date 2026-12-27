"use client";
import { client } from "@/lib/ekysia-client";
import { GoogleOAuthProvider, GoogleLogin } from "@react-oauth/google";

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!;

export default function GoogleButton() {
  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <GoogleLogin
        theme="outline"
        size="large"
        shape="rectangular"
        text="continue_with"
        logo_alignment="center"
        width="396"
        onSuccess={async (cre) => {
          const res = await client.api.v1.auth.google.callback.post({
            idToken: cre.credential!,
          });
          console.log(res);
        }}
        onError={() => console.log("Google login failed")}
      />
    </GoogleOAuthProvider>
  );
}