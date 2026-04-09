# Backend API

## Tài khoản Seed (Mật khẩu mặc định: `admin`)

Dưới đây là danh sách các tài khoản được tạo sẵn phục vụ cho việc kiểm thử với đầy đủ các vai trò (role):

| Role | Email | Mật khẩu |
| :--- | :--- | :--- |
| **Admin** | `admin@uni.edu` | `admin` |
| **QA Manager** | `qa.manager@uni.edu` | `admin` |
| **QA Coordinator** | `qa.coordinator.it@uni.edu` | `admin` |
| **Staff** | `staff.it@uni.edu` | `admin` |

---

## Storage configuration

- Default: local filesystem (`STORAGE_DRIVER=local`)
- Optional: AWS S3 (`STORAGE_DRIVER=s3`)

Required env for S3 mode:

- `AWS_REGION`
- `AWS_S3_BUCKET`

Optional env for S3-compatible providers:

- `AWS_S3_PREFIX` (default: `ideas`)
- `AWS_S3_ENDPOINT`
- `AWS_S3_FORCE_PATH_STYLE` (`true`/`false`)
