import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { sosAlerts } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userIdParam = searchParams.get('userId');
    const statusParam = searchParams.get('status');
    const limitParam = searchParams.get('limit');
    const offsetParam = searchParams.get('offset');

    // Validate required userId parameter
    if (!userIdParam) {
      return NextResponse.json(
        { 
          error: 'Valid user ID is required',
          code: 'MISSING_USER_ID'
        },
        { status: 400 }
      );
    }

    const userId = parseInt(userIdParam);
    if (isNaN(userId)) {
      return NextResponse.json(
        { 
          error: 'Valid user ID is required',
          code: 'INVALID_USER_ID'
        },
        { status: 400 }
      );
    }

    // Validate status parameter if provided
    const validStatuses = ['active', 'resolved', 'cancelled'];
    if (statusParam && !validStatuses.includes(statusParam)) {
      return NextResponse.json(
        { 
          error: 'Status must be one of: active, resolved, cancelled',
          code: 'INVALID_STATUS'
        },
        { status: 400 }
      );
    }

    // Parse pagination parameters with defaults and limits
    const limit = Math.min(parseInt(limitParam ?? '50'), 100);
    const offset = parseInt(offsetParam ?? '0');

    // Build query with userId filter
    let whereConditions = [eq(sosAlerts.userId, userId)];

    // Add status filter if provided
    if (statusParam) {
      whereConditions.push(eq(sosAlerts.status, statusParam));
    }

    // Execute query with all filters
    const alerts = await db
      .select()
      .from(sosAlerts)
      .where(and(...whereConditions))
      .orderBy(desc(sosAlerts.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(
      {
        alerts: alerts,
        total: alerts.length
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error'),
        code: 'INTERNAL_ERROR'
      },
      { status: 500 }
    );
  }
}