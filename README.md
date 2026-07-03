# WEB FULLSTACK - MID TERM (MERN)

REST API cho hệ thống đăng bài chia sẻ, gồm 2 collection `user` và `post`, đúng theo đề bài.

## 1. Cài đặt

```bash
npm install
cp .env.example .env   # chỉnh MONGODB_URI nếu cần
npm run dev             # hoặc: npm start
```

Yêu cầu: Node.js >= 18, MongoDB đang chạy (local hoặc Atlas).

## 2. Cấu trúc thư mục

```
mern-midterm/
├── config/db.js              # kết nối MongoDB
├── models/User.js            # schema user
├── models/Post.js            # schema post
├── controllers/userController.js
├── controllers/postController.js
├── middleware/verifyApiKey.js
├── routes/userRoutes.js
├── routes/postRoutes.js
├── utils/apiKey.js           # tạo & parse apiKey
└── server.js
```

## 3. Yêu cầu 1 - Đăng ký: `POST /users/register`

Body:
```json
{ "userName": "Nguyen A", "email": "nguyena@gmail.com", "password": "123456" }
```
- `userName`, `email`, `password` bắt buộc.
- `email` phải duy nhất (kiểm tra + unique index).
- Password được hash bằng bcrypt trước khi lưu.
- Trả lỗi 400 nếu thiếu field, 409 nếu email đã tồn tại.

## 4. Yêu cầu 2 - Đăng nhập: `POST /users/login`

Body:
```json
{ "email": "nguyena@gmail.com", "password": "123456" }
```
- Trả lỗi 400 nếu thiếu field, 401 nếu sai email/password.
- Khi thành công, server tạo `apiKey` mới theo định dạng:
  ```
  mern-$userId$-$email$-$randomstring$
  ```
  ví dụ:
  ```
  mern-$507f1f77bcf86cd799439011$-$nguyena@gmail.com$-$9bb4d3b7-4ad9-bdd2-d7dc-b6d1234abcd$
  ```
- `apiKey` mới này được **lưu đè** lên `apiKey` cũ trong document `user`
  → mỗi user chỉ có **đúng 1** apiKey hợp lệ tại một thời điểm; đăng nhập lần
  mới sẽ tự động vô hiệu hoá apiKey của lần đăng nhập trước.

## 5. Yêu cầu 3 - Tạo bài post: `POST /posts?apiKey=...`

Body:
```json
{ "userId": "507f1f77bcf86cd799439011", "content": "Nội dung bài viết" }
```
- `userId`, `content` bắt buộc (400 nếu thiếu).
- `createdAt`, `updatedAt` tự set = thời điểm tạo.
- Bắt buộc phải kèm `apiKey` hợp lệ trên query string, nếu không có/không
  xác thực được → 401, không tạo bài post.

## 6. Yêu cầu 4 - Cập nhật bài post: `PUT /posts/:id?apiKey=...`

Body:
```json
{ "content": "Nội dung đã sửa" }
```
- Lấy `id` bài post từ params.
- Cần `apiKey` hợp lệ giống yêu cầu 3.
- Nếu post không tồn tại → 404.
- Nếu apiKey không xác thực được → 401.
- `updatedAt` được cập nhật lại = thời điểm sửa.

## 7. Middleware xác thực `apiKey` (dùng chung cho yêu cầu 3 & 4)

`middleware/verifyApiKey.js`:
1. Đọc `apiKey` từ `req.query`.
2. Parse đúng định dạng `mern-$userId$-$email$-$randomstring$`.
3. Tìm user theo `userId` trong apiKey, so sánh với `user.apiKey` hiện tại
   trong DB — phải khớp **chính xác** thì mới hợp lệ (đảm bảo apiKey cũ,
   apiKey giả không dùng được).

## 8. Test nhanh bằng curl

```bash
# 1) Đăng ký
curl -X POST http://localhost:5000/users/register \
  -H "Content-Type: application/json" \
  -d '{"userName":"Nguyen A","email":"nguyena@gmail.com","password":"123456"}'

# 2) Đăng nhập -> lấy apiKey
curl -X POST http://localhost:5000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nguyena@gmail.com","password":"123456"}'

# 3) Tạo post (thay APIKEY và USERID bằng giá trị thật)
curl -X POST "http://localhost:5000/posts?apiKey=APIKEY" \
  -H "Content-Type: application/json" \
  -d '{"userId":"USERID","content":"Bài viết đầu tiên"}'

# 4) Cập nhật post (thay POSTID)
curl -X PUT "http://localhost:5000/posts/POSTID?apiKey=APIKEY" \
  -H "Content-Type: application/json" \
  -d '{"content":"Nội dung đã sửa"}'
```
