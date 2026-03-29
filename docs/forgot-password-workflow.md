# Forgot Password Workflow (Backend + Frontend)

## 1) Muc tieu

Tai lieu nay mo ta luong quen mat khau tu luc user nhap email den luc doi mat khau thanh cong.

Phan vi:

- Frontend: trang quen mat khau va reset mat khau
- Backend: endpoint, validator, service email, service cap nhat mat khau
- Cac loi thuong gap va cach debug nhanh

## 2) Tong quan luong

1. User mo trang frontend /forgot-password.
2. User nhap email va submit.
3. Frontend goi POST /users/forgot-password.
4. Backend tao forgot_password_token (JWT), luu vao DB, gui email chua link reset.
5. User bam link trong email: /forgot-password?token=...
6. Frontend doi sang reset mode, cho user nhap new_password + confirnm_New_password.
7. Frontend goi POST /users/verify-forgot-password-token voi token + password moi.
8. Backend validate token, doi password, xoa forgot_password_token trong DB.
9. Frontend thong bao thanh cong va redirect ve /login.

## 3) File lien quan

### Backend

- back-end/src/routes/users.routes.ts
- back-end/src/middlewares/users.middlewares.ts
- back-end/src/services/users.services.ts
- back-end/src/services/email.service.ts

### Frontend

- front-end/src/app/(public)/forgot-password/page.tsx
- front-end/src/services/userApi.ts
- front-end/src/hooks/queries/useAuth.ts
- front-end/src/utils/axios.ts

## 4) API contract hien tai

### 4.1 Gui yeu cau quen mat khau

- Method: POST
- URL: /users/forgot-password
- Body:

```json
{
  "email": "user@example.com"
}
```

- Validator: forgotPasswordValidator
- Ket qua: gui email reset + tra message

### 4.2 Xac minh token va reset mat khau

- Method: POST
- URL: /users/verify-forgot-password-token
- Body:

```json
{
  "forgot_password_token": "<jwt-token>",
  "new_password": "NewPass@123",
  "confirnm_New_password": "NewPass@123"
}
```

Luu y quan trong:

- Truong confirnm_New_password dang dung theo ten field hien tai o backend (co typo "confirnm").
- Frontend phai gui dung key nay de pass validator.

## 5) Backend chi tiet

### 5.1 Route

- /users/forgot-password la public route, khong can access token.
- /users/verify-forgot-password-token la public route.

### 5.2 forgotPassword service

Trong users.services.ts:

- Tao token bang signForgotPasswordToken(email)
- Luu token vao user.forgot_password_token
- Goi sendForgotPasswordEmail(email, token)

### 5.3 Tao link email

Trong email.service.ts:

- Base URL uu tien FRONTEND_URL, fallback CLIENT_URL, fallback cuoi cung http://localhost:3000
- Remove trailing slash de tranh double slash
- Link reset:
  - /forgot-password?token=<url-encoded-token>

### 5.4 Validator verify token

Trong users.middlewares.ts:

- Chuan hoa token (decodeURIComponent neu can)
- verify JWT token
- Tim user theo forgot_password_token truc tiep trong DB
- Kiem tra email trong JWT payload khop voi user email
- Validate password moi + confirm password

## 6) Frontend chi tiet

### 6.1 Page mode

Trong forgot-password/page.tsx:

- Neu khong co query token: hien form email
- Neu co query token: hien form reset password

### 6.2 API call

- userApi.forgotPassword -> POST /users/forgot-password
- userApi.verifyForgotPasswordToken -> POST /users/verify-forgot-password-token

### 6.3 Hook

Trong useAuth.ts:

- useForgotPassword dung cho buoc gui email
- useResetPassword dung cho buoc reset password

### 6.4 Axios interceptor

Trong utils/axios.ts:

- Co co che refresh token khi gap 401
- Da bo qua co che refresh cho cac endpoint public auth flow:
  - /users/forgot-password
  - /users/verify-forgot-password-token
  - /users/login

Muc dich:

- Tranh request phu /users/resign-tokens gay nhieu va debug kho

## 7) Sequence de team de hinh dung

```mermaid
sequenceDiagram
  participant U as User
  participant F as Frontend
  participant B as Backend
  participant M as Mail
  participant D as MongoDB

  U->>F: Open /forgot-password
  U->>F: Submit email
  F->>B: POST /users/forgot-password
  B->>D: Save forgot_password_token
  B->>M: Send reset email link
  M-->>U: Email with /forgot-password?token=...

  U->>F: Open reset link
  U->>F: Submit new password
  F->>B: POST /users/verify-forgot-password-token
  B->>D: Find user by forgot_password_token
  B->>D: Update password, clear forgot_password_token
  B-->>F: Success
  F-->>U: Toast success + redirect /login
```

## 8) Loi thuong gap va cach xu ly

### 8.1 Cannot GET /reset-password/...

Nguyen nhan:

- Email link tro ve backend path cu

Xu ly:

- Dam bao email.service.ts tao link frontend /forgot-password?token=...

### 8.2 401 Reset password token is invalid

Nguyen nhan thuong gap:

- Token het han
- Token khong phai token moi nhat (user bam mail cu)
- Token bi encode/parse sai
- Token trong DB da bi clear sau khi reset truoc do

Checklist debug nhanh:

1. Gui lai forgot password de lay token moi.
2. Kiem tra request body co forgot_password_token, new_password, confirnm_New_password.
3. Kiem tra payload token va token luu trong DB cua user.
4. Kiem tra FRONTEND_URL trong backend env.

### 8.3 Request resign-tokens xuat hien khi reset

Nguyen nhan:

- Interceptor tu refresh token cho request public

Xu ly:

- Bo qua refresh cho endpoint forgot-password/reset-password nhu hien tai.

## 9) Checklist test manual

1. Vao /forgot-password va gui email hop le.
2. Nhan email va mo dung link moi nhat.
3. Reset password voi mat khau dung format.
4. Dang nhap bang mat khau moi.
5. Thu reset lai bang token cu: phai bi invalid.

## 10) De xuat cai tien (khong bat buoc)

- Chuan hoa ten field confirnm_New_password thanh confirm_new_password (co migration de tranh breaking).
- Them endpoint verify-token rieng (chi check token) de UX hien thong bao som neu token het han.
- Them test integration cho 2 endpoint forgot-password va verify-forgot-password-token.
