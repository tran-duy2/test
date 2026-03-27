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
