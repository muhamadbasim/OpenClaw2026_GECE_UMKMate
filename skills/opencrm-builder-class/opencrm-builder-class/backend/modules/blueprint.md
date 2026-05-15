# Blueprint — Backend Modules Index

## Objective
Folder ini berisi blueprint semua module backend. OpenClaw wajib membuat module source di `apps/backend/src/modules/` sesuai kontrak API, pipeline, state machine, dan schema.

## Module Scope
Ikuti child blueprint per folder module. Module yang berhubungan dengan menu yang ditakedown dari sidebar tetap boleh ada di backend/API jika sudah ada di kontrak.

## Design Token
- Backend tidak membuat style langsung, tetapi response harus stabil agar frontend bisa memakai token dari `frontend/UI-REFERENCE.md`.
- Jangan mengirim nama warna, class Tailwind arbitrary, atau layout hints dari backend kecuali contract eksplisit memintanya.

## Design System
- Backend mendukung design system dengan response shape konsisten: envelope sukses/error, pagination, status string, timestamp ISO, dan id string.
- Frontend screenshot scope mengonsumsi module dashboard/chat/handover/orders/customer/commerce/broadcast/flow/ai/knowledge/settings.

## Implementation status
### Selesai
- [x] Index blueprint untuk folder `backend/modules`.

### Belum / pending
- Tidak ada item pending.
