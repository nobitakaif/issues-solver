import { Logo } from "./Logo";
import { Profile } from "./profile";
import { Steps } from "./steps";

export function Navbar(){
    return <div className="flex justify-center items-center mt-2 ">
            <div className="h-17 w-[98vw] bg-[#DCE0E7] shadow-2xl rounded-full flex items-center px-8 border-[#3F3F46] justify-between">
            <Logo/>
            <Steps/>
            <Profile/>
        </div>
    </div>
}