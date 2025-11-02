import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, emergencyContacts } from '@/db/schema';
import { eq } from 'drizzle-orm';
const bcrypt = require('bcrypt');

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

    // Create user
    const now = new Date().toISOString();
    const newUser = await db.insert(users)
      .values({
        fullName: sanitizedFullName,
        email: sanitizedEmail,
        phone: sanitizedPhone,
        passwordHash: passwordHash,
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

    // Return user without password_hash
    const { passwordHash: _, ...userWithoutPassword } = createdUser;

    return NextResponse.json(
      {
        message: 'User registered successfully',
        user: userWithoutPassword,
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