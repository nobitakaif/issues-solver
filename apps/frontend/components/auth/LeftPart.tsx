import { ArrowRight, Dot, Lock } from "lucide-react";
import { Label } from "../ui/label";

export function LeftPart(){
    return <div className="w-full bg-[#F4F5F7] rounded-r-2xl py-12 px-12 flex flex-col gap-5">
        <div className="py-2 ">
            <div className="flex flex-col gap-2">
                <Label className="text-[11px] text-[#3F3F46] rounded-xl border w-fit px-3 border-[#18181B]/9 font-mono bg-[#18181B]/5">label <ArrowRight className="h-3 w-3"/> worker <ArrowRight className="h-3 w-3" /> pull request</Label>
                <h1 className="text-[#18181B] text-[25px] leading-[1.2] tracking-[-0.03em] font-[Geist] font-semibold">
                    Turn labeled GitHub issues into <br />
                    merged pull request
                </h1>
                <span className="font-[Geist] text-sm text-[#52525B]">
                    Connect once. Whenever an issue gets the ai-fix label, our isolated <br />
                    worker clones your repo, writes the patch, runs checks, and opens <br />
                    a clean PR.
                </span>
            </div>
        </div>
        <div className="flex flex-col gap-3">
            {
                Item.map((u : any)=>(
                    <Card item={u} key={u.steps}/>
                ))
            }
        </div>
        <div className="flex items-center gap-2 text-[#52525B]">
            <Lock className="h-4 w-4"/>
            <span className="flex text-sm items-center"> Scoped GitHub App <Dot /> Ephemeral sandboxes <Dot /> Private</span>
        </div>
    </div>
}

const Item = [
    {
        steps : "01",
        title : "Label any issues with ai-fix",
        description : "Webhook detects the label on your connected repository instantly.",
        label : "ai-fix"
    },
    {
        steps : "02",
        title : "Worker clones & generates patch",
        description : "Isolated runner reads context, edits files, and verifies tests.",
        label : "running"
    },
    {
        steps : "03",
        title : "Clean pull request opened",
        description : "Review a concise summary and minimal diff directly on GitHub.",
        label : "PR #189"
    }
]

type Step = {
  steps: string;
  title: string;
  description: string;
  label: string;
};

export function Card({ item }: { item: Step }) {
  return (
    <div className="flex h-20.75 w-107.75 items-center gap-3.5 rounded-xl border border-zinc-900/5 bg-white/60 px-4 font-[Geist]">
      <span className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-zinc-900/5 font-mono text-[11px] text-zinc-700">
        {item.steps}
      </span>

      <div className="min-w-0 flex-1">
        <h3 className="text-[13px] font-medium text-zinc-900">{item.title}</h3>
        <p className="mt-0.5 text-xs leading-[1.4] text-zinc-500">
          {item.description}
        </p>
      </div>

      <span className="flex h-6 shrink-0 items-center rounded-full border border-zinc-900/9 bg-zinc-900/5 px-2.5 font-mono text-[11px] text-zinc-700">
        {item.label}
      </span>
    </div>
  );
}