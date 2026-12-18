#!/bin/bash
# Publish a folder of recordings (DIR/audio/<lang>/<id>.mp3 and DIR/audio/index.json) as the whole
# of the audio branch: one fresh commit with no parent, force-pushed, so the branch only ever
# holds today's recordings and the repo's history doesn't grow.
#   bash tools/audio_branch.sh DIR [REPO_URL]
set -e
D=$(cd "$1" && pwd); HERE=$(cd "$(dirname "$0")" && pwd)
URL=${2:-$(git -C "$HERE/.." remote get-url origin)}
W=$(mktemp -d); cd "$W"; git init -q; git checkout -q -b audio
cp -r "$D/audio" audio
# the deploy Action rides along once main has it, so a push here redeploys the site
if [ -f "$HERE/../.github/workflows/pages.yml" ]; then mkdir -p .github/workflows; cp "$HERE/../.github/workflows/pages.yml" .github/workflows/; fi
git add -A; git -c user.name="${GIT_AUTHOR_NAME:-Claude}" -c user.email="${GIT_AUTHOR_EMAIL:-noreply@anthropic.com}" commit -q -m "Read aloud recordings for the current stories

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q --force "$URL" audio:audio
echo "audio branch now $(git rev-parse --short HEAD), $(du -sh audio | cut -f1)"
cd /; rm -rf "$W"
