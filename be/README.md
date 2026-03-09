# Backend - Node.js + Express + TypeScript

## Cấu trúc thư mục

```
src/
├── routes/         # API routes
├── controllers/    # Request handlers
├── models/         # Data models và database schemas
├── middleware/     # Express middleware
├── config/         # Configuration files
├── utils/          # Utility functions
└── types/          # TypeScript type definitions
```

## Cài đặt và chạy

```bash
# Cài đặt dependencies
npm install

# Chạy development server (với hot reload)
npm run dev

# Build TypeScript
npm run build

# Chạy production build
npm start
```

## Environment Variables

Tạo file `.env` từ `.env.example` và cấu hình:

- `PORT`: Port cho server (mặc định: 4000)
- `NODE_ENV`: Environment (development/production)
- `CORS_ORIGIN`: Origin được phép cho CORS (mặc định: http://localhost:5173)

## API Endpoints

- `GET /` - Health check
- `GET /api/health` - Server health status
