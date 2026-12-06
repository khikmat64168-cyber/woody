#!/usr/bin/env bash
# Woody VM'ni bir marta sozlash (Ubuntu 24.04). root sifatida ishlaydi:
#   ssh woodyadmin@VM 'sudo bash -s' < deploy/bootstrap.sh
# Idempotent: qayta ishga tushirilsa ham xavfsiz.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

step() { echo; echo "==> $*"; }

step "1) Tizimni yangilash"
apt-get update -qq
apt-get -y -qq -o Dpkg::Options::=--force-confold upgrade
apt-get -y -qq install ca-certificates curl gnupg ufw fail2ban unattended-upgrades \
  nginx certbot python3-certbot-nginx rsync

step "2) Avtomatik xavfsizlik yangilanishlari (unattended-upgrades)"
cat > /etc/apt/apt.conf.d/20auto-upgrades <<'EOF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
EOF
systemctl enable --now unattended-upgrades >/dev/null

step "3) 2 GB swap (RAM atigi ~1 GB)"
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile          # boshqalar xotira qoldiqlarini o'qiy olmasin
  mkswap /swapfile >/dev/null
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
echo 'vm.swappiness=10' > /etc/sysctl.d/99-swappiness.conf
sysctl -q -p /etc/sysctl.d/99-swappiness.conf

step "4) SSH hardening"
# OpenSSH har bir sozlamaning BIRINCHI qiymatini oladi va sshd_config.d fayllari
# alifbo tartibida o'qiladi -> "00-" bilan boshlanib, cloud-init sozlamalaridan ustun turadi.
cat > /etc/ssh/sshd_config.d/00-hardening.conf <<'EOF'
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
PubkeyAuthentication yes
AuthenticationMethods publickey
MaxAuthTries 3
LoginGraceTime 30
X11Forwarding no
AllowAgentForwarding no
AllowTcpForwarding no
AllowUsers woodyadmin deploy
ClientAliveInterval 300
ClientAliveCountMax 2
EOF
sshd -t                         # sintaksis xato bo'lsa shu yerda to'xtaydi (lockout'dan himoya)
systemctl reload ssh

step "5) Firewall (ufw): faqat 22, 80, 443"
ufw default deny incoming >/dev/null
ufw default allow outgoing >/dev/null
ufw allow 22/tcp >/dev/null
ufw allow 80/tcp >/dev/null
ufw allow 443/tcp >/dev/null
ufw --force enable >/dev/null

step "6) fail2ban: SSH brute-force'ga qarshi"
cat > /etc/fail2ban/jail.local <<'EOF'
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5

[sshd]
enabled = true
backend = systemd
EOF
systemctl enable --now fail2ban >/dev/null
systemctl restart fail2ban

step "7) Docker Engine + Compose (rasmiy repo)"
if ! command -v docker >/dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" \
    > /etc/apt/sources.list.d/docker.list
  apt-get update -qq
  apt-get -y -qq install docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker >/dev/null

step "8) deploy foydalanuvchisi (CI uchun, parolsiz, docker guruhida EMAS)"
# docker guruhi = amalda root. Shuning uchun deploy faqat bitta skriptni sudo bilan
# ishga tushira oladi (deploy.sh argumentlarni o'zi qat'iy tekshiradi).
id deploy >/dev/null 2>&1 || useradd --create-home --shell /bin/bash deploy
passwd -l deploy >/dev/null
install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
echo 'deploy ALL=(root) NOPASSWD: /opt/woody/deploy.sh' > /etc/sudoers.d/woody-deploy
chmod 440 /etc/sudoers.d/woody-deploy
visudo -cf /etc/sudoers.d/woody-deploy >/dev/null

step "9) Papkalar"
install -d -m 755 -o root -g root /opt/woody
install -d -m 755 -o deploy -g deploy /srv/woody-react /srv/woody-react/releases
if [ ! -e /srv/woody-react/current ]; then
  install -d -m 755 -o deploy -g deploy /srv/woody-react/releases/initial
  echo '<!doctype html><title>Woody</title><p>Deploying...</p>' > /srv/woody-react/releases/initial/index.html
  chown deploy:deploy /srv/woody-react/releases/initial/index.html
  ln -sfn /srv/woody-react/releases/initial /srv/woody-react/current
  chown -h deploy:deploy /srv/woody-react/current
fi

step "Tayyor"
