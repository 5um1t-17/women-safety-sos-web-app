import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, emergencyContacts } from '@/db/schema';
import { eq } from 'drizzle-orm';
const bcrypt = require('bcrypt');
import crypto from 'crypto';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { fullName, email, phone, password, emergencyContacts: emergencyContactsData } = body;

    // Validate required fields
    if (!fullName || typeof fullName !== 'string' || fullName.trim() === '') {
      return NextResponse.json(
        { 
          error: 'Full name is required and must be a non-empty string',
          code: 'MISSING_FULL_NAME'
        },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || email.trim() === '') {
      return NextResponse.json(
        { 
          error: 'Email is required',
          code: 'MISSING_EMAIL'
        },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return NextResponse.json(
        { 
          error: 'Invalid email format',
          code: 'INVALID_EMAIL_FORMAT'
        },
        { status: 400 }
      );
    }

    if (!phone || typeof phone !== 'string' || phone.trim() === '') {
      return NextResponse.json(
        { 
          error: 'Phone number is required',
          code: 'MISSING_PHONE'
        },
        { status: 400 }
      );
    }

    if (!password || typeof password !== 'string') {
      return NextResponse.json(
        { 
          error: 'Password is required',
          code: 'MISSING_PASSWORD'
        },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { 
          error: 'Password must be at least 8 characters long',
          code: 'PASSWORD_TOO_SHORT'
        },
        { status: 400 }
      );
    }

    // Validate emergency contacts if provided
    if (emergencyContactsData && Array.isArray(emergencyContactsData)) {
      for (let i = 0; i < emergencyContactsData.length; i++) {
        const contact = emergencyContactsData[i];
        
        if (!contact.contactName || typeof contact.contactName !== 'string' || contact.contactName.trim() === '') {
          return NextResponse.json(
            { 
              error: `Emergency contact ${i + 1}: Contact name is required`,
              code: 'INVALID_EMERGENCY_CONTACT'
            },
            { status: 400 }
          );
        }

        if (!contact.contactPhone || typeof contact.contactPhone !== 'string' || contact.contactPhone.trim() === '') {
          return NextResponse.json(
            { 
              error: `Emergency contact ${i + 1}: Contact phone is required`,
              code: 'INVALID_EMERGENCY_CONTACT'
            },
            { status: 400 }
          );
        }

        if (!contact.email || typeof contact.email !== 'string' || contact.email.trim() === '') {
          return NextResponse.json(
            { 
              error: `Emergency contact ${i + 1}: Email is required`,
              code: 'INVALID_EMERGENCY_CONTACT'
            },
            { status: 400 }
          );
        }

        // Validate email format for emergency contact
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(contact.email.trim())) {
          return NextResponse.json(
            { 
              error: `Emergency contact ${i + 1}: Invalid email format`,
              code: 'INVALID_EMERGENCY_CONTACT'
            },
            { status: 400 }
          );
        }

        if (!contact.relationship || typeof contact.relationship !== 'string' || contact.relationship.trim() === '') {
          return NextResponse.json(
            { 
              error: `Emergency contact ${i + 1}: Relationship is required`,
              code: 'INVALID_EMERGENCY_CONTACT'
            },
            { status: 400 }
          );
        }
      }
    }

    // Sanitize inputs
    const sanitizedFullName = fullName.trim();
    const sanitizedEmail = email.trim().toLowerCase();
    const sanitizedPhone = phone.trim();

    // Check if email already exists
    const existingUser = await db.select()
      .from(users)
      .where(eq(users.email, sanitizedEmail))
      .limit(1);

    if (existingUser.length > 0) {
      return NextResponse.json(
        { 
          error: 'Email already registered',
          code: 'EMAIL_EXISTS'
        },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    // Create user
    const now = new Date().toISOString();
    const newUser = await db.insert(users)
      .values({
        fullName: sanitizedFullName,
        email: sanitizedEmail,
        phone: sanitizedPhone,
        passwordHash: passwordHash,
        emailVerified: false,
        verificationToken: verificationToken,
        verificationTokenExpiry: verificationTokenExpiry,
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    if (newUser.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to create user',
          code: 'USER_CREATION_FAILED'
        },
        { status: 500 }
      );
    }

    const createdUser = newUser[0];

    // Insert emergency contacts if provided
    if (emergencyContactsData && Array.isArray(emergencyContactsData) && emergencyContactsData.length > 0) {
      const contactsToInsert = emergencyContactsData.map(contact => ({
        userId: createdUser.id,
        contactName: contact.contactName.trim(),
        contactPhone: contact.contactPhone.trim(),
        email: contact.email.trim(),
        relationship: contact.relationship.trim(),
        createdAt: new Date().toISOString(),
      }));

      await db.insert(emergencyContacts)
        .values(contactsToInsert);
    }

    // Send verification email via Resend
    const verificationLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify-email?token=${verificationToken}`;
    
    try {
      await resend.emails.send({
        from: 'SafeHer <onboarding@resend.dev>',
        to: sanitizedEmail,
        subject: 'Verify Your SafeHer Account',
        html: `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #9333ea 0%, #ec4899 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
                .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
                .button { display: inline-block; background: linear-gradient(135deg, #9333ea 0%, #ec4899 100%); color: white; padding: 14px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0; }
                .footer { text-align: center; margin-top: 30px; color: #6b7280; font-size: 14px; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="header">
                  <h1>🛡️ Welcome to SafeHer!</h1>
                </div>
                <div class="content">
                  <p>Hi ${sanitizedFullName},</p>
                  <p>Thank you for signing up with SafeHer - your personal safety companion.</p>
                  <p>To complete your registration and activate your account, please verify your email address by clicking the button below:</p>
                  <div style="text-align: center;">
                    <a href="${verificationLink}" class="button">Verify Email Address</a>
                  </div>
                  <p>Or copy and paste this link into your browser:</p>
                  <p style="background: white; padding: 15px; border-radius: 5px; word-break: break-all; font-size: 12px;">${verificationLink}</p>
                  <p><strong>This link will expire in 24 hours.</strong></p>
                  <p>If you didn't create this account, please ignore this email.</p>
                  <p>Stay safe,<br>The SafeHer Team</p>
                </div>
                <div class="footer">
                  <p>SafeHer - Empowering Women's Safety in India</p>
                </div>
              </div>
            </body>
          </html>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Continue even if email fails - user can resend verification
    }

    // Return user without password_hash
    const { passwordHash: _, ...userWithoutPassword } = createdUser;

    return NextResponse.json(
      {
        message: 'User registered successfully. Please check your email to verify your account.',
        user: userWithoutPassword,
        emailSent: true,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('POST /api/register error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error'),
        code: 'INTERNAL_SERVER_ERROR'
      },
      { status: 500 }
    );
  }
}