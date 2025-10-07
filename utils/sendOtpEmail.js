import nodemailer from "nodemailer";
import "dotenv/config";


const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true, // SSL
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// verify connection
transporter.verify((err, success) => {
  if (err) {
    console.error("SMTP connection error:", err);
  } else {
    console.log("SMTP server is ready ✅");
  }
});

export async function sendOtpEmail(to, otp) {
  try {
    await transporter.sendMail({
      from: `"MyApp Auth" <${process.env.EMAIL_USER}>`,
      to,
      subject: "Your OTP Code",
      text: `Your OTP is ${otp}. It expires in 5 minutes.`,
    });
    console.log("OTP sent to", to);
  } catch (err) {
    console.error("Email error:", err);
    throw err;
  }
}
