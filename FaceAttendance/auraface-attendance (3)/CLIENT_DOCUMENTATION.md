# AuraFace Attendance System
### Premium Face Recognition & Smart Notification Gateways
**Client & Operator Manual | System Documentation**

---

## 1. Executive Summary

**AuraFace Attendance** is a modern, high-precision, AI-inspired biometric face recognition and manual college attendance management system. Designed for educational institutions, it streamlines attendance collection, ensures database integrity, and automates emergency parent-teacher-department notification loops using state-of-the-art dual-delivery alerts (SMS & WhatsApp).

With a refined **glassmorphic Indigo-Violet visual design**, a fully responsive dashboard, and distinct secure role portals, **AuraFace** provides administrators, Head of Departments (HODs), and faculty members with a centralized command center to monitor student absenteeism and manage academic registers securely.

---

## 2. System Architecture & Key Modules

The application is structured into **six core modules**, each performing specialized operations:

### 🖥️ A. Biometric Face-Recognition CCTV Terminal
*   **Immersive CCTV Simulation:** Simulates live security feed capture through device cameras, running advanced neural biometric stream loops.
*   **Dynamic Matching Logs:** Outputs real-time face matching streams, displaying accuracy confidence ratings, student details, timestamps, and database state alignments.
*   **Period Scheduler Mapping:** Tracks college subject periods (Hours 1–6) paired with specific faculty members, verifying matching records on the active timetable.

### 📋 B. Manual Attendance Register
*   **Interactive Grid:** Allows staff to manually mark students as *Present* or *Absent* for any given date with a simple color-coded click.
*   **Search & Filters:** Quickly filter students by Department (CSE, IT, ECE, EEE, MECH) and query names in real-time to update rosters without friction.

### 👤 C. Student Directory & Profile Viewer
*   **Bento-Grid Profiles:** Beautiful, glassmorphic cards presenting comprehensive metrics (Attendance percentage, Total present days, Contact data, and Active Status).
*   **Individual Insights Drawer:** Click on any profile to open a slide-out drawer rendering high-fidelity visualization bars of performance and emergency alert options.

### 🚨 D. Dual-Channel Notification Engine (SMS & WhatsApp)
*   **Session-Specific Format Triggers:** Choose between **Full-Day** or **Half-Day** absence structures to automatically customize alerts.
*   **Smart SMS Simulator:** Features an on-screen smartphone visualizer to verify messages instantly.
*   **Configurable SMS Gateways:** Seamlessly toggle between:
    *   *Simulated Mode*: Audio chime alarms and interactive on-screen smartphone delivery.
    *   *Live Twilio Integration*: Connects to active cloud carrier networks to dispatch real operational texts.
*   **Instant WhatsApp Click-to-Chat:** Direct click-to-chat pre-filled hyperlinks templates mapping to parents and Department HODs to bypass manual typing and zero-credit blocks:
    *   *Parent Notification Template:* `"Parent today your daughter or son [Student Name] absent"`
    *   *HOD Priority Notification Template:* `"AuraFace HOD Alert: Student [Student Name] is ABSENT (Full-Day / Half-Day Session). Parent SMS alerted immediately."`
*   **Local Device Link Protocol:** Supports native `sms:` protocols, initiating native device messengers with custom presets instantly.

### 📊 E. Comprehensive Analytics Reports
*   **Critical Deficient Alarms:** Automatically highlights students who possess attendance ratios critically below the mandatory **75% threshold**.
*   **Print and Export Controls:** Includes a polished print layout optimizer to print rosters or export tables directly into clean PDFs for administrative board reviews.

### 🛢️ F. Live SQL Database Simulation (MySQL Workbench)
*   **Database Visualization:** Integrated MySQL Workbench console panel. Shows simulated relational schemas (`students`, `attendance_logs`, `staff_registers`).
*   **Dynamic Queries:** Watch simulated SQL operations run in response to application events (such as adding students, editing staff, or logging automatic face entries).

---

## 3. User Roles & Access Management

To enforce security roles, **AuraFace** features a secure login panel:

1.  **Administrator / HOD Portal**
    *   *Access credentials preset button:* Admins logs in to manage enrolled faculty staff, add new students to the academic registry, drop registered members, and review institute-wide attendance sheets.
2.  **Faculty / Staff Portal**
    *   *Access credentials preset button:* Staff logs in to initiate automated CCTV scanning or access the manual roster to mark periods.

---

## 4. Setup, Configuration & Deployment Guide

This documentation serves as a step-by-step developer handover guide for deploying the application on standard nodes.

### Prerequisites
*   **Node.js:** v18.0.0 or higher
*   **npm:** v9.0.0 or higher

### Installing Dependencies
Run the command below in the project root directory:
```bash
npm install
```

### Development Server Initiation
To spin up the local development environment with Hot Reloading active:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production
To bundle and optimize the application as static SPA files for staging deployment:
```bash
npm run build
```
This compilation outputs all assets into the `/dist` directory, ready to be served via Nginx or Cloud hosting services.

---

## 5. Integrating Live Twilio SMS (Optional)

To enable genuine SMS broadcasts instead of purely virtual simulation, configure the system on-screen with your Twilio API credentials:

1.  Log in to your **Twilio Console** ([twilio.com](https://www.twilio.com)).
2.  Retrieve your **Account SID**, **Auth Token**, and **Twilio Phone Number**.
3.  Access the **AuraFace > Student Directory Profile Viewer** panel.
4.  Navigate to the **SMS Carrier Configurator** section located at the top toolbar.
5.  Enter your credentials and select **Twilio Gateway Mode**.
6.  *Verification test:* Open a student's profile, click on "Send Emergency SMS", and verify the live text delivery on your phone.

---

## 6. Standard Administrative Workflows

### How to Mark Attendance using CCTV:
1.  Navigate to the **Automatic CCTV Scanner** page.
2.  Grant camera access permissions (required for facial grid visualization).
3.  Choose the scheduled Class Department (e.g., *Computer Science*), Period Hour, and Active Subject Staff.
4.  Activate the feed. The custom face tracker will lock onto faces in the viewport, run automated biographical lookups, and log attendance entries onto the database stream with audio chimes.

### How to Dispatch Parent Absence Notices:
1.  Navigate to the **Student Directory** screen.
2.  Search or filter for an absent student. Look for the red **"ABSENT"** badge tag or the **"⚠️ Attendance Deficient"** indicator (under 75%).
3.  Click the student's profile card to open the insights action drawer.
4.  Under **"Day Session Format"**, choose **Full-Day** or **Half-Day** depending on the academic status.
5.  Click **"Verify & Send Parent SMS"** to dispatch simulated SMS messages to the Parents and HOD Office phone, or click the green **"WhatsApp Parent"** and **"WhatsApp HOD"** triggers to open direct messengers pre-loaded with the configured templates.

---

*Document Drafted: May 2026*  
*AuraFace Attendance Management Technologies*
