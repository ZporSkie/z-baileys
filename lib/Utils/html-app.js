// @zporskie/z-baileys by ZporSkie
// Validator & helper payload HTML rich message: budget byte WebView WhatsApp,
// autoHeight, lockHeight, scrollControls.

export const HTML_APP_MESSAGE_CEILING = 1024 * 1024;
export const HTML_APP_BYTE_BUDGET = 960 * 1024;
export const HTML_APP_MIME_TYPE = 'text/html';

// ukuran payload di kabel setelah JSON-escape (non-ASCII jadi \uXXXX)
export const wireBytes = (html) => Buffer.byteLength(
    JSON.stringify(String(html)).replace(/[\u007f-\uffff]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0')),
    'utf-8'
);

const STORAGE_APIS = ['localStorage', 'sessionStorage', 'indexedDB', 'document.cookie', 'caches'];

const stripNoise = (html) => html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/data:[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]*;base64,[A-Za-z0-9+/=]+/gi, 'data:');

const hasVisibilityGuard = (source) => /document\.(hidden|visibilityState)|visibilitychange|IntersectionObserver|cancelAnimationFrame|clearInterval/.test(source);

// validasi halaman HTML sebelum dikirim — kembalikan daftar masalah & peringatan
export const checkHtmlApp = (html, { height, maxBytes = HTML_APP_BYTE_BUDGET } = {}) => {
    if (typeof html !== 'string') {
        throw new TypeError('checkHtmlApp requires an HTML string');
    }
    const bytes = Buffer.byteLength(html, 'utf-8');
    const wire = wireBytes(html);
    const source = stripNoise(html);
    const problems = [];
    const warnings = [];

    if (wire > maxBytes) {
        problems.push(`${Math.round(wire / 1024)}KB on the wire, over the ${Math.round(maxBytes / 1024)}KB budget — the client drops any message past ${Math.round(HTML_APP_MESSAGE_CEILING / 1024)}KB and renders nothing`);
    }
    if (wire > bytes * 1.15) {
        warnings.push(`escaping inflates this page from ${Math.round(bytes / 1024)}KB to ${Math.round(wire / 1024)}KB — every non-ASCII character becomes \\uXXXX`);
    }

    const remote = [...source.matchAll(/\b(?:src|href)\s*=\s*["']?(https?:)?\/\//gi)];
    if (remote.length) {
        problems.push(`${remote.length} remote subresource${remote.length === 1 ? '' : 's'} — the page runs in an opaque origin with no network; embed assets as data: URIs instead`);
    }
    if (/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon|new\s+EventSource/.test(source)) {
        problems.push('an HTTP call (fetch, XHR, sendBeacon, EventSource) — dead in this WebView, no securitypolicyviolation fires');
    }

    const socket = /new\s+WebSocket/.test(source);
    const peer = /RTCPeerConnection/.test(source);
    if (socket && !/wss:\/\//.test(source)) {
        problems.push('a WebSocket on something other than wss:// — the page is not a secure context');
    }
    if ((socket || peer) && !hasVisibilityGuard(source)) {
        warnings.push('a live connection with nothing closing it — gate it on visibilitychange so the bubble stops burning battery off-screen');
    }

    const storage = STORAGE_APIS.filter(api => source.includes(api));
    if (storage.length) {
        problems.push(`${storage.join(', ')} — every storage API throws SecurityError in an opaque origin`);
    }
    if (/crypto\.subtle/.test(source)) {
        problems.push('crypto.subtle needs a secure context and this page is not one');
    }

    const loop = /requestAnimationFrame/.test(source) || /setInterval\s*\(/.test(source);
    if (loop && !hasVisibilityGuard(source)) {
        problems.push('an animation or timer loop with nothing stopping it — gate it on document.hidden or an IntersectionObserver');
    }

    const reportsHeight = /AndroidBridge\s*\.\s*updateSize/.test(source);
    if (height === undefined && !reportsHeight) {
        const pinned = /(?:html|body)[^{}]*\{[^{}]*height\s*:\s*\d/i.test(source);
        if (!pinned) {
            warnings.push('no height settled — pass height or autoHeight, or call AndroidBridge.updateSize, or the card shudders');
        }
    }
    if (/aspect-ratio\s*:/i.test(source)) {
        warnings.push('aspect-ratio makes the height depend on the width, which the host cannot settle');
    }
    if (/<canvas[^>]*style\s*=\s*["'][^"']*height\s*:\s*auto/i.test(source)) {
        warnings.push('a canvas at height:auto resizes with the bubble; give it pixel dimensions');
    }

    const dataUris = [...html.matchAll(/data:[a-z0-9!#$&^_.+-]+\/[a-z0-9!#$&^_.+-]*;base64,([A-Za-z0-9+/=]+)/gi)];
    const embedded = dataUris.reduce((total, match) => total + match[1].length, 0);
    if (dataUris.length && embedded > bytes * 0.6) {
        warnings.push(`${Math.round(embedded / 1024)}KB of the page is embedded media — shrink it before the budget forces it`);
    }

    return { ok: problems.length === 0, bytes, wireBytes: wire, embeddedBytes: embedded, problems, warnings };
};

// kunci tinggi halaman supaya host tidak kejar-kejaran dengan layout
export const lockHeight = (height) => {
    const px = Number(height);
    if (!Number.isFinite(px) || px <= 0) {
        throw new TypeError('height must be a positive number of pixels');
    }
    return '<style>html,body{margin:0;padding:0;height:' + px + 'px;max-height:' + px + 'px;overflow:hidden}'
        + '#__wrap{height:' + px + 'px;overflow-y:auto;-webkit-overflow-scrolling:touch;touch-action:pan-y}</style>'
        + '<script>document.addEventListener("DOMContentLoaded",function(){'
        + 'var w=document.createElement("div");w.id="__wrap";'
        + 'while(document.body.firstChild)w.appendChild(document.body.firstChild);'
        + 'document.body.appendChild(w)});<' + '/script>';
};

// laporkan tinggi konten ke host lewat AndroidBridge.updateSize
export const autoHeight = ({ min = 60, max = 900, settleMs = 120, maxReports = 24 } = {}) => {
    const low = Number(min);
    const high = Number(max);
    const wait = Number(settleMs);
    const cap = Number(maxReports);
    if (!Number.isFinite(low) || low <= 0) {
        throw new TypeError('autoHeight min must be a positive number of pixels');
    }
    if (!Number.isFinite(high) || high <= low) {
        throw new TypeError('autoHeight max must be greater than min');
    }
    if (!Number.isFinite(wait) || wait < 0) {
        throw new TypeError('autoHeight settleMs must not be negative');
    }
    if (!Number.isFinite(cap) || cap < 1) {
        throw new TypeError('autoHeight maxReports must be at least 1');
    }
    return '<style>html,body{margin:0;padding:0}</style>'
        + '<script>(function(){'
        + 'var LOW=' + low + ',HIGH=' + high + ',WAIT=' + wait + ',CAP=' + cap + ';'
        + 'var sent=[],timer=null,stopped=false;'
        + 'function measure(){var d=document.documentElement,b=document.body;'
        + 'var h=Math.max(d?d.scrollHeight:0,b?b.scrollHeight:0,b?b.offsetHeight:0);'
        + 'return Math.min(HIGH,Math.max(LOW,Math.ceil(h)))}'
        + 'function report(){if(stopped)return;var h=measure();'
        + 'if(sent.length&&sent[sent.length-1]===h)return;'
        + 'if(sent.length>=2&&sent[sent.length-2]===h){stopped=true;return}'
        + 'sent.push(h);if(sent.length>=CAP)stopped=true;'
        + 'try{window.AndroidBridge.updateSize(h)}catch(e){stopped=true}}'
        + 'function schedule(){if(stopped)return;'
        + 'if(timer!==null)clearTimeout(timer);timer=setTimeout(function(){timer=null;report()},WAIT)}'
        + 'function start(){report();'
        + 'if(typeof ResizeObserver==="function"&&document.body){'
        + 'try{new ResizeObserver(schedule).observe(document.body)}catch(e){}}'
        + 'addEventListener("load",schedule)}'
        + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();'
        + '})();<' + '/script>';
};

// tombol gulir melayang untuk halaman panjang
export const scrollControls = ({ step = 120, holdMs = 80, size = 44, side = 'right', inset = 10, target } = {}) => {
    const px = Math.round(Number(step));
    const hold = Math.round(Number(holdMs));
    const box = Math.round(Number(size));
    const edge = Math.round(Number(inset));
    const sel = JSON.stringify(target || 'body');
    if (!Number.isFinite(px) || px < 8) {
        throw new TypeError('scrollControls step must be at least 8 pixels');
    }
    if (!Number.isFinite(hold) || hold < 16) {
        throw new TypeError('scrollControls holdMs must be at least 16');
    }
    if (!Number.isFinite(box) || box < 24) {
        throw new TypeError('scrollControls size must be at least 24 pixels');
    }
    if (side !== 'right' && side !== 'left') {
        throw new TypeError('scrollControls side must be "right" or "left"');
    }
    if (!Number.isFinite(edge) || edge < 0) {
        throw new TypeError('scrollControls inset must not be negative');
    }
    return '<style>'
        + '#__sc{position:fixed;' + side + ':' + edge + 'px;bottom:' + edge + 'px;z-index:2147483647;'
        + 'display:none;flex-direction:column;gap:' + Math.round(box / 6) + 'px}'
        + '#__sc button{width:' + box + 'px;height:' + box + 'px;padding:0;border:0;'
        + 'border-radius:' + Math.round(box / 4) + 'px;background:rgba(0,0,0,.6);color:#fff;'
        + 'font:' + Math.round(box / 2) + 'px/1 system-ui;touch-action:none;cursor:pointer;'
        + '-webkit-tap-highlight-color:transparent}'
        + '#__sc button:disabled{opacity:.3}'
        + '</style>'
        + '<script>(function(){'
        + 'var STEP=' + px + ',HOLD=' + hold + ',SEL=' + sel + ';'
        + 'var box,up,down,timer=null;'
        + 'function pane(){return document.querySelector(SEL)||document.scrollingElement||document.body}'
        + 'function room(){var p=pane();return p?p.scrollHeight-p.clientHeight:0}'
        + 'function sync(){if(!box)return;var p=pane(),r=room();'
        + 'box.style.display=r>4?"flex":"none";if(r<=4)return;'
        + 'up.disabled=p.scrollTop<=0;down.disabled=p.scrollTop>=r-1}'
        + 'function move(by){var p=pane();if(!p)return;p.scrollTop+=by;sync()}'
        + 'function stop(){if(timer!==null){clearInterval(timer);timer=null}}'
        + 'function press(e,by){e.preventDefault();e.stopPropagation();stop();move(by);'
        + 'timer=setInterval(function(){move(by)},HOLD)}'
        + 'function make(label,by){var b=document.createElement("button");b.type="button";'
        + 'b.textContent=label;b.setAttribute("aria-label",by<0?"scroll up":"scroll down");'
        + 'b.addEventListener("touchstart",function(e){press(e,by)},{passive:false});'
        + 'b.addEventListener("touchend",function(e){e.preventDefault();stop()},{passive:false});'
        + 'b.addEventListener("touchcancel",stop);'
        + 'b.addEventListener("mousedown",function(e){press(e,by)});'
        + 'b.addEventListener("mouseup",stop);b.addEventListener("mouseleave",stop);'
        + 'b.addEventListener("click",function(e){e.preventDefault();e.stopPropagation()});'
        + 'return b}'
        + 'function start(){if(box)return;'
        + 'box=document.createElement("div");box.id="__sc";'
        + 'up=make("\\u25b2",-STEP);down=make("\\u25bc",STEP);'
        + 'box.appendChild(up);box.appendChild(down);document.body.appendChild(box);'
        + 'var p=pane();if(p&&p.addEventListener)p.addEventListener("scroll",sync,{passive:true});'
        + 'if(typeof ResizeObserver==="function"){try{new ResizeObserver(sync).observe(document.body)}catch(e){}}'
        + 'addEventListener("load",sync);sync()}'
        + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start);else start();'
        + 'window.__scrollControls={by:move,sync:sync};'
        + '})();<' + '/script>';
};
