# MacroMate Mobile (Expo / React Native)

Ứng dụng di động chính thức của **MacroMate**, tái sử dụng toàn bộ lõi tính toán TypeScript (`nutrition-math`, `compare-engine`, dữ liệu 26 món chợ VN) và gọi trực tiếp backend AI trên Vercel (`https://macromate-momo.vercel.app/api/scan`).

## Chạy thử trên iPhone / Android trong 2 phút

```bash
cd mobile
npm install
npx expo start
```

Quét mã QR hiện ra trên Terminal bằng app **Expo Go** (tải miễn phí trên App Store / Google Play).

> **Lưu ý đồng bộ code lõi:** Mỗi khi sửa công thức toán học hoặc dữ liệu ở `src/` (bản Web), chạy `npm run sync-core` trong `mobile/` để tự động cập nhật sang `mobile/src/core/`.

## Build file `.apk` Android để cài trực tiếp (EAS Build)

```bash
npm install -g eas-cli
eas login
cd mobile
eas build -p android --profile preview
```
