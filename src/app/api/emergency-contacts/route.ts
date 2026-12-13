import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { emergencyContacts } from '@/db/schema';
import { eq, and, or } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId || isNaN(parseInt(userId))) {
      return NextResponse.json(
        { 
          error: 'Valid userId is required',
          code: 'INVALID_USER_ID'
        },
        { status: 400 }
      );
    }

    const contacts = await db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.userId, parseInt(userId)));

    return NextResponse.json({ contacts });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, contactName, contactPhone, email, relationship } = body;

    if (!userId || typeof userId !== 'number') {
      return NextResponse.json(
        { 
          error: 'userId is required and must be a number',
          code: 'MISSING_USER_ID'
        },
        { status: 400 }
      );
    }

    if (!contactName || typeof contactName !== 'string' || contactName.trim() === '') {
      return NextResponse.json(
        { 
          error: 'contactName is required and must be a non-empty string',
          code: 'MISSING_CONTACT_NAME'
        },
        { status: 400 }
      );
    }

    if (!contactPhone || typeof contactPhone !== 'string' || contactPhone.trim() === '') {
      return NextResponse.json(
        { 
          error: 'contactPhone is required and must be a non-empty string',
          code: 'MISSING_CONTACT_PHONE'
        },
        { status: 400 }
      );
    }

    // Validate phone number format (Indian phone numbers)
    const phoneRegex = /^(\+91[\-\s]?)?[6-9]\d{9}$/;
    if (!phoneRegex.test(contactPhone.trim())) {
      return NextResponse.json(
        { 
          error: 'Invalid phone number format. Please enter a valid Indian phone number',
          code: 'INVALID_PHONE_FORMAT'
        },
        { status: 400 }
      );
    }

    if (!email || typeof email !== 'string' || email.trim() === '') {
      return NextResponse.json(
        { 
          error: 'email is required and must be a non-empty string',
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

    if (!relationship || typeof relationship !== 'string' || relationship.trim() === '') {
      return NextResponse.json(
        { 
          error: 'relationship is required and must be a non-empty string',
          code: 'MISSING_RELATIONSHIP'
        },
        { status: 400 }
      );
    }

    // Check for duplicate email or phone number for this user
    const existingContacts = await db
      .select()
      .from(emergencyContacts)
      .where(
        and(
          eq(emergencyContacts.userId, userId),
          or(
            eq(emergencyContacts.email, email.trim().toLowerCase()),
            eq(emergencyContacts.contactPhone, contactPhone.trim())
          )
        )
      );

    if (existingContacts.length > 0) {
      const duplicateEmail = existingContacts.find(c => c.email === email.trim().toLowerCase());
      const duplicatePhone = existingContacts.find(c => c.contactPhone === contactPhone.trim());
      
      if (duplicateEmail && duplicatePhone) {
        return NextResponse.json(
          { 
            error: 'This email and phone number already exist in your emergency contacts',
            code: 'DUPLICATE_EMAIL_AND_PHONE'
          },
          { status: 409 }
        );
      } else if (duplicateEmail) {
        return NextResponse.json(
          { 
            error: 'This email already exists in your emergency contacts',
            code: 'DUPLICATE_EMAIL'
          },
          { status: 409 }
        );
      } else if (duplicatePhone) {
        return NextResponse.json(
          { 
            error: 'This phone number already exists in your emergency contacts',
            code: 'DUPLICATE_PHONE'
          },
          { status: 409 }
        );
      }
    }

    const newContact = await db
      .insert(emergencyContacts)
      .values({
        userId,
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        email: email.trim().toLowerCase(),
        relationship: relationship.trim(),
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(
      {
        message: 'Emergency contact added successfully',
        contact: newContact[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { 
          error: 'Valid id is required',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { contactName, contactPhone, email, relationship } = body;

    if (!contactName && !contactPhone && !email && !relationship) {
      return NextResponse.json(
        { 
          error: 'At least one field (contactName, contactPhone, email, or relationship) must be provided',
          code: 'NO_FIELDS_TO_UPDATE'
        },
        { status: 400 }
      );
    }

    const existingContact = await db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.id, parseInt(id)))
      .limit(1);

    if (existingContact.length === 0) {
      return NextResponse.json(
        { error: 'Emergency contact not found' },
        { status: 404 }
      );
    }

    const updates: any = {};
    if (contactName !== undefined) {
      if (typeof contactName !== 'string' || contactName.trim() === '') {
        return NextResponse.json(
          { 
            error: 'contactName must be a non-empty string',
            code: 'INVALID_CONTACT_NAME'
          },
          { status: 400 }
        );
      }
      updates.contactName = contactName.trim();
    }
    if (contactPhone !== undefined) {
      if (typeof contactPhone !== 'string' || contactPhone.trim() === '') {
        return NextResponse.json(
          { 
            error: 'contactPhone must be a non-empty string',
            code: 'INVALID_CONTACT_PHONE'
          },
          { status: 400 }
        );
      }
      updates.contactPhone = contactPhone.trim();
    }
    if (email !== undefined) {
      if (typeof email !== 'string' || email.trim() === '') {
        return NextResponse.json(
          { 
            error: 'email must be a non-empty string',
            code: 'INVALID_EMAIL'
          },
          { status: 400 }
        );
      }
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
      updates.email = email.trim().toLowerCase();
    }
    if (relationship !== undefined) {
      if (typeof relationship !== 'string' || relationship.trim() === '') {
        return NextResponse.json(
          { 
            error: 'relationship must be a non-empty string',
            code: 'INVALID_RELATIONSHIP'
          },
          { status: 400 }
        );
      }
      updates.relationship = relationship.trim();
    }

    const updatedContact = await db
      .update(emergencyContacts)
      .set(updates)
      .where(eq(emergencyContacts.id, parseInt(id)))
      .returning();

    return NextResponse.json({
      message: 'Emergency contact updated successfully',
      contact: updatedContact[0],
    });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { 
          error: 'Valid id is required',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    const existingContact = await db
      .select()
      .from(emergencyContacts)
      .where(eq(emergencyContacts.id, parseInt(id)))
      .limit(1);

    if (existingContact.length === 0) {
      return NextResponse.json(
        { error: 'Emergency contact not found' },
        { status: 404 }
      );
    }

    await db
      .delete(emergencyContacts)
      .where(eq(emergencyContacts.id, parseInt(id)))
      .returning();

    return NextResponse.json({
      message: 'Emergency contact deleted successfully',
    });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error') },
      { status: 500 }
    );
  }
}