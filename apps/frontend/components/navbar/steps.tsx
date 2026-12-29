import { Dot, Minus } from "lucide-react"

const items = [
    {
        steps : 1,
        name : "Google Account"
    },
    {
        steps : 2,
        name : "GitHub & Repo"
    },
    {
        steps : 3,
        name : "Dashboard"
    },
]

export function Steps(){
    return <div className="flex items-center justify-center gap-2 ">
        {
            items.map((el)=>(
                <div className={`flex gap-2 items-center ${el.steps==2 ? "text-black text-xl" : "text-gray-500"}`} key={el.steps}>
                    <Dot />
                    <span>{el.steps}</span>
                    <span>{el.name}</span>
                    {el.steps!=3 ? <Minus /> : ""}
                </div>
            ))
        }
    </div>
}