import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export const runtime = 'edge'; // استخدام بيئة Edge لسرعة التوليد

// نفس دالة فك التشفير الخاصة بنا
function decodeToken(token: string) {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const decodedString = decodeURIComponent(atob(base64));
    return JSON.parse(decodedString);
  } catch (e) {
    return null;
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');

    if (!token) return new Response('Missing token', { status: 400 });

    const data = decodeToken(token);
    const name = data?.n || 'مجهول';

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#020617', // لون خلفية كحلي داكن جداً (slate-950)
            backgroundImage: 'radial-gradient(circle at center, #064e3b 0%, #020617 100%)', // تدرج زمردي (emerald)
            color: 'white',
          }}
        >
          {/* الإطار الداخلي للبطاقة */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              border: '4px solid #10b981', // إطار بلون الزمرد
              padding: '60px 100px',
              borderRadius: '40px',
              background: 'rgba(0,0,0,0.4)',
              boxShadow: '0 20px 50px rgba(16, 185, 129, 0.2)',
            }}
          >
            <span style={{ fontSize: 40, color: '#34d399', marginBottom: 30 }}>
              صدقة جارية عن روح
            </span>
            <span style={{ fontSize: 90, fontWeight: 'bold', textAlign: 'center', marginBottom: 40, color: '#ffffff' }}>
              {name}
            </span>
            <span style={{ fontSize: 32, color: '#94a3b8' }}>
              نسألكم الدعاء وقراءة الفاتحة
            </span>
          </div>

          {/* شعار التطبيق في الأسفل */}
          <div style={{ position: 'absolute', bottom: 40, display: 'flex', fontSize: 28, fontWeight: 'bold', color: '#10b981' }}>
            QuranPro App
          </div>
        </div>
      ),
      {
        width: 1200,
        height: 630,
      }
    );
  } catch (e: any) {
    return new Response(`Failed to generate image`, { status: 500 });
  }
}