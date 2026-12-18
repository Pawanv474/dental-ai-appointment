# Dental AI Appointment MVP — starter package

This is a deployable **starter codebase**, not a finished or compliant clinical system.

## What is implemented
- Appointment request form.
- Server API validation.
- Supabase database insert.
- Optional email notification to the clinic using Resend.
- No automatic booking confirmation. A clinic staff member must confirm availability.

## What is not implemented
- Staff login and protected dashboard.
- Real calendar availability / double-booking prevention.
- Patient SMS reminders.
- Clinic-specific integrations.
- HIPAA compliance or a Business Associate Agreement (BAA).
- Production abuse protection, audit logs, retention/deletion workflow, backups and monitoring.

## Setup
1. Create a Supabase project.
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and service-role key.
4. Create a Resend account, verify an appropriate sending domain, then add `RESEND_API_KEY`, `ALERT_TO_EMAIL` and `EMAIL_FROM`.
5. Run `npm install`, then `npm run dev`.
6. Open `http://localhost:3000`.

## Security / privacy warning
Do not collect real patient health details or use this with a real clinic until the clinic and qualified compliance/security professionals approve the full system. Appointment requests can reveal sensitive health-related information. The Supabase service-role key must remain server-side and must never be placed in a `NEXT_PUBLIC_` variable.

The current `/dashboard` page is intentionally a placeholder. Do not expose patient data without staff authentication and authorization.

## Sales demo
Use fictional names and test email addresses only. Tell clinics clearly that this is a demonstration and does not confirm an appointment.
