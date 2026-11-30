# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 03
- **Họ tên:** Đỗ Hoàng Anh
- **Lớp:** HN_KS24_CNTT2
- **Link repository:** https://github.com/Anhdozxc/K24_HN_CNTT2_Frontend_DanhGiaNangLuc_03
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** a047cd7
- **Phiên bản Node.js (gõ `node -v`):** v22.17.1

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục techzone_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Chạy API mock ở chế độ chậm (`npm run api:cham`) và ứng dụng frontend (`npm run dev`), truy cập `/products`.
2. Gõ `"dien"` vào ô tìm kiếm (`data-testid="search-input"`), request `GET /api/products?q=dien` bị server làm trễ 2,5 giây.
3. Chờ hơn 300ms để debounce hoàn tất và request `q=dien` được gửi đi (trong khi request chưa kịp trả về).
4. Xoá nhanh ô tìm kiếm và gõ ngay `"laptop"`, request `GET /api/products?q=laptop` chỉ mất 0,1 giây và trả về trước.
```

Kết quả hiển thị:

```text
Danh sách ban đầu hiển thị các sản phẩm khớp `"laptop"` (trả về sau 0,1 giây), nhưng khoảng 2 giây sau lại bị danh sách sản phẩm khớp `"dien"` ghi đè lên dù ô tìm kiếm vẫn đang là `"laptop"`.
```

Kết quả đúng:

```text
Danh sách phải giữ nguyên các sản phẩm khớp với từ khoá mới nhất `"laptop"`, không bị phản hồi đến muộn của `"dien"` ghi đè.
```

#### b) Vì sao hook hiển thị sai

Hook `src/ai/useProductSearch_ai.js` gặp lỗi race condition vì không sử dụng `AbortController` để huỷ request cũ khi `params` thay đổi trong hàm cleanup của `useEffect`. Do đó, request cũ (`q=dien`) phản hồi chậm hơn vẫn chạy vào nhánh `try` và gọi `setData`/`setTotal`, ghi đè state của request mới hơn (`q=laptop`) vừa hoàn thành trước đó.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

> Ghi ít nhất 2 lần dùng AI có ảnh hưởng đến mã nộp. Không dùng AI trong Pha 2 thì xoá bảng và ghi "Không sử dụng AI trong Pha 2".

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | Viết custom hook `useProductSearch` có huỷ request cũ chống race condition khi tìm kiếm. | `src/hooks/useProductSearch.js` — dùng `AbortController` truyền `signal` vào `api.get` và gọi `controller.abort()` trong cleanup. | Sửa | Bổ sung kiểm tra `axios.isCancel(err)` trong `catch` để không `setError` khi request bị huỷ, và chỉ `setLoading(false)` trong `finally` khi `!controller.signal.aborted` để tránh ghi đè trạng thái đang tải của request mới. | Chạy kiểm thử Vitest mô phỏng gõ `"dien"` (pending) rồi chuyển sang `"laptop"`: `signal` của request `"dien"` chuyển sang `aborted = true`, không xuất hiện `error-message` và dữ liệu giữ đúng kết quả mới. |
| 2 | Đồng bộ từ khoá, bộ lọc và số trang lên URL bằng `useSearchParams`. | `src/pages/ProductListPage.jsx` — cập nhật URL với `setSearchParams(..., { replace: true })` cho mọi thao tác lọc và chuyển trang. | Sửa | Bỏ `{ replace: true }` khi người dùng tìm kiếm, chọn bộ lọc hoặc chuyển trang để mỗi bước được lưu vào history stack, giúp nút Back/Forward của trình duyệt hoạt động đúng; chỉ dùng `{ replace: true }` khi chuẩn hoá trang vượt quá `totalPages` hoặc xoá mục cuối trang > 1. | Kiểm tra `ProductListPage.jsx` với `MemoryRouter` khi chuyển trang và lọc qua URLSearchParams: lịch sử URL cập nhật đúng, đổi bộ lọc tự quay về trang 1, bấm Back/Forward đồng bộ lại ô tìm kiếm và bảng dữ liệu. |
| 3 | Thêm debounce cho ô tìm kiếm để giảm số lần gọi API khi gõ liên tục. | `src/pages/ProductListPage.jsx` — dùng `useEffect` kết hợp `setTimeout` 300ms và `clearTimeout` trong cleanup. | Giữ | Cơ chế đơn giản bằng hook chuẩn React, xử lý đúng việc gộp chuỗi gõ liên tiếp thành 1 lần cập nhật `searchParams` sau 300ms và tránh gửi request dư thừa khi giá trị trim trùng với `q` hiện tại trên URL. | Kiểm thử Vitest với `vi.useFakeTimers()`: gõ liên tiếp `"d"`, `"di"`, `"die"`, `"dien"` không gửi request ngay; sau khi tiến đủ 300ms chỉ gửi đúng 1 request `q=dien`. |

## Ghi chú (không tính điểm)

- **Từ khoá chỉ có khoảng trắng (`q`):** Giá trị `q` được `.trim()` cả trong `ProductListPage.jsx` (trước khi cập nhật URL và truyền vào hook) lẫn trong `useProductSearch.js`, nên chuỗi toàn khoảng trắng được xem như rỗng.
- **Tham số `page` không hợp lệ (`page=-3`, `page=0`, `page=abc`):** Chuẩn hoá giá trị `page` về `1` khi parse từ `URLSearchParams` (`Number.isInteger(parsedPage) && parsedPage >= 1`) và làm sạch URL bằng `{ replace: true }` để không gửi số trang âm hoặc chữ lên giao diện phân trang.
- **Tham số `page` vượt tổng số trang (`page=999` > `totalPages`):** Sau khi có kết quả `total > 0` từ API, nếu `page > totalPages`, `useEffect` tự động chuyển về `totalPages` bằng `setSearchParams(..., { replace: true })` để hiển thị đúng trang cuối cùng.
