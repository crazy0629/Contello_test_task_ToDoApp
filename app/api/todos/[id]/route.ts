import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { updateTodo, deleteTodo } from '@/lib/dynamodb';

// Helper to get user ID from session
async function getUserId(request: NextRequest): Promise<string | null> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('auth');

  if (!authCookie || !authCookie.value || authCookie.value.length !== 64) {
    return null;
  }

  return authCookie.value;
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const body = await request.json();

    const todo = await updateTodo(userId, id, body);

    return NextResponse.json({ todo });
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getUserId(request);

    if (!userId) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;
    await deleteTodo(userId, id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
