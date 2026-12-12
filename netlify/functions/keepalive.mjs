// Supabase 무료 프로젝트가 7일 동안 쓰이지 않아 멈추지 않도록, 3일마다 공지 하나를 읽어 둡니다.
const SB_URL = 'https://gtlkpotgkftpnfkikzvd.supabase.co';
const SB_KEY = 'sb_publishable_IBPXoCSBUzxvKTq8Ywwj1Q_O0riGp5l';

export default async () => {
  const r = await fetch(`${SB_URL}/rest/v1/site_notices?select=id&limit=1`, { headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}` } });
  console.log('keepalive', r.status);
};

export const config = { schedule: '0 3 */3 * *' };
