# Woody — Deploy qo'llanmasi

Jonli sayt: **https://woody-shop.eastasia.cloudapp.azure.com**
Admin panel: https://woody-shop.eastasia.cloudapp.azure.com/admin

## Arxitektura

```
                    Foydalanuvchi (brauzer)
                              │  HTTPS (TLS 1.3, Let's Encrypt)
                              ▼
┌──────────────────── Azure VM: woody-vm (East Asia) ────────────────────┐
│  Ubuntu 24.04 · Standard_B2ats_v2 · ufw + NSG: faqat 22, 80, 443        │
│                                                                         │
│   Nginx (80→443 redirect, security headers, rate limit)                 │
│     ├── /                  → React build  (/srv/woody-react/current)    │
│     ├── /admin /client /product /order /uploads /health /css /js        │
│     │                      → 127.0.0.1:3005 (faqat localhost)           │
│     └── /img               → avval React, topilmasa backend             │
│                                                                         │
│   Docker: woody-app (Node 20, root emas, read-only fs)                  │
│     └── volume "uploads" → /app/uploads (yuklangan rasmlar)             │
└─────────────────────────────────────────────────────────────────────────┘
                              │  TLS
                              ▼
                    MongoDB Atlas (cluster0) · DB: "Woody;"
```

Frontend va backend **bitta domenda** (same-origin): auth cookie'lar birinchi
tomon bo'ladi, shuning uchun Safari/iPhone'da ham ishlaydi va CORS kerak emas.

## Azure resurslari va narxi

Resource group: `woody-rg` (East Asia). Hammasi shu guruhda.

| Resurs | Nomi | Oylik narx |
|---|---|---|
| VM Standard_B2ats_v2 | `woody-vm` | $0 (free services, 750 soat/oy, 12 oy; keyin ~$9.56) |
| OS disk P6 64 GB Premium SSD | `woody-osdisk` | $0 (free services; keyin ~$10.21) |
| Public IP Standard, statik | `woody-ip` | ~$3.65 |
| VNet, NSG, NIC | `woody-vmVNET`, `woody-nsg` | $0 |
| Budget alert | `woody-monthly` ($10/oy) | $0 |
| **Jami** | | **≈ $3.65/oy** |

Tashqi xizmatlar: MongoDB Atlas M0 ($0), GitHub Actions + GHCR (public repo, $0),
Let's Encrypt ($0).

> Korea Central'da bepul B2ats_v2 mavjud emas edi, shuning uchun East Asia tanlandi.

## CI/CD qanday ishlaydi

**Backend (bu repo)** — `.github/workflows/ci-cd.yml`
1. Har push va PR'da: `npm ci` → `typecheck` → `test` → `build` → `npm audit` (high+).
2. Faqat `main` ga push'da:
   - multi-stage Docker image → `ghcr.io/khikmat64168-cyber/woody:<commit-sha>` va `:latest`
   - SSH (`deploy` foydalanuvchisi) → `sudo /opt/woody/deploy.sh <sha> <actor>`
   - `deploy.sh`: SHA'ni tekshiradi → GHCR'ga vaqtinchalik login → `pull` + `up -d` →
     `/health` tekshiruvi → **muvaffaqiyatsiz bo'lsa oldingi image'ga rollback**
   - oxirida HTTPS orqali ochiq `/health` tekshiriladi

**Frontend** (`woody-react` repo) — `main` ga push'da build →
`/srv/woody-react/releases/<sha>` ga rsync → `current` symlink'i atomik almashtiriladi
(oxirgi 3 ta release saqlanadi).

**Ish tartibi:** `develop` da ishlang → tayyor bo'lsa `main` ga merge/push → avtomatik deploy.

```bash
git checkout develop
# ... o'zgarishlar, commit ...
git push origin develop          # faqat CI (test/build)
git push origin develop:main     # CI + deploy
```

## GitHub secrets (ikkala repo'da)

