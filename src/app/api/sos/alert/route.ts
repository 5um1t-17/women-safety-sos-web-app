import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { sosAlerts, emergencyContacts, users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import twilio from 'twilio';
import nodemailer from 'nodemailer';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, latitude, longitude, alertMessage, photos } = body;

    // Validate required fields
    if (!userId) {
      return NextResponse.json(
        {
          error: 'userId is required',
          code: 'MISSING_USER_ID',
        },
        { status: 400 }
      );
    }

    if (latitude === undefined || latitude === null) {
      return NextResponse.json(
        {
          error: 'latitude is required',
          code: 'MISSING_LATITUDE',
        },
        { status: 400 }
      );
    }

    if (longitude === undefined || longitude === null) {
      return NextResponse.json(
        {
          error: 'longitude is required',
          code: 'MISSING_LONGITUDE',
        },
        { status: 400 }
      );
    }

    // Validate userId is a valid integer
    const parsedUserId = parseInt(userId);
    if (isNaN(parsedUserId)) {
      return NextResponse.json(
        {
          error: 'userId must be a valid integer',
          code: 'INVALID_USER_ID',
        },
        { status: 400 }
      );
    }

    // Validate latitude is a valid number
    const parsedLatitude = parseFloat(latitude);
    if (isNaN(parsedLatitude)) {
      return NextResponse.json(
        {
          error: 'latitude must be a valid number',
          code: 'INVALID_LATITUDE',
        },
        { status: 400 }
      );
    }

    // Validate longitude is a valid number
    const parsedLongitude = parseFloat(longitude);
    if (isNaN(parsedLongitude)) {
      return NextResponse.json(
        {
          error: 'longitude must be a valid number',
          code: 'INVALID_LONGITUDE',
        },
        { status: 400 }
      );
    }

    // Prepare alert data
    const alertData: any = {
      userId: parsedUserId,
      latitude: parsedLatitude,
      longitude: parsedLongitude,
      status: 'active',
      createdAt: new Date().toISOString(),
      resolvedAt: null,
    };

    // Add alertMessage if provided and trim it
    if (alertMessage !== undefined && alertMessage !== null) {
      alertData.alertMessage = typeof alertMessage === 'string' ? alertMessage.trim() : String(alertMessage).trim();
    }

    // Create SOS alert
    const newAlert = await db.insert(sosAlerts).values(alertData).returning();

    // Fetch user details
    const userDetails = await db
      .select()
      .from(users)
      .where(eq(users.id, parsedUserId))
      .limit(1);

    const userName = userDetails[0]?.fullName || 'User';

    // Fetch emergency contacts for this user
    const contacts = await db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.userId, parsedUserId));

    // Initialize Twilio client
    const twilioClient = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );

    // Prepare SMS details
    const googleMapsLink = `https://www.google.com/maps?q=${parsedLatitude},${parsedLongitude}`;
    const timestamp = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
    const customMessage = alertMessage ? `\n\nMessage: ${alertMessage}` : '';
    
    const smsBody = `🚨 EMERGENCY ALERT 🚨\n\n${userName} has triggered an SOS alert!\n\nTime: ${timestamp}\nLocation: ${googleMapsLink}${customMessage}\n\nPlease check on them immediately!`;

    // Send SMS to all emergency contacts
    const smsResults = [];
    for (const contact of contacts) {
      try {
        const message = await twilioClient.messages.create({
          body: smsBody,
          from: process.env.TWILIO_PHONE_NUMBER,
          to: contact.contactPhone,
        });
        
        smsResults.push({
          contactName: contact.contactName,
          contactPhone: contact.contactPhone,
          status: 'sent',
          messageSid: message.sid,
        });
      } catch (smsError: any) {
        console.error(`Failed to send SMS to ${contact.contactPhone}:`, smsError);
        smsResults.push({
          contactName: contact.contactName,
          contactPhone: contact.contactPhone,
          status: 'failed',
          error: smsError.message,
        });
      }
    }

    // Send emails with photos
    const emailResults = [];
    
    if (contacts.length > 0) {
      try {
        // Create nodemailer transporter
        const transporter = nodemailer.createTransport({
          host: process.env.EMAIL_HOST || 'smtp.gmail.com',
          port: parseInt(process.env.EMAIL_PORT || '587'),
          secure: false,
          auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASSWORD,
          },
        });

        // Prepare photo attachments
        const attachments = photos && Array.isArray(photos) ? photos.map((photo: string, index: number) => {
          // Convert base64 to buffer
          const base64Data = photo.replace(/^data:image\/\w+;base64,/, '');
          return {
            filename: `emergency_photo_${index + 1}.jpg`,
            content: Buffer.from(base64Data, 'base64'),
            contentType: 'image/jpeg',
          };
        }) : [];

        // Send email to each contact
        for (const contact of contacts) {
          try {
            const emailHtml = `
              <!DOCTYPE html>
              <html>
              <head>
                <style>
                  body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                  .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                  .header { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                  .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                  .alert-box { background: white; border-left: 4px solid #ef4444; padding: 20px; margin: 20px 0; border-radius: 5px; }
                  .info-item { margin: 10px 0; }
                  .info-label { font-weight: bold; color: #555; }
                  .button { display: inline-block; padding: 12px 24px; background: #ef4444; color: white; text-decoration: none; border-radius: 5px; margin: 10px 0; }
                  .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="header">
                    <h1>🚨 EMERGENCY SOS ALERT</h1>
                  </div>
                  <div class="content">
                    <div class="alert-box">
                      <h2>Emergency Alert from ${userName}</h2>
                      <p><strong>${userName}</strong> has triggered an SOS emergency alert and needs immediate assistance!</p>
                      
                      <div class="info-item">
                        <span class="info-label">Time:</span> ${timestamp}
                      </div>
                      <div class="info-item">
                        <span class="info-label">Location:</span><br>
                        Latitude: ${parsedLatitude.toFixed(6)}<br>
                        Longitude: ${parsedLongitude.toFixed(6)}
                      </div>
                      ${alertMessage ? `<div class="info-item"><span class="info-label">Message:</span> ${alertMessage}</div>` : ''}
                      
                      <a href="${googleMapsLink}" class="button" target="_blank">📍 View Location on Google Maps</a>
                      
                      <p style="margin-top: 20px; color: #dc2626; font-weight: bold;">
                        ⚠️ This is an emergency situation. Please check on ${userName} immediately!
                      </p>
                      
                      ${attachments.length > 0 ? '<p style="margin-top: 15px;">📸 Real-time photos have been attached to this email.</p>' : ''}
                    </div>
                    
                    <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px;">
                      <strong>Emergency Services:</strong><br>
                      Police: 100 | Women Helpline: 1091 | Emergency: 112
                    </div>
                  </div>
                  <div class="footer">
                    <p>This is an automated emergency alert from SafeHer Women Safety System</p>
                    <p>Stay Safe, Stay Connected</p>
                  </div>
                </div>
              </body>
              </html>
            `;

            await transporter.sendMail({
              from: `"SafeHer Emergency Alert" <${process.env.EMAIL_USER}>`,
              to: contact.email,
              subject: `🚨 EMERGENCY ALERT - ${userName} needs help!`,
              html: emailHtml,
              attachments: attachments,
            });

            emailResults.push({
              contactName: contact.contactName,
              email: contact.email,
              status: 'sent',
            });
          } catch (emailError: any) {
            console.error(`Failed to send email to ${contact.email}:`, emailError);
            emailResults.push({
              contactName: contact.contactName,
              email: contact.email,
              status: 'failed',
              error: emailError.message,
            });
          }
        }
      } catch (error: any) {
        console.error('Email service error:', error);
      }
    }

    return NextResponse.json(
      {
        message: 'SOS alert created successfully',
        alert: newAlert[0],
        smsNotifications: {
          totalContacts: contacts.length,
          sent: smsResults.filter(r => r.status === 'sent').length,
          failed: smsResults.filter(r => r.status === 'failed').length,
          results: smsResults,
        },
        emailNotifications: {
          totalContacts: contacts.length,
          sent: emailResults.filter(r => r.status === 'sent').length,
          failed: emailResults.filter(r => r.status === 'failed').length,
          photosCaptured: photos ? photos.length : 0,
          results: emailResults,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('POST error:', error);
    return NextResponse.json(
      {
        error: 'Internal server error: ' + error.message,
      },
      { status: 500 }
    );
  }
}