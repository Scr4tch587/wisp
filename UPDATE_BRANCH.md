# How to Update Your Branch with Latest from GitLab

## Current Situation
- Your branch `feature/mcp-notion-integration-29` is **18 commits behind** `origin/main`
- You have uncommitted changes that need to be handled first

## Option 1: Stash Changes, Update, Then Reapply (Recommended)

```bash
# 1. Stash your current changes
git stash push -m "WIP: Notion integration changes"

# 2. Merge the latest from main into your branch
git merge origin/main

# OR use rebase to keep a cleaner history:
# git rebase origin/main

# 3. Reapply your stashed changes
git stash pop

# 4. Resolve any conflicts if they occur
```

## Option 2: Commit Your Changes First, Then Update

```bash
# 1. Commit your current changes
git add .
git commit -m "feat: Update test_supabase_wisps.py and Notion integration"

# 2. Merge the latest from main
git merge origin/main

# OR use rebase:
# git rebase origin/main
```

## Option 3: Check What Files Changed in Main (Before Updating)

```bash
# See what files were changed in the commits you're missing
git diff --name-only HEAD..origin/main

# See detailed changes in a specific file
git diff HEAD..origin/main -- path/to/file
```

## Verify After Update

```bash
# Check that you're up to date
git log --oneline HEAD..origin/main
# Should return nothing if you're up to date

# Check your branch status
git status
```

## If Conflicts Occur

```bash
# See conflicted files
git status

# Resolve conflicts in your editor, then:
git add <resolved-files>
git commit  # (if merging) or git rebase --continue (if rebasing)
```

