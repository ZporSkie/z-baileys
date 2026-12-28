// @zporskie/z-baileys by ZporSkie
// TikTok downloader tanpa watermark: snaptik.fi + fallback tikwm.com
// Network hanya jalan saat user memanggil fungsi ini. Tidak ada request ke tempat lain.
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

function extractTikTokId(url) {
    const match = String(url).match(/(?:tiktok\.com\/(?:v|@[^/]+\/video)|vt\.tiktok\.com|vm\.tiktok\.com)\/?([A-Za-z0-9]+)/i);
    return match ? match[1] : '';
}

async function resolveRedirect(url) {
    const response = await fetch(url, { redirect: 'follow', headers: { 'user-agent': UA } });
    return response.url;
}

async function snaptik(url) {
    const target = /vt\.tiktok\.com|vm\.tiktok\.com/i.test(url) ? await resolveRedirect(url) : url;
    const response = await fetch('https://snaptik.fi/api/tiktok', {
        method: 'POST',
        headers: {
            'user-agent': UA,
            'content-type': 'application/json',
            accept: 'application/json',
            referer: 'https://snaptik.fi/en',
            origin: 'https://snaptik.fi'
        },
        body: JSON.stringify({ url: target })
    });
    if (response.status === 429) {
        throw new Error('snaptik.fi rate limit, coba lagi sebentar');
    }
    if (!response.ok) {
        throw new Error(`snaptik.fi HTTP ${response.status}`);
    }
    const data = await response.json();
    if (data.error) {
        throw new Error(`snaptik.fi: ${data.error}`);
    }
    const video = data.download_link?.no_watermark_hd || data.download_link?.no_watermark || data.download_link?.watermark;
    if (!video) {
        throw new Error('snaptik.fi: link video tidak ada di respon');
    }
    const username = target.match(/tiktok\.com\/@([^/?]+)/i)?.[1] || data.author?.uniqueId || data.author?.username;
    return {
        video,
        audio: data.download_link?.mp3 || data.audio || '',
        cover: data.cover,
        author: {
            nickname: data.author?.nickname || data.artist,
            username: username ? username.replace(/^@/, '') : undefined,
            avatar: data.author?.avatarThumb || data.author?.avatar
        },
        caption: data.title || data.description,
        server: 'snaptik'
    };
}

async function tikwm(url) {
    const target = /vt\.tiktok\.com|vm\.tiktok\.com/i.test(url) ? await resolveRedirect(url) : url;
    const response = await fetch(`https://tikwm.com/api/?url=${encodeURIComponent(target)}&hd=1`, {
        headers: { 'user-agent': UA, accept: 'application/json' }
    });
    if (!response.ok) {
        throw new Error(`tikwm HTTP ${response.status}`);
    }
    const payload = await response.json();
    if (payload.code !== 0 || !payload.data) {
        throw new Error(`tikwm: ${payload.msg || 'respon tidak valid'}`);
    }
    const d = payload.data;
    const video = d.hdplay || d.play;
    if (!video) {
        throw new Error('tikwm: link video tidak ada');
    }
    return {
        video,
        audio: d.music || '',
        cover: d.cover || d.origin_cover,
        author: {
            nickname: d.author?.nickname,
            username: d.author?.unique_id,
            avatar: d.author?.avatar
        },
        caption: d.title,
        server: 'tikwm'
    };
}

export async function TikDl(url) {
    const clean = String(url).trim();
    if (!/tiktok\.com/i.test(clean)) {
        throw new Error('URL bukan link TikTok. Contoh: https://www.tiktok.com/@user/video/123...');
    }
    if (!extractTikTokId(clean) && !/t\.tiktok\.com/i.test(clean)) {
        throw new Error('Link TikTok tidak dikenali (id video tidak ketemu)');
    }
    const errors = [];
    for (const provider of [snaptik, tikwm]) {
        try {
            return await provider(clean);
        }
        catch (error) {
            errors.push(`${provider.name}: ${error?.message || error}`);
        }
    }
    throw new Error(`Semua server TikTok downloader gagal.\n- ${errors.join('\n- ')}`);
}

export function attachTikDl(sock) {
    sock.TikDl = TikDl;
}
