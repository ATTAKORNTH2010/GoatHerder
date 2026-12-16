# GOATHERDER | เด็กเลี้ยงแพะ — Royal Enfield Riders Community Thailand

**Live Prototype:** https://goatherder-community-connect.vercel.app

> Prototype เท่านั้น: สมาชิก โพสต์ และ Waypoint ทั้งหมดเก็บใน localStorage ของเบราว์เซอร์แต่ละเครื่อง ไม่มีการส่งไปที่เซิร์ฟเวอร์และไม่แชร์ระหว่างผู้ใช้ — อย่าใช้รหัสผ่านจริงตอนสมัครสมาชิก

Prototype Web Application สำหรับคอมมูนิตี้คนรักรถจักรยานยนต์ **Royal Enfield** ประเทศไทย (`#เด็กเลี้ยงแพะ`) ออกแบบและพัฒนาจากผลการศึกษา Customer Journey ของเว็บคอมมูนิตี้สายทัวร์ริ่ง รองรับการแสดงผลแบบ **Responsive** ทั้ง Desktop, Tablet และ Mobile พร้อมธีมสีและฟอนต์ตามอัตลักษณ์ของ [Royal Enfield Thailand](https://www.royalenfield.com/th/th/motorcycles/)

## ฟีเจอร์หลัก (Key Features)

1. **Interactive Waypoint Route Map & Animated Motorcycle**
   - 5 เส้นทางทัวร์ริ่งยอดนิยมในไทย (น่าน ถนนลอยฟ้า 1256, แม่ฮ่องสอน 1,864 โค้ง, กาญจนบุรี–ปิล็อก 399 โค้ง, เขาใหญ่–วังน้ำเขียว, เขาค้อ–ภูทับเบิก)
   - **มอเตอร์ไซค์วิ่งตามจุด Waypoint** บนแผนที่ Leaflet จริง (3 สไตล์: Dark Expedition, Topo ภูเขา, Street Map) และโหมด **Tactical Vector (Offline-Safe)**
   - แสดง **Tripper Telemetry HUD** (ความเร็วจำลอง, ระดับความสูง ASL, ระยะทาง และระดับน้ำมันคงเหลือคำนวณตามขนาดถังของรุ่น Royal Enfield ที่เลือก + เติมเต็มอัตโนมัติเมื่อผ่านจุดปั๊มน้ำมัน)
   - แนะนำ **แหล่งพักรถ คาเฟ่ไบค์เกอร์ ปั๊มน้ำมัน จุดชมวิว และที่พักระหว่างทาง** พร้อมปุ่ม Export `.GPX`
2. **Web App Community (`#เด็กเลี้ยงแพะ`)**
   - หมวดหมู่: ชวนออกทริป (พร้อมระบบ RSVP), รีวิวทริป, แจ้งสภาพถนน, อวดรถ & ของแต่ง, ถาม-ตอบช่าง
   - กดลิงก์เส้นทางจากกระทู้เพื่อเปิดวิ่งบนแผนที่ได้ทันที
3. **Royal Enfield Knowledge Base**
   - เปรียบเทียบสเปกไลน์อัพรถ Royal Enfield Thailand (450cc Sherpa, 650cc Twin, 350cc J-Series)
   - คู่มือแต่งทัวร์ริ่ง เทคนิคขี่ทางเขา และการแก้ปัญหาเฉพาะหน้า
   - ตารางเช็คระยะ & **Interactive T-CLOCS Pre-Ride Checklist**
   - ศูนย์บริการ Royal Enfield และอู่นอกแนะนำตามภูมิภาค
4. **ระบบสมาชิก Register / Login & Role-Based Access Control (Admin / User / Guest)**
   - **Guest**: เข้าชมข้อมูลทั่วไป แผนที่ มอเตอร์ไซค์วิ่งตาม Waypoint คลังความรู้ และอ่านกระทู้ได้ แต่ **ไม่สามารถโพสต์ คอมเมนต์ กดถูกใจ ร่วมทริป หรือปักหมุดได้**
   - **User (Rider)**: โพสต์ คอมเมนต์ กดถูกใจ บันทึก ร่วมทริป เพิ่มจุดพักรถ และจัดการโรงรถส่วนตัว
   - **Admin**: จัดการทุกอย่างของ User + ปักหมุด/รับรอง/ลบโพสต์ เพิ่มบทความคลังความรู้ รับรอง/ลบ Waypoint และจัดการสิทธิ์สมาชิก (`User ↔ Admin`, ระงับสิทธิ์)
5. **Customer Journey & UX Architecture View**
   - หน้าสรุปผลการศึกษา Customer Journey 6 ระยะ ตารางสิทธิ์ RBAC และแนวทางออกแบบ Responsive ภายในตัวแอป

## บัญชีทดลองใช้งาน (Demo Accounts)

| Role | Email | Password | สิทธิ์การใช้งาน |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin@goatherder.th` | `admin123` | จัดการสมาชิก โพสต์ คลังความรู้ และ Waypoints เต็มรูปแบบ |
| **User (Rider)** | `rider@goatherder.th` | `rider123` | โพสต์ คอมเมนต์ กดถูกใจ ร่วมทริป และเพิ่มจุดพักรถ |
| **Guest** | *(ไม่ต้องล็อกอิน)* | — | ดูข้อมูลทั่วไป เล่นแผนที่ อ่านคลังความรู้ (View-Only) |

> สามารถสมัครสมาชิกใหม่ผ่านหน้า Register หรือกดปุ่มสลับบทบาท Demo ได้ทันทีภายในหน้าแรกและหน้า Login

## วิธีรันและ Build โปรเจกต์

```bash
# 1. ติดตั้ง dependencies
npm install

# 2. รันเซิร์ฟเวอร์พัฒนา (เปิดที่ http://localhost:5173)
npm run dev

# 3. ตรวจสอบ TypeScript และสร้างไฟล์ Production Build (dist/)
npm run build
```

## การ Deploy (Vercel)

- โปรเจกต์ Vercel `goatherder-community-connect` เชื่อมกับ repository นี้
- Push หรือ merge เข้า `main` จะ deploy ขึ้น Production: https://goatherder-community-connect.vercel.app
- Push เข้า branch อื่น หรือเปิด Pull Request จะได้ Preview deployment
- ค่า build กำหนดไว้ใน `vercel.json`: install `npm ci`, build `npm run build`, output `dist`

> พัฒนาด้วย React 18, TypeScript, Tailwind CSS, Leaflet และ Webpack 5 (Pure JS Toolchain รองรับสภาพแวดล้อม Windows ที่เปิดใช้งาน Application Control)
