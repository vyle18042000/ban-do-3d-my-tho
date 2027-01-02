# Tiến độ dựng lại Mỹ Tho 3D

Cập nhật 2/1/2027. Nguồn, cách đo và phần còn giả lập của từng công trình: [doi-chieu-my-tho.md](doi-chieu-my-tho.md).
Mô hình dựng theo ảnh tham khảo, không dán ảnh Google, Facebook hay Pinterest lên nhà. Đây không phải bản đo đạc.

## Đã làm
- Chợ Mỹ Tho: các cửa chợ, dãy sạp có mái che ven kênh, hàng rau quả, ghe gỗ neo hai bờ.
- Cầu Quay: bồn kiểng thấp ở hai đầu cầu, cọc sọc đỏ trắng; đã bỏ dừa và chuối.
- Nhà cổ góc 30/4 – Huyện Toại, rạp Định Tường xưa: dựng mới bằng Blender.
- Hàng cây trên 30/4, Lê Lợi, Ấp Bắc, Nam Kỳ Khởi Nghĩa, Hùng Vương, Lê Đại Hành, Nguyễn Trãi, Đinh Bộ Lĩnh; vườn chùa Vĩnh Tràng; cây quanh tượng Thủ Khoa Huân.
- Xe máy đậu thành dãy trên vỉa hè, không thò xuống lòng đường; sạp không chặn cửa chợ; người đi bộ qua đường gần ngã tư.
- Game: điểm đón trả trong ca không lặp một cặp; sửa điểm Phan Thanh Giản không trả khách được; máy quay né cột điện.
- Bản đồ web: mái che ven kênh, nền đất tối theo hoàng hôn.

- Đường 30/4: trụ sở Tỉnh ủy, Ngân hàng Nhà nước và Bảo Việt, Bưu điện dựng lại theo ảnh. Nhà thờ: tháp chuông, đài Đức Mẹ, hang đá. Vòng xoay: quả cầu xanh.
- Sửa lỗi công trình bị vẽ hai lần khi mô hình chi tiết tải xong trước bản thô.
- Mô hình Blender tự mờ đi khi nằm giữa máy quay và người lái.

- Game: khu chạy xe mở ra tới đường 30/4 (680 × 750 m, trước 520 × 520 m), thêm trụ sở, ngân hàng, bưu điện, nhà cổ, rạp Định Tường và ba điểm đón trả. Đổi nén Gzip sang Brotli: cả game còn 27 MiB, trước 30 MiB.
- Sửa xe buýt đứng chắn ngã tư khi người chơi áp vào hông xe; sửa hàng rào bưu điện lấn ra lòng đường.

| Nơi | Trước | Sau |
|---|---|---|
| Trụ sở 30/4 | ![](anh/truoc-tru-so-30-4.jpg) | ![](anh/sau-tru-so-30-4.jpg) |
| Nhà thờ và vòng xoay | ![](anh/truoc-nha-tho.jpg) | ![](anh/sau-nha-tho.jpg) |

## Ảnh trước và sau (trái: trước, phải: sau)
Dựng trong Unity, cùng góc máy, không phải ảnh chụp lúc chơi.

![Bờ kênh cạnh chợ](anh/truoc_sau_cho_bo_kenh.jpg)
![Cầu Quay, đầu phía chợ](anh/truoc_sau_cau_quay_dau_cho.jpg)
![Cầu Quay, đầu bên kia](anh/truoc_sau_cau_quay_dau_ben_kia.jpg)
![Trên mặt cầu](anh/truoc_sau_tren_mat_cau.jpg)
![Lê Lợi](anh/truoc_sau_le_loi.jpg)
![Nhìn từ trên](anh/truoc_sau_nhin_tu_tren.jpg)

Góc mới, không có ảnh trước cùng góc: [cửa Đông chợ và sạp](anh/moi_cua_dong_cho.jpg), [mặt trước chợ](anh/moi_mat_truoc_cho.jpg).

## Dung lượng
| Mục | Trước | Sau |
|---|---|---|
| 10 mô hình công trình và tượng (`tools/nen_cong_trinh.mjs`) | 13,8 MB | 7,3 MB |
| Tam giác của 3 tượng Phật | 161.160 | 75.206 |
| `web.data.unityweb` | | 26,0 MB (giới hạn một tệp của Cloudflare là 25 MiB, tức 26,2 MB) |

