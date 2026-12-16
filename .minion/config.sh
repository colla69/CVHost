# minion-army config for CVHost. Only the settings that differ from project.example/config.sh are here.

# Deploy files, the lint and test config, and the .gitignore files that keep secrets out of this public repo.
# The owner decided on 2026-12-16 that the loop merges changes to the CLAUDE.md files, to the lock files
# (security updates), and to package.json and vue.config.js in frontend/.
# The infra/ part matches every file there except infra/CLAUDE.md and infra/package-lock.json.
OWNER_ONLY_PATHS='^(\.gitignore|.*/\.gitignore|DEPLOYMENT\.md|infra/([^Cp]|C[^L]|p[^a]|pa[^c]|package[^-]|.*/).*|scripts/.*|frontend/(babel\.config\.js|\.eslintrc\.js|playwright\.config\.js|pom\.xml))$'

# The checks of CLAUDE.md and CI: lint, build, the Playwright tests, and the CDK type-check.
# npm install regenerates a lockfile after a package.json edit: on 2026-12-11 the fixer looped five times
# on PR #95 because it could edit package.json but not update the lockfile.
WORKER_TOOLS=(
  'Bash(npm --prefix frontend ci)'
  'Bash(npm --prefix frontend install)'
  'Bash(npm --prefix frontend run lint)'
  'Bash(npm --prefix frontend run lint -- --no-fix)'
  'Bash(npm --prefix frontend run build)'
  'Bash(npm --prefix frontend test)'
  'Bash(npm --prefix frontend test -- *)'
  'Bash(npm --prefix infra ci)'
  'Bash(npm --prefix infra install)'
  'Bash(npx --prefix infra tsc --noEmit -p infra)'
  # Read-only lookups and dependency updates. On 2026-12-16 the worker on #131 stopped because
  # npm view and npm ls needed an approval nobody could give, and the worker on #129 could not run
  # the staging build.
  'Bash(npm view:*)'
  'Bash(npm --prefix frontend ls:*)'
  'Bash(npm --prefix infra ls:*)'
  'Bash(npm --prefix frontend update:*)'
  'Bash(npm --prefix infra update:*)'
  'Bash(npm --prefix frontend run build:staging)'
)
