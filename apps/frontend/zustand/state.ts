
export type  RepoType = {
    id : number,
    name : string,
    language : string, 
    private : boolean,
    defaultBranch : string,
    pushedAt : string,
    installationId : string,
    enabled : boolean
}

export interface RepoState{
    repos : RepoType[]
    selectedId : number[]
}

export interface RepoAction{
    setRepo : (repos : RepoType[]) => void,
    toggle : (id : number) => void,
    reset : () => void,
}

export type RepoStore = RepoState & RepoAction
