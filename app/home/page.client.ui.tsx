import { PageProps } from "../types";

export default function HomeUI({ issues, zenhubIssueCreated }: PageProps) {
  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex w-full flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">

        <div className="flex w-full flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs w-full text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            <code className="rounded w-full bg-black/6 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/8">
              Zenhub Issues
            </code>{" "}
          </h1>
          <ul className="w-full text-sm leading-8 text-zinc-600 dark:text-zinc-400">
            {issues.map((issue) => (
            <li key={issue.id}>
              #{issue.number} {issue.title} — {issue.state}
              {issue.estimate != null && ` (${issue.estimate} pts)`}
            </li>
          ))}
          </ul>
        </div>

        <div className="flex w-full flex-col items-center gap-6 text-center sm:items-start sm:text-left">
        <h1 className="max-w-xs w-full text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            <code className="rounded w-full bg-black/6 px-1.5 py-0.5 font-mono text-[0.9em] dark:bg-white/8">
              Newly Created issue
            </code>{" "}
          </h1>
          {zenhubIssueCreated && <ul className="w-full text-sm leading-8 text-zinc-600 dark:text-zinc-400">
              #{zenhubIssueCreated.number} {zenhubIssueCreated.title} — {zenhubIssueCreated.state}
              {zenhubIssueCreated.estimate != null && ` (${zenhubIssueCreated.estimate} pts)`}
          </ul>}
        </div>
      </main>
    </div>
  );
}
