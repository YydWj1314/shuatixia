import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { addUser, getUidByEmail } from '@/libs/database/db_user';

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const { email, username, password, confirm } = body || {};

  // 基础校验
  if (
    typeof email !== 'string' ||
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    typeof confirm !== 'string' ||
    !email.trim() ||
    !username.trim() ||
    !password ||
    !confirm
  ) {
    return NextResponse.json(
      { ok: false, error: 'Missing necessary fields' },
      { status: 400 },
    );
  }
  if (password !== confirm) {
    return NextResponse.json(
      { ok: false, error: 'Passwords do not match' },
      { status: 400 },
    );
  }

  // email 格式校验（前端已有校验，这里兜底）
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  if (!emailOk) {
    return NextResponse.json(
      { ok: false, error: 'Invalid email format' },
      { status: 400 },
    );
  }

  try {
    const normalizedEmail = email.trim().toLowerCase();
    const userId = await getUidByEmail(normalizedEmail);
    if (userId) {
      return NextResponse.json(
        { ok: false, error: 'Email has been registered' },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const affected = await addUser(normalizedEmail, username, hashedPassword);
    return NextResponse.json({ ok: true, affected });
  } catch (error) {
    if (error instanceof Error && error.message === 'E_DUPLICATE_EMAIL') {
      return NextResponse.json(
        { ok: false, error: 'Email has been registered' },
        { status: 409 },
      );
    }

    console.error('[sign-up] Registration failed:', error);
    return NextResponse.json(
      { ok: false, error: 'Registration failed' },
      { status: 500 },
    );
  }
}
