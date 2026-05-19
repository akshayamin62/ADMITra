# ADMITra — VPS Deployment Guide
**Domain:** admitra.io  
**Server:** Hostinger KVM 2 VPS  
**Web Root:** `/var/www/ADMITra`  
**Stack:** Nginx + PHP-FPM + Let's Encrypt SSL  

---

## Prerequisites

| Item | Status |
|---|---|
| Hostinger KVM 2 VPS provisioned | ✅ |
| GitHub repo created | ✅ |
| Code pulled to `/var/www/ADMITra` | ✅ |
| Domain `admitra.io` purchased | ✅ |
| **DNS A record** `admitra.io` → VPS IP | ⬜ |
| **DNS A record** `www.admitra.io` → VPS IP | ⬜ |

> **Get your VPS IP** from the Hostinger panel → VPS → Overview.

---

## Step 1 — Point DNS to Your VPS

In your domain registrar's DNS panel (or Hostinger DNS if managed there), add:

| Type | Name | Value | TTL |
|---|---|---|---|
| A | `@` | `<YOUR_VPS_IP>` | 300 |
| A | `www` | `<YOUR_VPS_IP>` | 300 |

DNS propagation takes **5–30 minutes** (up to 48 h globally).  
Verify with: `nslookup admitra.io`

---

## Step 2 — Connect to VPS

```bash
ssh root@<YOUR_VPS_IP>
```

---

## Step 3 — Update System & Install Nginx + PHP

```bash
apt update && apt upgrade -y

# Install Nginx
apt install -y nginx

# Install PHP 8.2 + FPM (for backup/ form handlers)
apt install -y php8.2-fpm php8.2-common php8.2-curl php8.2-mbstring

# Verify services are running
systemctl status nginx
systemctl status php8.2-fpm
```

---

## Step 4 — Set File Permissions

```bash
chown -R www-data:www-data /var/www/ADMITra
find /var/www/ADMITra -type f -exec chmod 644 {} \;
find /var/www/ADMITra -type d -exec chmod 755 {} \;
```

---

## Step 5 — Install Nginx Configuration

Copy the config file from the repo to Nginx's sites directory:

```bash
cp /var/www/ADMITra/nginx/admitra.io.conf /etc/nginx/sites-available/admitra.io
```

> **Note:** SSL certificate paths in the config will be populated by Certbot in Step 7.  
> For now, create a **temporary HTTP-only** config to allow Certbot to verify your domain:

```bash
cat > /etc/nginx/sites-available/admitra.io << 'EOF'
server {
    listen 80;
    listen [::]:80;
    server_name admitra.io www.admitra.io;

    root /var/www/ADMITra;
    index index.html;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        try_files $uri $uri/ $uri.html =404;
    }
}
EOF
```

Enable the site and reload:

```bash
# Disable default site
ln -sf /etc/nginx/sites-available/admitra.io /etc/nginx/sites-enabled/admitra.io
rm -f /etc/nginx/sites-enabled/default

# Test config syntax
nginx -t

# Reload Nginx
systemctl reload nginx
```

---

## Step 6 — Configure Firewall (UFW)

```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'   # opens port 80 and 443
ufw --force enable
ufw status
```

---

## Step 7 — Install SSL Certificate (Let's Encrypt)

```bash
apt install -y certbot python3-certbot-nginx

certbot --nginx -d admitra.io -d www.admitra.io \
  --non-interactive \
  --agree-tos \
  --email your@email.com \
  --redirect
```

> Replace `your@email.com` with your real email for renewal notifications.

Certbot will:
1. Verify domain ownership via HTTP challenge
2. Issue and install the SSL certificate
3. **Automatically rewrite** the Nginx config to enable HTTPS

After Certbot finishes, **replace** the auto-generated config with the hardened one from the repo:

```bash
cp /var/www/ADMITra/nginx/admitra.io.conf /etc/nginx/sites-available/admitra.io
nginx -t && systemctl reload nginx
```

---

## Step 8 — Verify SSL Auto-Renewal

Certbot installs a systemd timer that auto-renews certificates before expiry.

```bash
# Check renewal timer
systemctl status certbot.timer

# Do a dry-run renewal test
certbot renew --dry-run
```

---

## Step 9 — Verify the Website

```bash
# Check Nginx is serving the site
curl -I https://admitra.io

# Should return: HTTP/2 200
```

Open in browser: **https://admitra.io**

---

## Updating the Website (After Code Changes)

Every time you push changes to GitHub, SSH into the VPS and run:

```bash
bash /var/www/ADMITra/scripts/deploy.sh
```

Or pull manually:

```bash
cd /var/www/ADMITra
git pull origin main
systemctl reload nginx
```

### Optional — Set Up a GitHub Actions Auto-Deploy

See [GitHub Actions SSH Deploy](#) or use a webhook to trigger `deploy.sh` automatically on every push.

---

## Directory Structure on VPS

```
/var/www/ADMITra/          ← web root
├── index.html
├── about.html
├── assets/
│   ├── css/
│   ├── images/
│   └── js/
├── backup/                ← blocked from public (see nginx config)
├── nginx/
│   └── admitra.io.conf    ← Nginx config template
└── scripts/
    └── deploy.sh          ← deployment helper script
```

---

## Troubleshooting

| Issue | Command |
|---|---|
| Nginx won't start | `nginx -t` — shows config errors |
| Site returns 502 | `systemctl status php8.2-fpm` |
| SSL cert errors | `certbot certificates` |
| DNS not resolving | `nslookup admitra.io 8.8.8.8` |
| Check Nginx logs | `tail -f /var/log/nginx/admitra.io.error.log` |
| Reload Nginx | `systemctl reload nginx` |

---

## Security Checklist

- [x] HTTP redirects to HTTPS
- [x] `www` redirects to non-`www`
- [x] HSTS header enabled (1 year)
- [x] `X-Frame-Options: SAMEORIGIN`
- [x] `X-Content-Type-Options: nosniff`
- [x] Hidden files (`.git`, `.env`) blocked
- [x] `/backup/` directory blocked from public access
- [x] Static assets cached for 1 year
- [x] Gzip compression enabled
- [ ] Fail2Ban installed (recommended for SSH brute-force protection)

### Install Fail2Ban (Recommended)

```bash
apt install -y fail2ban
systemctl enable --now fail2ban
```
