# M/S Dream Solutions – Owner's Operational Handbook

Welcome to the operational guide for **M/S Dream Solutions**. This manual explains how proprietor **Gopal Chakraborty** and management operate the website, staff console, inventory, billing, and mobile applications.

---

## 1. Security First: No Passwords & OTP Login
Nobody in Dream Solutions ever creates, memorizes, or resets a password:
1. Open `https://yourdomain.com/portal` (or open the installed Dream Solutions mobile app).
2. Enter your registered mobile number (`OWNER_PHONE`) or email (`OWNER_EMAIL`).
3. Select your preferred delivery channel: **SMS**, **WhatsApp**, or **Email**.
4. Click **Get Verification Code**. You will receive a 6-digit code valid for 5 minutes.
5. Enter the code and click **Verify & Sign In**. Check **Remember this device** to stay signed in for 30 days on your personal phone or computer.

*Note: In local development mode (`NODE_ENV != production`), the 6-digit code is automatically displayed in the terminal console for convenient testing.*

---

## 2. Phone Number Privacy & WhatsApp Routing
- **Public Privacy**: Your actual phone number is never displayed anywhere on the public website, HTML code, footer, or sitemap.
- **Request a Call Back**: Potential clients fill out their name, phone number, and preferred time. Their request appears immediately on your Dashboard and alerts you via WhatsApp/SMS.
- **WhatsApp Buttons**: All "Chat on WhatsApp" links point to `/go/whatsapp`. This server-side route reads your number securely from your server environment variables and redirects the customer to WhatsApp with a prefilled message. Once WhatsApp opens, your number will be visible inside the WhatsApp application itself (which is standard for WhatsApp chats).

---

## 3. Onboarding Field Employees
When hiring temporary or permanent technicians for election surveillance or puja events:
1. Sign in to the portal and click the **Staff** tab.
2. Under **Create Field Employee & Auto-Invite**, enter:
   - Full Name
   - Mobile Number (this is their login contact)
   - Work Purpose (e.g. *Kalna SDO Booth Surveillance*)
   - Work From and Work To dates
   - Assigned geofenced location
   - Camera target count
3. Click **Create Employee & Send Invite**.
4. The system automatically sends an SMS/WhatsApp and email message to the technician:
   > *"You have been added to Dream Solutions. Open https://yourdomain.com/portal and sign in with this mobile number. You will receive a code."*
5. The technician can only sign in between their assigned **Work From** and **Work To** dates. Outside those dates, or if you click **Disable**, their access is immediately refused.

---

## 4. Employee Profiles, Identity Verification & ID Cards
To maintain security during government elections and industrial jobs:
1. In the **Staff** tab, click **Profile & Docs** next to any technician.
2. Technicians can upload their photo, residential addresses, emergency contacts, bank/UPI payout details, and identity documents (Voter ID, PAN, masked Aadhaar, or address proofs).
3. **Owner Review**: As owner, you can view each document through a 5-minute signed, watermarked link and click **Verify** or **Reject** (with a reason).
4. **Print Employee ID Card**:
   - Click **Print ID Card (PDF)**.
   - The system generates an official PDF badge featuring the Dream Solutions logo, employee photo, ID number, authorized work dates, and a verification QR code.
   - Anyone scanning the QR code on-site is directed to `/verify/id/[empId]`, which confirms their validity without exposing their personal phone number or Aadhaar details.
5. **Staff Departure**: When a temporary worker leaves, click **Delete All Documents** to securely purge all stored identity copies from disk storage.

---

## 5. Stock Inventory, Barcodes & SIM Cards
1. **Adding Stock**: Under the **Stock** tab, enter item name, category, quantity, and barcode. For IoT data SIM cards, enter the SIM number and network operator.
2. **Barcode Scanning**:
   - On Android and desktop: Point your camera to auto-scan barcodes.
   - On iPhone Safari: If the browser blocks video scanning, use the camera frame or the **Manual Entry** box to type or paste the code.
3. **Issuing Stock**:
   - Select the item, choose the staff member or client, and enter quantity and any advance cash taken.
   - Issuing automatically reduces the available stock.
4. **Returns**:
   - When equipment is returned from a site, click **Return** on the deployment record.
   - Enter the returned quantity (supports partial returns). The available stock is restored immediately.

---

## 6. Billing, Invoices & Due Payment Reminders
1. Under the **Billing** tab, enter the client name, mobile number, purpose, and line items.
2. Click **Create Invoice**.
3. **Share Invoice**:
   - Click **PDF** to download a formatted company bill.
   - Click **Share** to send the invoice breakdown and PDF directly to the client's WhatsApp.
4. **Recording Payments**:
   - Click **+ Pay** to record partial cash, UPI, or bank payments against the bill.
5. **Automated Reminders**:
   - Invoices with an outstanding balance receive an automated reminder SMS every 3 days.
   - You can also trigger an instant reminder by clicking **SMS Due**.

---

## 7. Geofencing & Real-Time Staff Monitoring
- **Location Setup**: Search landmarks (e.g. *Purbasthali-II BDO Office*) to set GPS coordinates and allowed radius (default 50 meters).
- **Shift Actions**: Staff check in via **Start Work**, submit mid-day **Report**, and log **End Work** with a photo snapshot and GPS fix.
- **Server-Side Geofencing**: The server compares the phone's coordinates against the assigned site. If a technician is outside the allowed perimeter, blocks location permissions, or transmits no signal for 5 minutes during an active shift, an immediate alert is generated and sent to your phone.

---

## 8. Database Backup & Restore Procedures

### A. If using PostgreSQL (Supabase / Neon)
- **Automated Daily Backups**: Enabled automatically on Supabase and Neon.
- **Manual Backup**:
  ```bash
  pg_dump -d "YOUR_POSTGRES_DATABASE_URL" -F c -b -v -f "dream_solutions_backup_$(date +%Y%m%d).dump"
  ```
- **Restore**:
  ```bash
  pg_restore -d "YOUR_POSTGRES_DATABASE_URL" -v "dream_solutions_backup_YYYYMMDD.dump"
  ```

### B. If using Server Disk Store (`DATA_DIR/db.json`)
- **Daily Backup**:
  Copy the `data/db.json` file and `data/storage/` folder to a secure backup drive:
  ```bash
  cp data/db.json "backups/db_backup_$(date +%Y%m%d).json"
  tar -czf "backups/storage_backup_$(date +%Y%m%d).tar.gz" data/storage/
  ```
- **Restore**:
  Stop the server, replace `data/db.json` with your backup copy, and restart the application.
