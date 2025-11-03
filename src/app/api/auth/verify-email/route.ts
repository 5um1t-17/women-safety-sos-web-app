import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { verificationToken } = body;

    // Validation: Check if verificationToken is provided
    if (!verificationToken || typeof verificationToken !== 'string' || verificationToken.trim() === '') {
      return NextResponse.json(
        { 
          error: 'Verification token is required',
          code: 'MISSING_TOKEN' 
        },
        { status: 400 }
      );
    }

    // Query database for user with matching verification token
    const userRecords = await db.select()
      .from(users)
      .where(eq(users.verificationToken, verificationToken.trim()))
      .limit(1);

    // Check if user exists
    if (userRecords.length === 0) {
      return NextResponse.json(
        { 
          error: 'Invalid or expired verification token',
          code: 'INVALID_TOKEN' 
        },
        { status: 400 }
      );
    }

    const user = userRecords[0];

    // Check if verificationTokenExpiry exists
    if (!user.verificationTokenExpiry) {
      return NextResponse.json(
        { 
          error: 'Invalid or expired verification token',
          code: 'INVALID_TOKEN' 
        },
        { status: 400 }
      );
    }

    // Check if token is expired
    const expiryDate = new Date(user.verificationTokenExpiry);
    const currentDate = new Date();

    if (expiryDate < currentDate) {
      return NextResponse.json(
        { 
          error: 'Invalid or expired verification token',
          code: 'EXPIRED_TOKEN' 
        },
        { status: 400 }
      );
    }

    // Update user record to mark email as verified
    const updatedUser = await db.update(users)
      .set({
        emailVerified: true,
        verificationToken: null,
        verificationTokenExpiry: null,
        updatedAt: new Date().toISOString()
      })
      .where(eq(users.id, user.id))
      .returning();

    if (updatedUser.length === 0) {
      return NextResponse.json(
        { 
          error: 'Failed to verify email',
          code: 'UPDATE_FAILED' 
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: 'Email verified successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}