# RepoArk

> One command, every GitHub repo, safe on your own disk, with a live dashboard that shows the backup as it runs.

```bash
npx repoark
```

---

## 1. The problem

Your code lives on GitHub, and GitHub alone is a single point of failure:

- **Account loss:** you get locked out (lost 2FA device, suspended account, compromised password) and every repo goes with it.
- **Accidental deletion:** you delete a repo or force-push over `main`, and the history is gone.
- **Leaving a job or org:** you lose access to repos you built and can't download them afterwards.
- **No offline copy:** no internet, GitHub outage, or a region block, and you can't get to your own code.
- **Doing it by hand is painful:** cloning 50+ repos one at a time, remembering which ones are private, and keeping them up to date is a chore nobody keeps doing.

Existing tools (`ghorg`, `gickup`, `python-github-backup`) solve the cloning part, but they need config files, a Go or Python toolchain, and you can't see what they're doing while they run.

## 2. What RepoArk does

RepoArk is an interactive CLI. You run it, answer a few questions, and it backs up **all** your repos to a folder you choose. Then it opens a local dashboard that shows each repo moving from GitHub to your disk in real time.

### The guided setup

| Step | What it asks | What it does with it |
|---|---|---|
| 1 | **GitHub username** | Looks you up and shows your public repo count straight away, with no login needed |
| 2 | **What to back up:** Public / Private / All | Private and All need a login (step 3). Public doesn't |
| 3 | **How to sign in:** reuse the `gh` CLI login, or paste a read-only token | Shows the exact permissions it needs before you paste anything |
| 4 | **How to clone:** HTTPS (token) or SSH (your existing key) | SSH uses your ssh-agent. RepoArk never reads your private key |
| 5 | **Shows the count:** e.g. *"Found 42 repos: 30 public, 12 private, about 1.8 GB"* | You see exactly what will happen before anything downloads |
| 6 | **Backup folder** e.g. `E:\repo-backup` | Checks free disk space against the estimated size and warns if it won't fit |
| 7 | **Confirm** | Starts the backup and opens the dashboard |

Run it again later and it only fetches what changed. New repos get cloned and existing ones get updated.

### The live dashboard

It opens at `http://127.0.0.1:<port>` in your browser:

- An animated card for each repo: **queued → cloning → done ✓ / failed ✗**
- Overall progress bar, MB transferred, current speed, ETA
- Counters: total / done / failed / skipped
- Filters: public · private · forks · archived
- A failed repo shows the real git error and a **Retry** button
- Dark and light themes, and it works on a phone screen

### Optional extras

- `repoark schedule`: registers a daily auto-backup (Windows Task Scheduler / cron / launchd)
- `repoark --org <name>`: backs up an organization's repos
- `repoark --no-ui`: plain terminal output, for servers and CI

## 3. Why it's useful

- **Zero setup:** `npx repoark`. No config file, no extra language runtime.
- **Complete copies:** each repo is a `git clone --mirror`, so every branch, tag and commit is saved. Restore with `git push --mirror <new-remote>`.
- **Safe to re-run:** a second run takes seconds, because only new commits are fetched.
- **You can see it working:** the dashboard shows what's backed up, what failed and why, so you don't just get silence and hope.
- **Good for developers, students and freelancers:** one command protects years of work.

## 4. Security

RepoArk handles access to your **private code**, so its security has to be easy to check.

### What it guarantees

| Area | Approach |
|---|---|
| **Least privilege** | Recommends a **fine-grained token** with only `Contents: Read` + `Metadata: Read`. It can't push, delete or change anything on GitHub |
| **No private key handling** | SSH mode uses your existing ssh-agent / `~/.ssh` setup. RepoArk **never asks you to paste an SSH private key** and never reads one |
| **Token storage** | Kept in the OS credential store (Windows Credential Manager / macOS Keychain / libsecret). It's never written to a plain-text file, a log, or the backup folder |
| **Token never in URLs** | The token is passed to git through an in-memory credential helper, never embedded in a clone URL that could end up in `.git/config` or process lists |
| **Dashboard is local only** | Bound to `127.0.0.1` (not your network), protected by a random one-time session token, and it shuts down when the backup ends |
| **No telemetry** | The only network traffic is to `api.github.com` and `github.com`. No analytics, no third-party servers |
| **Small, auditable code** | Few dependencies, all version-pinned, published to npm with **provenance** so you can verify the package came from the public source repo |

### What it doesn't protect (honest limits)

- **Backups are not encrypted at rest.** They're plain git repos on your disk. Anyone with access to that folder can read your private code. Turn on BitLocker / FileVault or use an encrypted drive.
- **Token scope depends on you.** If you reuse a `gh` CLI login or a classic token, it usually has *write* access too. RepoArk shows a warning in that case. A fine-grained read-only token is the safe choice.
- **It only backs up code.** Issues, PRs, wikis, releases and Actions secrets are not included in v1. Use GitHub's *Settings → Export account data* for those.
- **Like any npm package**, you're trusting its dependencies. Check provenance and pin versions.

**In short:** it's about as safe as your own `git clone`, because it uses the same git and the same credentials, with a read-only token and nothing leaving your machine. The weakest point is the backup folder itself, so keep it on an encrypted disk.

## 5. How it's built (for contributors)

| Part | Choice | Why |
|---|---|---|
| Runtime | Node.js 18+ | Built-in `fetch`, runs with `npx` |
| Prompts | `@inquirer/prompts` | Standard interactive CLI prompts |
| GitHub API | `@octokit/rest` | Repo listing, pagination, sizes |
| Cloning | System `git` via `child_process` | Real git, real progress output, no reimplementation |
| Dashboard | Built-in `http` server + Server-Sent Events + one static HTML page | Live updates with no frontend framework or build step |
| Credentials | OS keychain binding | No plain-text secrets |

```
repoark
├─ bin/repoark.js        CLI entry: wizard → backup → dashboard
├─ src/github.js         list repos, count, size estimate
├─ src/backup.js         mirror clone / update queue (3 at a time)
├─ src/server.js         127.0.0.1 server + SSE progress stream
└─ ui/index.html         animated dashboard
```

## 6. Roadmap

- **v1:** wizard, public/private/all, disk check, mirror backup, live dashboard
- **v1.1:** `schedule` command, org support, retry failed
- **v2:** issues/PRs/wiki export, encrypted backup archives, GitLab & Bitbucket

---

*Name check: `repoark` was free on npm on 2026-10-31. Claim it with `npm publish` before someone else does.*
