# Frontend - React + TypeScript + Vite

## Cấu trúc thư mục

```
src/
├── components/     # Các React components tái sử dụng
├── pages/          # Các trang của ứng dụng
├── hooks/          # Custom React hooks
├── services/       # API services và HTTP clients
├── utils/          # Utility functions và constants
├── types/          # TypeScript type definitions
├── assets/         # Images, icons, và các file tĩnh
└── styles/         # CSS và styling files
```

## Cài đặt và chạy

```bash
# Cài đặt dependencies
npm install

# Chạy development server
npm run dev

# Build cho production
npm run build

# Preview production build
npm run preview
```

## Environment Variables

Tạo file `.env` từ `.env.example` và cấu hình:

- `FRONTEND_PORT`: cổng chạy Vite dev server và preview
- `VITE_API_URL`: URL của backend API dùng trong browser fetch và build client
- `VITE_DEV_PROXY_TARGET`: URL backend cho Vite dev proxy khi gọi `/api` ở local
- `VITE_APP_TITLE`: Tiêu đề ứng dụng
