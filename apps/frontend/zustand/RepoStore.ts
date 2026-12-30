
import { create } from "zustand"
import { RepoState, RepoStore, RepoType } from "./state"
import { persist, createJSONStorage} from "zustand/middleware"

const defaultRepoState : RepoState= {
    repos : [],
    selectedId : [],
}

export const useRepoStore = create<RepoStore>()(
    persist(
        (set) =>({
            ...defaultRepoState,
            setRepo : (repos ) =>set({repos}),
            toggle : (id) => set((state)=>({
                selectedId : state.selectedId.includes(id) ? state.selectedId.filter((x) => x!==id) : [...state.selectedId,id]
            })),
            reset : () =>set({repos : [], selectedId : []})
        }),{
        name : "repo-store",
        storage : createJSONStorage(() => localStorage),
        skipHydration : true
    })
)