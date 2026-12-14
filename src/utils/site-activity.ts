import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";

function readRepoHeadCommitIso(repoDir: string): string | undefined {
  if (!existsSync(join(repoDir, ".git"))) return undefined;
  try {
    const iso = execFileSync(
      "git",
      ["-c", `safe.directory=${repoDir.replace(/\\/g, "/")}`, "log", "-1", "--format=%cI"],
      { cwd: repoDir, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).trim();
    return iso && !Number.isNaN(Date.parse(iso)) ? iso : undefined;
  } catch {
    return undefined;
  }
}

/**
 * 获取全站最近一次真实提交时间（ISO 8601）：
 * 比较主仓库与私有内容仓库（content/）的 HEAD commit 时间，取较新者。
 * 定时追番构建不产生新 commit，因此不会污染「最后活动」时间。
 */
export function getLatestCommitIso(fallbackDate?: Date): string {
  const candidates: string[] = [];
  const mainIso = readRepoHeadCommitIso(process.cwd());
  if (mainIso) candidates.push(mainIso);

  const contentIso = readRepoHeadCommitIso(resolve(process.cwd(), "content"));
  if (contentIso) candidates.push(contentIso);

  if (candidates.length > 0) {
    candidates.sort((a, b) => Date.parse(b) - Date.parse(a));
    return candidates[0];
  }

  return fallbackDate && !Number.isNaN(fallbackDate.valueOf())
    ? fallbackDate.toISOString()
    : "";
}