## Tốc độ
MacBook Pro M1 Pro, 16 GB; trình duyệt trong ứng dụng Claude (Chrome 156); màn hình 120 Hz nên 8,3 ms là mức nhanh nhất có thể đo.

| Phép đo | Khung hình vẽ | Trung vị | p95 | p99 | Chậm nhất |
|---|---|---|---|---|---|
| Game, 60 giây, lượt 1 | 804 × 1158 | 8,3 ms | 10,0 ms | 10,3 ms | 12,9 ms |
| Game, 60 giây, lượt 2 | như trên | 8,3 ms | 9,8 ms | 10,2 ms | 10,4 ms |
| Game, 60 giây, lượt 3 | như trên | 8,3 ms | 9,7 ms | 10,2 ms | 10,4 ms |
| Game, 30 giây, mật độ xe cao nhất | như trên | 8,3 ms | 9,8 ms | | 10,4 ms |
| Bản đồ web khi chạy xe, khoảng 60 giây | 566 × 815 | 8,3 ms | 9,8 ms | 10,3 ms | 10,4 ms |

Ba lượt của game cùng hạt giống 7, xe tự lái cùng tuyến. Lượt đo web chạy trước khi sửa đường tự chạy.
Chưa đo: độ phân giải 1080p, máy yếu, điện thoại, số lệnh vẽ, số tam giác mỗi khung, bộ nhớ đồ họa, thời gian tải qua mạng thật.

## Dựng lại
```
blender -b -P tools/blender/nha_co_30_4.py
blender -b -P tools/blender/rap_dinh_tuong.py
node tools/nen_cong_trinh.mjs          # sau khi dựng lại mô hình
node tools/cay_duong.mjs               # hàng cây
node tools/unity/cong_trinh.mjs        # công trình 30/4 cho game (sau nen_cong_trinh.mjs)
node tools/unity/xuat_khu_pho.mjs      # dữ liệu khu phố cho game và web
sh unity/anh.sh Dung.TatCa             # dựng game
node build.mjs                         # dựng web
```

## Đã thử
- Game: trọn ca 5 chuyến (hạt giống 7, xe tự lái, va quẹt 10 lần), hết giờ, chơi lại, chạy thong thả (mới thử lúc bắt đầu), tạm dừng, đổi góc nhìn, phím W A S D, nút chạm (giả lập), không có xe và đông xe. Không có xe nào chồng nhau.
- Web: tự chạy đón khách rồi trả khách chuyến 1, sang chuyến 2. Chưa chạy trọn 5 chuyến.
- Web, góc đường 30/4 – cổng trụ sở, khung 967 × 926, máy M1 Pro, đã có phần tự mờ: trung vị 8,3 ms, 95% dưới 9,1 ms, chậm nhất 9,4 ms. Xe chạm cửa xếp thì trượt dọc, không xuyên qua.

## Còn lại
- Bảo tàng: chưa tìm được ảnh mở để so. Nhà vàng cũ cạnh Cầu Quay và đài truyền hình: có ảnh nhưng chưa xác định được vị trí. Các điểm khác trong danh sách chưa so lại.
- Xe tự lái trong game còn va quẹt xe khác (3 lần trong trọn ca 5 chuyến, hạt giống 7).
- Vỉa hè và vạch kẻ đường 30/4 trong game lấy như bản đồ web, chưa đối chiếu ảnh.
- `web.data.unityweb` nặng 23 MiB, giới hạn một tệp của Cloudflare là 25 MiB.
- Chưa thử trên điện thoại thật.

## Mức giống thật
| Mặt | Nhận xét |
|---|---|
| Địa lý | Đường, bờ kênh, mặt bằng nhà lấy từ dữ liệu bản đồ |
| Kiến trúc | Công trình chính theo ảnh; nhà dọc phố là mẫu chung, bảng hiệu minh họa |
| Vật liệu | Gần màu ảnh, chưa đối chiếu từng bề mặt |
| Chuyển động | Xe đi đúng làn, người qua đường gần ngã tư |
| Tốc độ | Xem bảng trên |
