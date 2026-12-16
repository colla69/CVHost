# minion-army config for CVHost. Only the settings that differ from project.example/config.sh are here.

# Build, dependency and deploy files, and the .gitignore files that keep secrets out of this public repo.
# The CLAUDE.md files and the two package-lock.json files are not here: the loop merges changes to them
# after its review. Owner's decisions, 2026-12-16. A package.json change still waits for the owner.
# The infra/ part names its top-level files one by one, so infra/CLAUDE.md and infra/package-lock.json
# stay out; every file in an infra/ subfolder is owner-only. A new top-level infra/ file must be added.
OWNER_ONLY_PATHS='^(\.gitignore|.*/\.gitignore|DEPLOYMENT\.md|infra/(.*/.*|README\.md|cdk\.json|package\.json|tsconfig\.json|zone-records\.txt)|scripts/.*|frontend/(package\.json|vue\.config\.js|babel\.config\.js|\.eslintrc\.js|playwright\.config\.js|pom\.xml))$'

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
