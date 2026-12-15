import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';
const bcrypt = require('bcrypt');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, newPassword } = body;

    // Validate token is provided
    if (!token || typeof token !== 'string' || token.trim() === '') {
      return NextResponse.json(
        { 
          error: 'Reset token is required',
          code: 'MISSING_TOKEN'
        },
        { status: 400 }
      );
    }

    // Validate newPassword is provided
    if (!newPassword || typeof newPassword !== 'string' || newPassword.trim() === '') {
      return NextResponse.json(
        { 
          error: 'New password is required',
          code: 'MISSING_PASSWORD'
        },
        { status: 400 }
      );
    }

    // Validate newPassword length
    if (newPassword.length < 8) {
      return NextResponse.json(
        { 
          error: 'Password must be at least 8 characters long',
          code: 'PASSWORD_TOO_SHORT'
        },
        { status: 400 }
      );
    }

    // Query database for user with matching resetToken
    const userResult = await db.select()
      .from(users)
      .where(eq(users.resetToken, token))
      .limit(1);

    // Check if user exists with this token
    if (userResult.length === 0) {
      return NextResponse.json(
        { 
          error: 'Invalid or expired reset token',
          code: 'INVALID_TOKEN'
        },
        { status: 400 }
      );
    }

    const user = userResult[0];

    // Check if resetTokenExpiry exists
    if (!user.resetTokenExpiry) {
      return NextResponse.json(
        { 
          error: 'Invalid or expired reset token',
          code: 'INVALID_TOKEN'
        },
        { status: 400 }
      );
    }

    // Parse resetTokenExpiry and check if token is expired
    const tokenExpiry = new Date(user.resetTokenExpiry);
    const now = new Date();

    if (tokenExpiry < now) {
      return NextResponse.json(
        { 
          error: 'Invalid or expired reset token',
          code: 'EXPIRED_TOKEN'
        },
        { status: 400 }
      );
    }

    // Hash the new password
    const passwordHash = await bcrypt.hash(newPassword, 10);

    // Update user record
    const updatedUser = await db.update(users)
      .set({
        passwordHash: passwordHash,
        resetToken: null,
        resetTokenExpiry: null,
        updatedAt: new Date().toISOString()
      })
      .where(eq(users.id, user.id))
      .returning();

    return NextResponse.json(
      { message: 'Password has been reset successfully' },
      { status: 200 }
    );

  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error.message },
      { status: 500 }
    );
  }
}