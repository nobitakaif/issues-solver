
import { GitHub } from "@/components/github/ShowRepo";
import { Navbar } from "@/components/navbar/navbar";

export default function Page() {

  return <div className="h-screen flex flex-col gap-8">
    <Navbar/>
    <GitHub/>
  </div>
}