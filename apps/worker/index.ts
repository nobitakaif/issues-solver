import { execFile } from "node:child_process"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { promisify } from "node:util"

const run = promisify(execFile)

const dir = await mkdtemp(join(tmpdir(), "job-"))
let containerId = ""

function createContainer(repoURL : string){
    try {
        await run("git", ["clone", "--depth", "1", repoURL, dir])
        console.log("cloned into", dir)

        const { stdout } = await run("docker", [
            "run", "-d", "--memory=2g", "--cpus=2", "--pids-limit=512",
            "-w", "/work", "oven/bun:1", "sleep", "1800",
        ])
        containerId = stdout.trim()
        console.log("container:", containerId)

        await run("docker", ["cp", `${dir}/.`, `${containerId}:/work`])
        await run("docker", ["exec", containerId, "bun", "install", "--ignore-scripts"], {
            timeout: 5 * 60_000, maxBuffer: 10_000_000,
        })
        console.log("dependencies installed")
        //sent reqeust to python agent with container id, name and issues information
    } catch (e) {
        console.log("error ->", e)
    } finally {
        // if (containerId) await run("docker", ["rm", "-f", containerId])
        // await rm(dir, { recursive: true, force: true })
        console.log("test it now")
    }
}