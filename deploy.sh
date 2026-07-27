#!/bin/bash
# ASPEN Service Page — one-command Firebase deploy
# Usage:  bash deploy.sh
set -e
cd "$(dirname "$0")"

echo "==> Step 1/4: Downloading page images..."
mkdir -p public/images
dl() { [ -s "public/images/$1" ] || curl -sfL -o "public/images/$1" "$2"; }
dl logo.jpg            "https://static.wixstatic.com/media/1df144_7df9fb4c7005490ebc4bef024b5197c5~mv2.jpg/v1/fill/w_372,h_108,al_c,q_90/logo.jpg"
dl dashboard.png       "https://static.wixstatic.com/media/1df144_348dde44031949009b052789e2ec1888~mv2.png/v1/fill/w_1600,h_924,al_c,q_95/dashboard.png"
dl mobile-workorder.png "https://static.wixstatic.com/media/1df144_a540e46312c2480aa846664ac9b37817~mv2.png/v1/crop/x_0,y_0,w_524,h_604/fill/w_524,h_604,al_c,q_95/mobile.png"
dl tech-mobile.png     "https://static.wixstatic.com/media/1df144_34fa1da1ee5e4c82aa8aca9ff3aaaa59~mv2.png/v1/fill/w_762,h_634,al_c,q_95/tech.png"
dl service-queue.png   "https://static.wixstatic.com/media/1df144_60c027bfa4da4299a2ac8c026394654b~mv2.png/v1/crop/x_0,y_0,w_875,h_803/fill/w_875,h_803,al_c,q_95/queue.png"
dl warranty-mobile.png "https://static.wixstatic.com/media/1df144_e3705d79a3d94f648b8e339348ebd39c~mv2.png/v1/fill/w_1200,h_402,al_c,q_95/warranty.png"
dl logo-footer.png     "https://static.wixstatic.com/media/1df144_898b8080ce1c4855ab5256b6fbc3bd20~mv2.png/v1/fill/w_312,h_98,al_c,q_95/footer.png"
echo "    Done. $(ls public/images | wc -l | tr -d ' ') images ready."

echo "==> Step 2/4: Firebase login (a browser window will open)..."
npx -y firebase-tools login

echo "==> Step 3/4: Setting up project..."
DEFAULT_ID="aspen-service-page-$(date +%s | tail -c 5)"
read -p "    Firebase project ID [press Enter to create '$DEFAULT_ID']: " PROJECT_ID
PROJECT_ID=${PROJECT_ID:-$DEFAULT_ID}
npx -y firebase-tools projects:create "$PROJECT_ID" --display-name "ASPEN Service Page" 2>/dev/null || echo "    (using existing project '$PROJECT_ID')"
printf '{\n  "projects": { "default": "%s" }\n}\n' "$PROJECT_ID" > .firebaserc

echo "==> Step 4/4: Deploying..."
npx -y firebase-tools deploy --only hosting --project "$PROJECT_ID"

echo ""
echo "✅ Live at: https://$PROJECT_ID.web.app"
