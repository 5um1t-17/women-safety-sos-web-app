import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: NextRequest) {
  try {
    const { email, imageUrl, message } = await req.json();

    if (!email || !imageUrl) {
      return NextResponse.json(
        { error: "Email and image URL are required" },
        { status: 400 }
      );
    }

    // Fetch the image from URL
    const imageResponse = await fetch(imageUrl);
    if (!imageResponse.ok) {
      return NextResponse.json(
        { error: "Failed to fetch image" },
        { status: 400 }
      );
    }

    const imageBuffer = await imageResponse.arrayBuffer();
    const buffer = Buffer.from(imageBuffer);

    // Create email transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });

    // Send email with photo attachment
    const info = await transporter.sendMail({
      from: `"SafeHer - Test Email" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "📸 Test Photo - SafeHer Email System",
      html: `
        <!DOCTYPE html>
        <html>
          <head>
            <style>
              body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
              }
              .header {
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                padding: 30px;
                border-radius: 10px;
                text-align: center;
                margin-bottom: 30px;
              }
              .content {
                background: #f9fafb;
                padding: 30px;
                border-radius: 10px;
                margin-bottom: 20px;
              }
              .message {
                font-size: 16px;
                margin-bottom: 20px;
              }
              .footer {
                text-align: center;
                color: #666;
                font-size: 14px;
                padding-top: 20px;
                border-top: 1px solid #e5e7eb;
              }
              .success {
                background: #d1fae5;
                color: #065f46;
                padding: 15px;
                border-radius: 8px;
                margin-bottom: 20px;
              }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>📸 Test Photo Email</h1>
              <p>SafeHer Email System Verification</p>
            </div>
            
            <div class="content">
              <div class="success">
                ✅ <strong>Email System Working!</strong> Photos are being delivered successfully.
              </div>
              
              <div class="message">
                <p><strong>Test Message:</strong></p>
                <p>${message || "This is a test email to verify that photos are being sent correctly through the SafeHer email system."}</p>
              </div>
              
              <p><strong>📎 Attachment:</strong> The screenshot image is attached to this email.</p>
              
              <p><strong>What this means:</strong></p>
              <ul>
                <li>✅ Email delivery is working</li>
                <li>✅ Photo attachments are working</li>
                <li>✅ SOS alerts will include photos</li>
                <li>✅ Emergency contacts will receive images</li>
              </ul>
            </div>
            
            <div class="footer">
              <p><strong>SafeHer</strong> - Your Safety, Our Priority</p>
              <p>This is an automated test email from the SafeHer system.</p>
            </div>
          </body>
        </html>
      `,
      attachments: [
        {
          filename: "safeguard-screenshot.png",
          content: buffer,
          contentType: "image/png",
        },
      ],
    });

    return NextResponse.json({
      success: true,
      message: "Email with photo sent successfully!",
      messageId: info.messageId,
      recipient: email,
    });
  } catch (error: any) {
    console.error("Error sending test photo email:", error);
    return NextResponse.json(
      { error: "Failed to send email", details: error.message },
      { status: 500 }
    );
  }
}
