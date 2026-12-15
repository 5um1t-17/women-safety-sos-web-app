import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { sosAlerts } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function PUT(request: NextRequest) {
  try {
    // Extract and validate ID parameter
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid alert ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const alertId = parseInt(id);

    // Check if alert exists
    const existingAlert = await db
      .select()
      .from(sosAlerts)
      .where(eq(sosAlerts.id, alertId))
      .limit(1);

    if (existingAlert.length === 0) {
      return NextResponse.json(
        { error: 'SOS alert not found', code: 'ALERT_NOT_FOUND' },
        { status: 404 }
      );
    }

    // Update alert status to resolved
    const updatedAlert = await db
      .update(sosAlerts)
      .set({
        status: 'resolved',
        resolvedAt: new Date().toISOString(),
      })
      .where(eq(sosAlerts.id, alertId))
      .returning();

    if (updatedAlert.length === 0) {
      return NextResponse.json(
        { error: 'SOS alert not found', code: 'ALERT_NOT_FOUND' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: 'SOS alert resolved successfully',
        alert: updatedAlert[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}