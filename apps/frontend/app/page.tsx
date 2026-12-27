"use client"
import { Button } from "@/components/ui/button";
import { UserProfile } from "@/components/user/user_info";
import { client } from "@/lib/ekysia-client";

export default function Page(){

  return <div>
    <UserProfile/>
    <Button onClick={() => {
      window.location.href = "http://localhost:8000/api/v1/github/connect"
    }}>Connect with github</Button>
  </div>
}