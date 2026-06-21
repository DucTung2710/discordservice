# Discord Service

Website đặt dịch vụ Discord cho **BủmBủm Store** tại domain **dichvudiscord.xyz**. Dự án chạy bằng Node.js + Express, lưu đơn hàng bằng file JSON, có admin panel, webhook Discord tùy chọn, và sẵn sàng deploy lên Ubuntu VPS với PM2 + Nginx + Certbot.

## Lưu ý bảo mật

Website không thu mật khẩu khách hàng, mật khẩu Discord, mật khẩu email, private token, backup code, recovery code hoặc mã 2FA. Form đặt hàng chỉ nhận Discord name/ID, phương thức liên hệ, danh mục, sản phẩm, gói, giá, ghi chú thanh toán/proof URL và ghi chú khách.

Các dịch vụ có yêu cầu login, số điện thoại hoặc server access chỉ được hiển thị bằng badge/ghi chú. Admin sẽ liên hệ và xử lý riêng sau khi khách đặt đơn.

## Chạy local

1. Cài Node.js 18 hoặc mới hơn.

2. Cài dependency:

```bash
npm install
```

3. Tạo file môi trường:

```bash
cp .env.example .env
```

Trên Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

4. Sửa `.env`:

```env
PORT=3000
NODE_ENV=production
ADMIN_USERNAME=admin
ADMIN_PASSWORD=doi-mat-khau-manh
SESSION_SECRET=doi-session-secret-dai-va-ngau-nhien
DISCORD_WEBHOOK_URL=
```

Nếu có Discord webhook, dán URL vào `DISCORD_WEBHOOK_URL`. Không hardcode webhook trong code.

5. Chạy website:

```bash
npm start
```

6. Mở website:

```text
http://localhost:3000
```

7. Mở admin:

```text
http://localhost:3000/admin
```

## Cấu trúc file

```text
discord-service/
├── data/
│   ├── orders.json
│   └── products.json
├── deploy/
│   └── nginx.conf.example
├── public/
│   ├── app.js
│   ├── logo.svg
│   └── style.css
├── .env.example
├── .gitignore
├── ecosystem.config.js
├── package.json
├── README.md
└── server.js
```

`data/products.json` chứa danh sách sản phẩm và giá. `data/orders.json` chứa đơn hàng và nên được giữ lại trên VPS.

## Deploy lên Ubuntu VPS

### 1. SSH vào VPS

```bash
ssh root@YOUR_VPS_IP
```

### 2. Cài Node.js, npm, git, Nginx

```bash
sudo apt update
sudo apt install -y nodejs npm git nginx
```

Khuyến nghị dùng Node.js 18 hoặc mới hơn vì app dùng native `fetch`.

### 3. Cài PM2

```bash
sudo npm install -g pm2
```

### 4. Clone project

```bash
git clone YOUR_GITHUB_REPO_URL
cd discord-service
```

### 5. Cài dependencies

```bash
npm install
```

### 6. Tạo `.env`

```bash
cp .env.example .env
nano .env
```

Đổi `ADMIN_PASSWORD` và `SESSION_SECRET` trước khi public website.

### 7. Start app bằng PM2

```bash
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

Sau lệnh `pm2 startup`, PM2 sẽ in ra một lệnh `sudo ...`. Copy và chạy đúng lệnh đó để PM2 tự khởi động lại khi VPS reboot.

### 8. Cấu hình Nginx

```bash
sudo nano /etc/nginx/sites-available/dichvudiscord.xyz
```

Paste nội dung dựa trên file:

```text
deploy/nginx.conf.example
```

File này proxy domain `dichvudiscord.xyz` và `www.dichvudiscord.xyz` về app Node.js tại:

```text
http://127.0.0.1:3000
```

### 9. Enable site

```bash
sudo ln -s /etc/nginx/sites-available/dichvudiscord.xyz /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

Nếu Nginx báo trùng `default_server` hoặc site default đang chiếm domain, có thể tắt site default:

```bash
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

### 10. Trỏ DNS domain

Tạo bản ghi DNS:

```text
Type: A
Name: @
Value: YOUR_VPS_IP
```

```text
Type: A
Name: www
Value: YOUR_VPS_IP
```

Chờ DNS cập nhật trước khi bật HTTPS.

### 11. Bật HTTPS bằng Certbot

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d dichvudiscord.xyz -d www.dichvudiscord.xyz
```

Certbot sẽ tự sửa Nginx để dùng SSL và redirect HTTP sang HTTPS nếu bạn chọn tùy chọn redirect.

## Lệnh quản lý hữu ích

```bash
pm2 list
pm2 logs discord-service
pm2 restart discord-service
pm2 stop discord-service
```

Kiểm tra Nginx:

```bash
sudo nginx -t
sudo systemctl status nginx
sudo systemctl reload nginx
```

## API

- `GET /`
- `GET /order`
- `POST /order`
- `GET /success/:id`
- `GET /admin`
- `POST /admin/login`
- `POST /admin/orders/:id/status`
- `POST /admin/orders/:id/delete`
- `GET /admin/logout`
- `GET /api/products`

## Ghi chú vận hành

- Không commit file `.env`.
- Không hardcode webhook, admin password hoặc session secret.
- `data/orders.json` là dữ liệu đơn hàng thật trên VPS, nên backup định kỳ.
- Nếu `data/orders.json` bị rỗng hoặc lỗi JSON, app không crash. File lỗi sẽ được backup dạng `.corrupt-*.bak` khi app đọc thấy JSON không hợp lệ.
