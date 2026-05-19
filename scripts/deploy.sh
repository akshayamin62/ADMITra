#!/bin/bash
# ============================================================
# deploy.sh — Pull latest code and reload Nginx
# Usage:  bash scripts/deploy.sh
# ============================================================

set -euo pipefail

REPO_DIR="/var/www/ADMITra"
BRANCH="main"
NGINX_SERVICE="nginx"

echo "────────────────────────────────────────"
echo "  ADMITra Deploy Script"
echo "  $(date '+%Y-%m-%d %H:%M:%S')"
echo "────────────────────────────────────────"

# Navigate to repo
cd "$REPO_DIR" || { echo "[ERROR] Directory $REPO_DIR not found."; exit 1; }

# Pull latest changes
echo "[1/3] Pulling latest changes from $BRANCH..."
git fetch origin
git reset --hard "origin/$BRANCH"
echo "      Done."

# Fix file permissions
echo "[2/3] Setting file permissions..."
find "$REPO_DIR" -type f -exec chmod 644 {} \;
find "$REPO_DIR" -type d -exec chmod 755 {} \;
chown -R www-data:www-data "$REPO_DIR"
echo "      Done."

# Reload Nginx (no downtime)
echo "[3/3] Reloading Nginx..."
nginx -t && systemctl reload "$NGINX_SERVICE"
echo "      Done."

echo "────────────────────────────────────────"
echo "  Deploy successful!"
echo "────────────────────────────────────────"
