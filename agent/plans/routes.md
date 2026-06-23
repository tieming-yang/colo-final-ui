*FOLLOW NUXT CONVENTION*
## Public Routes

| Route | Purpose | Access |
|---|---|---|
| `/` | Front page / ordering entry | Public |
| `/pricing` | Plans, rack space, bandwidth, power options | Public |
| `/order` | Start order flow | Public or signed-in |
| `/signin` | Sign in | Public |
| `/signup` | Create account | Public |

---

## Customer Routes (`/customer`)

| Route | Purpose | Access |
|---|---|---|
| `/customer/dashboard` | Customer overview | Customer |
| `/customer/orders` | Order history | Customer |
| `/customer/services` | Active services | Customer |
| `/customer/services/:id` | Service/server detail | Customer |
| `/customer/tickets` | Support tickets | Customer |
| `/customer/tickets/new` | Create support ticket | Customer |
| `/customer/billing` | Billing overview | Customer |
| `/customer/billing/invoices/:id` | Invoice detail | Customer |
| `/customer/profile` | User profile | Customer |
| `/customer/security` | Password, 2FA, sessions | Customer |
| `/customer/notifications` | Notification preferences | Customer |

---

## Admin Routes (`/admin`)

| Route | Purpose | Access |
|---|---|---|
| `/admin/dashboard` | Internal overview | Employee/Admin |
| `/admin/customers` | Manage customers | Employee/Admin |
| `/admin/customers/:id` | Customer detail | Employee/Admin |
| `/admin/orders` | Manage orders | Employee/Admin |
| `/admin/orders/:id` | Order detail | Employee/Admin |
| `/admin/services` | All services/servers | Employee/Admin |
| `/admin/services/:id` | Service/server detail | Employee/Admin |
| `/admin/racks` | Rack inventory | Employee/Admin |
| `/admin/racks/:id` | Rack detail | Employee/Admin |
| `/admin/ip-addresses` | IP allocation | Employee/Admin |
| `/admin/tickets` | Ticket management | Employee/Admin |
| `/admin/billing` | Billing/admin view | Employee/Admin |
| `/admin/audit-logs` | Activity logs | Employee/Admin |

---

## Sysadmin Settings Routes (`/settings`)

| Route | Purpose | Access |
|---|---|---|
| `/settings` | System overview | Sysadmin |
| `/settings/api-keys` | API key management | Sysadmin |
| `/settings/integrations` | External integrations | Sysadmin |
| `/settings/cron-jobs` | Scheduled jobs | Sysadmin |
| `/settings/backups` | Backup/restore | Sysadmin |
| `/settings/roles` | Roles & permissions | Sysadmin |
| `/settings/security` | Global security settings | Sysadmin |
| `/settings/system-logs` | System logs | Sysadmin |

---

## Utility Routes

| Route | Purpose | Access |
|---|---|---|
| `/error` | Forbidden | Public | !Important follow Nuxt convention
| `/api/*` | Backend API | Protected |

---

## Roles

- guest  
- customer  
- employee  
- admin  
- sysadmin
