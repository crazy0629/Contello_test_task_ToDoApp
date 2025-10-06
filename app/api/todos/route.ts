import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getTodos, createTodo, ensureTableExists } from '@/lib/dynamodb';

// Helper to get user ID from session
async function getUserId(request: NextRequest): Promise<string | null> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('auth');

  if (!authCookie || !authCookie.value || authCookie.value.length !== 64) {
    return null;
  }

  // In production, validate the session token against a session store
  // For now, use the token as the user ID (demo purposes)
  return authCookie.value;
}

// Ensure table exists on first request
let tableInitialized = false;

export async function GET(request: NextRequest) {
  try {
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    if (!tableInitialized) {
      await ensureTableExists();
      tableInitialized = true;
    }

    const todos = await getTodos(userId);

    return NextResponse.json({ todos });
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { text } = body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    if (!tableInitialized) {
      await ensureTableExists();
      tableInitialized = true;
    }

    const todo = await createTodo(userId, text.trim());

    return NextResponse.json({ todo }, { status: 201 });
  } catch (error) {
    console.error('Error creating todo:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
