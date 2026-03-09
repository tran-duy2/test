# COMP1640 Project

Full-stack application với React (Frontend) và Node.js/Express (Backend).

## Cấu trúc dự án

```
COMP_1640/
├── fe/          # Frontend - React + TypeScript + Vite
└── be/          # Backend - Node.js + Express + TypeScript
```

## Bắt đầu

### Frontend

```bash
cd fe
npm install
npm run dev
```

Frontend sẽ chạy tại: http://localhost:5173

### Backend

```bash
cd be
npm install
npm run dev
```

Backend sẽ chạy tại: http://localhost:4000

## Công nghệ sử dụng

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS (có thể thêm sau)

### Backend
- Node.js
- Express
- TypeScript
- CORS

## Development

1. Chạy cả FE và BE cùng lúc trong 2 terminal riêng biệt
2. FE sẽ gọi API đến BE tại `http://localhost:4000`
3. Cả hai đều có hot reload để development nhanh hơn
