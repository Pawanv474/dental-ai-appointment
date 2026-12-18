import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function env(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const patient_name = String(body.patient_name || "").trim().slice(0,100);
    const patient_email = String(body.patient_email || "").trim().slice(0,200);
    const appointment_type = String(body.appointment_type || "").trim().slice(0,100);
    const preferred_date = String(body.preferred_date || "");
    const preferred_time = String(body.preferred_time || "").slice(0,30);

    if (!patient_name || !patient_email.includes("@") || !appointment_type || !preferred_date || !preferred_time) {
      return NextResponse.json({error:"Please complete all fields with a valid email."},{status:400});
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(preferred_date)) {
      return NextResponse.json({error:"Invalid date."},{status:400});
    }

    const supabase = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
      auth: { persistSession:false, autoRefreshToken:false }
    });
    const { data, error } = await supabase.from("appointments").insert({
      patient_name, patient_email, appointment_type, preferred_date, preferred_time
    }).select("id, created_at").single();

    if (error) throw error;

    // Email is a notification to the clinic, not a booking confirmation to the patient.
    const resendKey = process.env.RESEND_API_KEY;
    const to = process.env.ALERT_TO_EMAIL;
    const from = process.env.EMAIL_FROM;
    let emailSent = false;
    if (resendKey && to && from) {
      const mail = await fetch("https://api.resend.com/emails", {
        method:"POST",
        headers:{"Authorization":`Bearer ${resendKey}`,"Content-Type":"application/json"},
        body:JSON.stringify({
          from, to:[to], subject:"New dental appointment request",
          text:`New request\\nName: ${patient_name}\\nEmail: ${patient_email}\\nType: ${appointment_type}\\nPreferred date: ${preferred_date}\\nPreferred time: ${preferred_time}\\nRequest ID: ${data.id}`
        })
      });
      emailSent = mail.ok;
    }

    return NextResponse.json({ok:true, id:data.id, emailSent, note:"Request saved. Clinic must confirm availability."});
  } catch (error) {
    const message = error instanceof Error ? error.message : "Server error";
    return NextResponse.json({error:message},{status:500});
  }
}