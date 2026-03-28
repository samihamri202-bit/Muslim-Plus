import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'صدقة جارية';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

function decodeToken(token: string) {
  try {
    let base64 = token.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }
    const decodedString = decodeURIComponent(atob(base64));
    return JSON.parse(decodedString);
  } catch (e) {
    return { n: 'فاعل خير' };
  }
}

export default async function Image({ params }: { params: any }) {
  // فك الـ Params بطريقة آمنة لكل إصدارات Next.js
  const resolvedParams = await Promise.resolve(params);
  const token = resolvedParams.token;

  const data = decodeToken(token);
  const name = data?.n || 'فاعل خير';

  // جلب الخط العربي الإجباري (بدونه ستظهر مربعات)
  const fontUrl = 'https://fonts.gstatic.com/s/amiri/v26/J7aRnpd8CGxCG8SykIcukA.ttf';
  const fontData = await fetch(fontUrl).then((res) => res.arrayBuffer());

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          width: '100%',
          height: '100%',
          backgroundColor: '#020617', // لون خلفية رئيسي كحلي
          fontFamily: 'Amiri',
          color: 'white',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            border: '4px solid #10b981',
            padding: '60px 100px',
            borderRadius: '40px',
            backgroundColor: '#064e3b', // لون خلفية البطاقة أخضر زمردي
          }}
        >
          <div style={{ fontSize: 40, color: '#34d399', marginBottom: 30, display: 'flex' }}>
            صدقة جارية عن روح
          </div>
          <div style={{ fontSize: 90, fontWeight: 'bold', marginBottom: 40, color: '#ffffff', display: 'flex' }}>
            {name}
          </div>
          <div style={{ fontSize: 32, color: '#94a3b8', display: 'flex' }}>
            نسألكم الدعاء وقراءة الفاتحة
          </div>
        </div>

        <div style={{ position: 'absolute', bottom: 40, display: 'flex', fontSize: 28, fontWeight: 'bold', color: '#10b981' }}>
          QuranPro App
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: 'Amiri',
          data: fontData,
          style: 'normal',
          weight: 400,
        },
      ],
    }
  );
}