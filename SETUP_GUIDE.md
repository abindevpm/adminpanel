# AquaPure — E-Commerce Water Purifier App & Admin Panel

This repository contains the **Mobile App (React Native / Expo)** and **Admin Panel (React + Vite for Vercel)** for the Califnco Round 1 Technical Assignment.

---

## 1. Firebase Setup (₹0 Free Spark Plan)
1. Go to [Firebase Console](https://console.firebase.google.com/) and create a project.
2. Enable **Authentication** → **Email/Password**.
3. Create **Cloud Firestore** (Start in test mode for development).
4. Register a **Web App** in Project Settings and copy the `firebaseConfig` values.
5. Copy `.env.example` to `.env` in **both** folders (`mobile-app/.env` and `admin-panel/.env`) and paste the same Firebase config values.

---

## 2. Razorpay Test Mode, EmailJS & TextBee (₹0 Free)
- **Razorpay Test Mode**: Create a free Razorpay account → Settings → API Keys → Generate **Test Key** (`rzp_test_...`). No KYC needed for test mode. Set `EXPO_PUBLIC_RAZORPAY_KEY_ID` in `mobile-app/.env`.
- **EmailJS**: Create a free account at [emailjs.com](https://www.emailjs.com/), connect Gmail, create an order template (`{{to_name}}`, `{{order_id}}`, `{{total_amount}}`, `{{items_summary}}`), and add `EXPO_PUBLIC_EMAILJS_*` to `mobile-app/.env`.
- **TextBee SMS**: Install the TextBee Android app, copy your API Key & Device ID, and add `EXPO_PUBLIC_TEXTBEE_*` to `mobile-app/.env`.
- **OpenStreetMap**: Works out-of-the-box with zero API key or credit card!

---

## 3. Run the Mobile App (Android)
```bash
cd mobile-app
npx expo start
```
Scan the QR code with **Expo Go** on your Android phone (or press `a` for Android Emulator).

To build a standalone Android APK:
```bash
npx eas build -p android --profile preview
```

---

## 4. Deploy Admin Panel Live on Vercel
```bash
cd admin-panel
npm run build
```
1. Push to GitHub or run `npx vercel --prod` inside `admin-panel/`.
2. Add your `VITE_FIREBASE_*` environment variables in Vercel Project Settings → Environment Variables.
3. Redeploy so your Vercel URL syncs live with Firestore.

---

## 5. Mandatory Screen Recording Checklist
1. **Overview**: Place Android phone (or emulator), Vercel Admin Panel, and Firebase Firestore Console side by side.
2. **Customer Flow**: Log in as Customer → Scroll 54-item catalog → Open a product → Tap image for **Zoom Lightbox** → Toggle **Dark Mode**.
3. **Map & Razorpay**: Add to Cart → Pick delivery address on **OpenStreetMap** → Pay with **Razorpay Test Card** → Show success screen with `ORD-XXXXXX`.
4. **Live Sync (No Refresh)**: Show the exact same Order ID appearing automatically in the **Vercel Admin Panel** and **Firestore** (hold ~5s per view).
5. **Notifications**: Show the Push / Email / SMS notifications.
6. **Dealer Flow**: Register a Dealer → Approve them in the Admin Panel → Log in on mobile → Show **Wholesale B2B prices** → Place a **Bulk Order** → View Order History.
