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
    return null;
  }
}

export default async function Image({ params }: { params: Promise<{ token: string }> | { token: string } }) {
  // توافق تام مع Next.js 14 و 15
  const resolvedParams = await params;
  const token = resolvedParams.token;

  const data = decodeToken(token);
  const name = data?.n || 'فاعلة/فاعل خير';

  // جلب الخط بأمان تام
  let fontData = null;
  try {
    const fontResponse = await fetch('https://fonts.gstatic.com/s/amiri/v26/J7aRnpd8CGxCG8SykIcukA.ttf');
    fontData = await fontResponse.arrayBuffer();
  } catch (err) {
    console.error("Failed to fetch font:", err);
  }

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
          backgroundColor: '#020617', // لون كحلي ثابت
          backgroundImage: 'linear-gradient(to bottom right, #064e3b, #020617)', // التدرج الخطي (الوحيد المدعوم)
          color: 'white',
          fontFamily: fontData ? 'Amiri' : 'sans-serif',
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
            backgroundColor: 'rgba(0,0,0,0.4)', // Satori يفضل backgroundColor عن background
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

        <div style={{ position: 'absolute', bottom: 40, display: 'flex', fontSize: 28, fontWeight: 'bold', color: '#10b981' }}>
          QuranPro App
        </div>
      </div>
    ),
    {
      ...size,
      fonts: fontData ? [
        {
          name: 'Amiri',
          data: fontData,
          style: 'normal',
        },
      ] : undefined,
    }
  );
}