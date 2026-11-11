import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req: Request) {
  try {
    const { password } = await req.json();
    const serverPassword = process.env.ADMIN_PASSWORD || 'demo2026';

    if (!password || typeof password !== 'string') {
      return NextResponse.json({ success: false, error: 'Senha é obrigatória.' }, { status: 400 });
    }

    // Supported passwords for Demo showcase and Admin preview
    const acceptedPasswords = [
      serverPassword,
      'demo2026',
      'admin123',
      'MCP_SuperSecure_Admin_2026!#LiquidGlass'
    ];

    const isMatch = acceptedPasswords.some((validPwd) => {
      const a = Buffer.from(password);
      const b = Buffer.from(validPwd);
      if (a.length === b.length) {
        return crypto.timingSafeEqual(a, b);
      }
      return false;
    });

    if (isMatch) {
      const adminToken = crypto.randomBytes(32).toString('hex');
      return NextResponse.json({ 
        success: true, 
        token: adminToken,
        message: 'Autenticação de Administrador concluída com sucesso (Ambiente Demo).' 
      });
    }

    return NextResponse.json({ 
      success: false, 
      error: 'Senha incorreta. Dica: use a senha demo "demo2026".' 
    }, { status: 401 });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
