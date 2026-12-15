import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Validate email is provided
    if (!email || typeof email !== 'string' || email.trim() === '') {
      return NextResponse.json(
        { 
          error: 'Email is required and must be a non-empty string',
          code: 'INVALID_EMAIL' 
        },
        { status: 400 }
      );
    }

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Check if user exists
    const existingUser = await db.select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    // If user exists, generate reset token and send email
    if (existingUser.length > 0) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000).toISOString();

      await db.update(users)
        .set({
          resetToken,
          resetTokenExpiry,
          updatedAt: new Date().toISOString()
        })
        .where(eq(users.id, existingUser[0].id));

      // Send reset email using Resend
      try {
        const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

        const { data, error } = await resend.emails.send({
          from: 'SafeHer <onboarding@resend.dev>',
          to: normalizedEmail,
          subject: '🔒 Reset Your SafeHer Password',
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #9333ea 0%, #db2777 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
                .button { display: inline-block; background: linear-gradient(135deg, #9333ea 0%, #db2777 100%); color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
                .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 5px; }
                .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>🔒 Password Reset Request</h1>
                </div>
                <div class="content">
                  <h2>Hello ${existingUser[0].fullName},</h2>
                  <p>We received a request to reset your SafeHer account password.</p>
                  <p>Click the button below to create a new password:</p>
                  <div style="text-align: center;">
                    <a href="${resetUrl}" class="button">Reset Password</a>
                  </div>
                  <p>Or copy and paste this link into your browser:</p>
                  <p style="word-break: break-all; background: white; padding: 10px; border-radius: 5px; font-size: 12px;">${resetUrl}</p>
                  <div class="warning">
                    <strong>⚠️ Important:</strong>
                    <ul style="margin: 10px 0;">
                      <li>This link will expire in <strong>1 hour</strong></li>
                      <li>If you didn't request this, please ignore this email</li>
                      <li>Your password won't change until you create a new one</li>
                    </ul>
                  </div>
                  <p>For your security, never share this link with anyone.</p>
                </div>
                <div class="footer">
                  <p>This is an automated email from SafeHer Women Safety System</p>
                  <p>Stay safe! 💜</p>
                </div>
              </div>
            </body>
            </html>
          `,
        });

        if (error) {
          console.error('Resend email error:', error);
          return NextResponse.json(
            { 
              error: 'Failed to send password reset email. Please try again later.',
              code: 'EMAIL_SEND_FAILED'
            },
            { status: 500 }
          );
        }

        console.log('Password reset email sent successfully:', data);
      } catch (emailError) {
        console.error('Error sending reset email:', emailError);
        return NextResponse.json(
          { 
            error: 'Failed to send password reset email. Please try again later.',
            code: 'EMAIL_SEND_FAILED'
          },
          { status: 500 }
        );
      }
    }

    // Always return the same success message (security best practice)
    return NextResponse.json(
      { 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
      },
      { status: 500 }
    );
  }
}