| Secret | Qiymati |
|---|---|
| `VM_HOST` | `woody-shop.eastasia.cloudapp.azure.com` |
| `VM_USER` | `deploy` |
| `VM_SSH_KEY` | CI uchun alohida kalit (`~/.ssh/woody_deploy`, lokal Mac'da) |
| `VM_KNOWN_HOSTS` | VM host kaliti (Azure orqali tasdiqlangan) |

GHCR uchun alohida secret kerak emas — workflow'ning vaqtinchalik `GITHUB_TOKEN`i ishlatiladi.

## Serverga kirish

```bash
ssh -i ~/.ssh/woody_azure woodyadmin@woody-shop.eastasia.cloudapp.azure.com
```

Serverdagi fayllar:

| Yo'l | Nima |
|---|---|
| `/opt/woody/.env` | Sirlar: `MONGO_URL`, `SESSION_SECRET`, `SECRET_TOKEN` (root, 600) |
| `/opt/woody/docker-compose.yml` | Konteyner sozlamasi (`deploy/docker-compose.yml` nusxasi) |
| `/opt/woody/deploy.sh` | Deploy + rollback skripti (`deploy/deploy.sh` nusxasi) |
| `/opt/woody/.current_tag` | Hozir ishlayotgan image (commit SHA) |
| `/srv/woody-react/current` | Frontend'ning joriy release'i (symlink) |
| `/etc/nginx/sites-available/woody` | Nginx (`deploy/nginx/woody.conf` + certbot qo'shgan SSL qismi) |

> ⚠️ `MONGO_URL` oxiridagi `/Woody;` — bazaning **haqiqiy nomi** `Woody;` (nuqta-vergul bilan).
> Uni "tozalab" `/Woody` qilmang, aks holda sayt boshqa (bo'sh) bazaga ulanadi.

## Loglar

```bash
sudo docker logs -f --tail 100 woody-app       # backend
sudo tail -f /var/log/nginx/access.log         # so'rovlar
sudo tail -f /var/log/nginx/error.log
sudo fail2ban-client status sshd               # bloklangan IP'lar
```

GitHub'da: repo → **Actions** bo'limi.

## Rollback

**Backend** — oldingi commit'ga qaytish (40 belgili SHA kerak):
```bash
cd /opt/woody
sudo docker image ls ghcr.io/khikmat64168-cyber/woody     # mavjud tag'lar
sudo IMAGE_TAG=<oldingi-sha> docker compose up -d app
echo <oldingi-sha> | sudo tee .current_tag
```
Yoki GitHub Actions'da eski muvaffaqiyatli run'ni **Re-run** qiling.

**Frontend:**
```bash
ls -1t /srv/woody-react/releases                          # yangi → eski
sudo -u deploy ln -sfn /srv/woody-react/releases/<eski-sha> /srv/woody-react/current
```

## SSL sertifikati

Let's Encrypt, 90 kunlik, `certbot.timer` orqali **avtomatik yangilanadi**.
```bash
sudo certbot certificates            # muddat
sudo certbot renew --dry-run         # yangilanishni sinash
```

## Serverni birinchi marta sozlash (qayta qurish kerak bo'lsa)

```bash
ssh woodyadmin@VM 'sudo bash -s' < deploy/bootstrap.sh
```
`bootstrap.sh` quyidagilarni qiladi: yangilanishlar, unattended-upgrades, 2 GB swap, SSH hardening
(root/parol yo'q, `AllowUsers`), ufw, fail2ban, Docker, Nginx, certbot, `deploy` foydalanuvchisi
(docker guruhida emas, sudo faqat `deploy.sh` ga), papkalar. Keyin `.env`, compose, `deploy.sh`,
Nginx konfiguratsiyasini qo'yib, `certbot --nginx` ishga tushiriladi.

## Pulni tejash: to'xtatish va o'chirish

```bash
# VM'ni vaqtincha to'xtatish (compute to'lovi to'xtaydi, IP va disk qoladi)
az vm deallocate -g woody-rg -n woody-vm
az vm start -g woody-rg -n woody-vm

# HAMMASINI butunlay o'chirish (qaytarib bo'lmaydi!)
az group delete -n woody-rg
```
Atlas bazasi bundan ta'sirlanmaydi.

## Xavfsizlik: qilingan va keyingi qadamlar

Qilingan: SSH faqat kalit bilan (root va parol o'chiq), alohida CI deploy kaliti (`restrict`),
`deploy` uchun minimal sudo, NSG + ufw, fail2ban, avtomatik xavfsizlik yangilanishlari,
konteyner root'siz va read-only, port faqat localhost'da, HTTPS + HSTS, security headers,
login rate limit, `SESSION_SECRET` majburiy, CORS cheklangan, `Secure`/`SameSite` cookie'lar,
production paketlarida high/critical zaiflik yo'q, CI'da `npm audit`.

Keyingi qadamlar:
- [ ] **Admin parolini almashtiring** (hozirgisi vaqtinchalik edi).
- [ ] **Atlas Network Access**'ni `0.0.0.0/0` dan VM IP'si (`13.70.35.55/32`) va o'z IP'ingizga cheklang.
- [ ] `accessToken` cookie'sini `httpOnly` qilish (frontend login holatini cookie'dan emas,
      `/client/detail` orqali aniqlashi kerak bo'ladi).
- [ ] Admin SSH kalitiga parol qo'ying: `ssh-keygen -p -f ~/.ssh/woody_azure`.
- [ ] `uuid` paketini v11+ ga yangilash (qolgan 1 ta moderate zaiflik; hozirgi ishlatilishda xavfsiz).
