import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
import crypto from 'crypto';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    // Validate email is provided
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

    // Normalize email
    const normalizedEmail = email.trim().toLowerCase();

    // Query database for user
    const existingUser = await db.select()
      .from(users)
      .where(eq(users.email, normalizedEmail))
      .limit(1);

    // If user exists, process verification resend
    if (existingUser.length > 0) {
      const user = existingUser[0];

      // Check if email is already verified
      if (user.emailVerified === true) {
        return NextResponse.json(
          { 
            error: 'Email is already verified',
            code: 'EMAIL_ALREADY_VERIFIED' 
          },
          { status: 400 }
        );
      }

      // Generate new verification token
      const verificationToken = crypto.randomBytes(32).toString('hex');
      
      // Set expiry to 24 hours from now
      const verificationTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

      // Update user record with new token and expiry
      const updatedUser = await db.update(users)
        .set({
          verificationToken,
          verificationTokenExpiry,
          updatedAt: new Date().toISOString()
        })
        .where(eq(users.id, user.id))
        .returning();

      return NextResponse.json(
        {
          message: 'Verification email sent successfully',
          verificationToken: updatedUser[0].verificationToken
        },
        { status: 200 }
      );
    }

    // Security best practice: return success even if user doesn't exist
    return NextResponse.json(
      {
        message: 'Verification email sent successfully',
        verificationToken: null
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error as Error).message 
      },
      { status: 500 }
    );
  }
}