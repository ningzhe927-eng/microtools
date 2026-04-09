/* 微工具 - JavaScript 主文件 */

// 导航切换
document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        this.classList.add('active');
        const toolName = this.dataset.tool;
        document.querySelectorAll('.tool-panel').forEach(panel => {
            panel.style.display = 'none';
        });
        document.getElementById('tool-' + toolName).style.display = 'block';
    });
});

// ==================== 进制转换 ====================
function baseConvert(targetBase) {
    const input = document.getElementById('base-input').value.trim();
    if (!input) { showResult('base-result', '请输入数字', false); return; }
    try {
        let num;
        if (input.startsWith('0x') || input.startsWith('0X')) num = parseInt(input, 16);
        else if (input.startsWith('0') && input.length > 1) num = parseInt(input, 8);
        else num = parseInt(input, 10);
        if (isNaN(num)) { showResult('base-result', '无效的数字', false); return; }
        const result = num.toString(parseInt(targetBase)).toUpperCase();
        const baseNames = { '2': '二进制', '8': '八进制', '10': '十进制', '16': '十六进制' };
        showResult('base-result', `${baseNames[targetBase]}: ${result}<button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${result}', 'base-result')">复制结果</button>`, true);
    } catch (e) { showResult('base-result', '转换失败: ' + e.message, false); }
}

// ==================== 时间戳转换 ====================
function timestampToDate() {
    const ts = document.getElementById('ts-input').value.trim();
    if (!ts) { showResult('ts-result', '请输入时间戳', false); return; }
    let timestamp = parseInt(ts);
    if (ts.length === 10) timestamp *= 1000;
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) { showResult('ts-result', '无效的时间戳', false); return; }
    const formatted = formatDate(date);
    showResult('ts-result', formatted + `<button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${formatted}', 'ts-result')">复制结果</button>`, true);
}
function dateToTimestamp() {
    const dateStr = document.getElementById('date-input').value;
    if (!dateStr) { showResult('date-result', '请选择日期时间', false); return; }
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) { showResult('date-result', '无效的日期', false); return; }
    const timestamp = Math.floor(date.getTime() / 1000);
    const ms = date.getTime();
    showResult('date-result', `秒: ${timestamp}<br>毫秒: ${ms}<button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${timestamp}', 'date-result')">复制结果</button>`, true);
}
function getCurrentTimestamp() {
    const now = Date.now();
    document.getElementById('ts-input').value = Math.floor(now / 1000);
    document.getElementById('date-input').value = formatDateTimeLocal(new Date());
    timestampToDate();
}

// ==================== 汇率转换 ====================
let currencies = {};
let exchangeRates = {};

async function loadCurrencies() {
    try {
        // 加载货币列表和汇率
        const response = await fetch('https://api.frankfurter.app/latest?from=CNY');
        const data = await response.json();
        
        // 货币列表 (手动定义常用货币)
        currencies = {
            'CNY': '人民币 (CNY)',
            'USD': '美元 (USD)',
            'EUR': '欧元 (EUR)',
            'GBP': '英镑 (GBP)',
            'JPY': '日元 (JPY)',
            'KRW': '韩元 (KRW)',
            'HKD': '港币 (HKD)',
            'TWD': '新台币 (TWD)',
            'SGD': '新加坡元 (SGD)',
            'AUD': '澳元 (AUD)',
            'CAD': '加元 (CAD)',
            'CHF': '瑞士法郎 (CHF)',
            'THB': '泰铢 (THB)',
            'MYR': '马来西亚林吉特 (MYR)',
            'PHP': '菲律宾比索 (PHP)',
            'INR': '印度卢比 (INR)',
            'RUB': '俄罗斯卢布 (RUB)',
            'BRL': '巴西雷亚尔 (BRL)',
            'MXN': '墨西哥比索 (MXN)'
        };
        
        // 存储汇率 (以 CNY 为基准)
        exchangeRates = { 'CNY': 1, ...data.rates };
        
        const fromSelect = document.getElementById('ex-from');
        const toSelect = document.getElementById('ex-to');
        
        for (const [code, name] of Object.entries(currencies)) {
            fromSelect.add(new Option(name, code));
            toSelect.add(new Option(name, code));
        }
        
        fromSelect.value = 'CNY';
        toSelect.value = 'USD';
    } catch (e) {
        console.error('加载货币列表失败:', e);
        // 使用备用本地数据
        currencies = {
            'CNY': '人民币 (CNY)', 'USD': '美元 (USD)', 'EUR': '欧元 (EUR)',
            'GBP': '英镑 (GBP)', 'JPY': '日元 (JPY)', 'KRW': '韩元 (KRW)',
            'HKD': '港币 (HKD)', 'TWD': '新台币 (TWD)', 'SGD': '新加坡元 (SGD)',
            'AUD': '澳元 (AUD)', 'CAD': '加元 (CAD)', 'CHF': '瑞士法郎 (CHF)'
        };
        exchangeRates = { 'CNY': 1, 'USD': 0.1379, 'EUR': 0.1274, 'GBP': 0.1093, 'JPY': 20.83, 'KRW': 185.19, 'HKD': 1.078, 'TWD': 4.35, 'SGD': 0.186, 'AUD': 0.212, 'CAD': 0.187, 'CHF': 0.123 };
        
        const fromSelect = document.getElementById('ex-from');
        const toSelect = document.getElementById('ex-to');
        for (const [code, name] of Object.entries(currencies)) {
            fromSelect.add(new Option(name, code));
            toSelect.add(new Option(name, code));
        }
        fromSelect.value = 'CNY';
        toSelect.value = 'USD';
    }
}

function exchangeConvert() {
    const from = document.getElementById('ex-from').value;
    const to = document.getElementById('ex-to').value;
    const amount = parseFloat(document.getElementById('ex-amount').value);
    
    if (isNaN(amount) || amount <= 0) {
        showResult('ex-result', '请输入有效金额', false);
        return;
    }
    
    // 前端计算汇率
    const fromRate = exchangeRates[from];
    const toRate = exchangeRates[to];
    
    if (!fromRate || !toRate) {
        showResult('ex-result', '汇率数据不可用', false);
        return;
    }
    
    // 转换为 CNY 再转目标货币
    const cnyAmount = amount / fromRate;
    const result = cnyAmount * toRate;
    const rate = toRate / fromRate;
    const resultText = `${result.toFixed(2)} ${to}`;
    
    showResult('ex-result', 
        `${amount} ${from} = ${resultText}<br>` +
        `汇率: 1 ${from} = ${rate.toFixed(4)} ${to}` +
        `<button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${resultText}', 'ex-result')">复制结果</button>`, 
        true);
}

// ==================== Base64 ====================
function base64Encode() {
    const input = document.getElementById('b64-input').value;
    if (!input) { showResult('b64-result', '请输入文本', false); return; }
    try {
        const encoded = btoa(unescape(encodeURIComponent(input)));
        showResult('b64-result', `<div style="word-break:break-all">${escapeHtml(encoded)}</div><button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${escapeHtml(encoded)}', 'b64-result')">复制结果</button>`, true);
    } catch (e) { showResult('b64-result', '编码失败: ' + e.message, false); }
}
function base64Decode() {
    const input = document.getElementById('b64-input').value;
    if (!input) { showResult('b64-result', '请输入 Base64 字符串', false); return; }
    try {
        const decoded = decodeURIComponent(escape(atob(input)));
        showResult('b64-result', `<div style="word-break:break-all">${escapeHtml(decoded)}</div><button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${escapeHtml(decoded)}', 'b64-result')">复制结果</button>`, true);
    } catch (e) { showResult('b64-result', '解码失败: 无效的 Base64 字符串', false); }
}

// ==================== URL 编码 ====================
function urlEncode() {
    const input = document.getElementById('url-input').value;
    if (!input) { showResult('url-result', '请输入文本', false); return; }
    const encoded = encodeURIComponent(input);
    showResult('url-result', `<div style="word-break:break-all">${escapeHtml(encoded)}</div><button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${escapeHtml(encoded)}', 'url-result')">复制结果</button>`, true);
}
function urlDecode() {
    const input = document.getElementById('url-input').value;
    if (!input) { showResult('url-result', '请输入 URL 编码字符串', false); return; }
    try {
        const decoded = decodeURIComponent(input);
        showResult('url-result', `<div style="word-break:break-all">${escapeHtml(decoded)}</div><button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${escapeHtml(decoded)}', 'url-result')">复制结果</button>`, true);
    } catch (e) { showResult('url-result', '解码失败: ' + e.message, false); }
}

// ==================== UUID ====================
async function generateUuid() {
    const count = parseInt(document.getElementById('uuid-count').value) || 1;
    try {
        const response = await fetch(`/api/uuid?count=${count}`);
        const data = await response.json();
        if (data.success) {
            const uuidsText = data.uuids.join('\n');
            showResult('uuid-result', data.uuids.map((uuid, i) => `<div class="stat-item">${i + 1}. ${uuid}</div>`).join('') + `<button class="btn btn-secondary" style="margin-top:10px" onclick="copyToClipboard('${escapeHtml(uuidsText)}', 'uuid-result')">复制全部</button>`, true);
        }
    } catch (e) { showResult('uuid-result', '生成失败: ' + e.message, false); }
}

// ==================== 字数统计 ====================
function countText() {
    const text = document.getElementById('count-input').value;
    document.getElementById('stat-chars').textContent = text.length;
    document.getElementById('stat-chars-nospace').textContent = text.replace(/\s/g, '').length;
    document.getElementById('stat-chinese').textContent = (text.match(/[\u4e00-\u9fa5]/g) || []).length;
    document.getElementById('stat-lines').textContent = text ? text.split('\n').length : 0;
    document.getElementById('stat-paras').textContent = text ? text.split(/\n\s*\n/).filter(p => p.trim()).length : (text.trim() ? 1 : 0);
    document.getElementById('stat-words').textContent = text.trim() ? text.trim().split(/\s+/).length : 0;
}

// ==================== 文本差异 ====================
function compareDiff() {
    const left = document.getElementById('diff-left').value;
    const right = document.getElementById('diff-right').value;
    if (!left && !right) { showResult('diff-result', '请输入文本进行比较', false); return; }
    const lines1 = left.split('\n'), lines2 = right.split('\n');
    let html = '';
    for (let i = 0; i < Math.max(lines1.length, lines2.length); i++) {
        if (lines1[i] !== lines2[i]) {
            if (lines1[i]) html += `<div class="diff-removed">- ${escapeHtml(lines1[i])}</div>`;
            if (lines2[i]) html += `<div class="diff-added">+ ${escapeHtml(lines2[i])}</div>`;
        } else html += `<div>  ${escapeHtml(lines1[i])}</div>`;
    }
    showResult('diff-result', html || '两段文本相同', true);
}

// ==================== 图片转 Base64 ====================
function imageToBase64() {
    const file = document.getElementById('img-input').files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        showResult('img-result', `<div class="img-preview"><img src="${e.target.result}" alt="预览"></div><div class="stat-item">文件大小: ${formatFileSize(file.size)}</div><div class="stat-item">Base64 长度: ${e.target.result.length} 字符</div><textarea style="margin-top:15px;width:100%;height:100px;font-size:12px;">${e.target.result}</textarea>`, true);
    };
    reader.readAsDataURL(file);
}

// ==================== 颜色转换 ====================
function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
    return { r, g, b };
}
function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    if (max === min) h = s = 0;
    else { const d = max - min; s = l > 0.5 ? d / (2 - max - min) : d / (max + min); h = { r: ((g - b) / d + (g < b ? 6 : 0)) / 6, g: ((b - r) / d + 2) / 6, b: ((r - g) / d + 4) / 6 }[Object.keys({ r, g, b }).find(k => [r, g, b][{ r: 0, g: 1, b: 2 }[k]] === max)]; }
    return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}
function colorConvert() { updateColorDisplay(document.getElementById('color-picker').value); }
function colorConvertFromText() {
    let c = document.getElementById('color-input').value.trim();
    if (!c.startsWith('#')) c = '#' + c;
    if (/^#[0-9A-Fa-f]{6}$/.test(c)) { document.getElementById('color-picker').value = c; updateColorDisplay(c); }
}
function updateColorDisplay(color) {
    const rgb = hexToRgb(color), hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    document.getElementById('color-preview').style.backgroundColor = color;
    document.getElementById('color-hex').textContent = color.toUpperCase();
    document.getElementById('color-rgb').textContent = `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`;
    document.getElementById('color-hsl').textContent = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
}

// ==================== 图片压缩 ====================
async function compressImage() {
    const files = document.getElementById('compress-input').files;
    if (!files || files.length === 0) { showResult('compress-result', '请选择图片', false); return; }
    const quality = parseInt(document.getElementById('compress-quality').value) / 100;
    const format = document.getElementById('compress-format').value;
    const maxWidth = parseInt(document.getElementById('compress-width').value) || 0;
    const maxHeight = parseInt(document.getElementById('compress-height').value) || 0;
    const keepAspect = document.getElementById('compress-aspect').checked;
    showResult('compress-result', '正在处理...', true);
    const zip = new JSZip();
    const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';
    let processedCount = 0, totalOriginalSize = 0, totalCompressedSize = 0;
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const result = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    let w = img.width, h = img.height;
                    if (maxWidth > 0 && w > maxWidth) { if (keepAspect) h = Math.round(h * maxWidth / w); w = maxWidth; }
                    if (maxHeight > 0 && h > maxHeight) { if (keepAspect) w = Math.round(w * maxHeight / h); h = maxHeight; }
                    const canvas = document.createElement('canvas');
                    canvas.width = w; canvas.height = h;
                    const ctx = canvas.getContext('2d');
                    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0, w, h);
                    canvas.toBlob(function(blob) {
                        totalOriginalSize += file.size; totalCompressedSize += blob.size;
                        zip.file(`${file.name.replace(/\.[^/.]+$/, '')}_compressed.${ext}`, blob);
                        resolve();
                    }, format, quality);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
        processedCount++;
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const zipUrl = URL.createObjectURL(zipBlob);
    showResult('compress-result', `<div class="stat-item">处理完成: ${processedCount} 个文件</div><div class="stat-item">原始总大小: ${formatFileSize(totalOriginalSize)}</div><div class="stat-item">压缩后总大小: ${formatFileSize(totalCompressedSize)}</div><div class="stat-item">总压缩率: ${Math.round((1 - totalCompressedSize / totalOriginalSize) * 100)}%</div><button class="btn btn-secondary" style="margin-top:15px" onclick="downloadBlob('${zipUrl}', 'compressed_images.zip')">下载压缩包</button>`, true);
}

// ==================== 图片格式转换 ====================
async function convertImage() {
    const files = document.getElementById('convert-input').files;
    if (!files || files.length === 0) { showResult('convert-result', '请选择图片', false); return; }
    const targetFormat = document.getElementById('convert-format').value;
    showResult('convert-result', '正在处理...', true);
    const zip = new JSZip();
    const ext = targetFormat === 'image/png' ? 'png' : targetFormat === 'image/webp' ? 'webp' : 'jpg';
    let processedCount = 0;
    for (let i = 0; i < files.length; i++) {
        const file = files[i];
        await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = function(e) {
                const img = new Image();
                img.onload = function() {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.width; canvas.height = img.height;
                    const ctx = canvas.getContext('2d');
                    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
                    ctx.drawImage(img, 0, 0);
                    canvas.toBlob(function(blob) {
                        zip.file(`${file.name.replace(/\.[^/.]+$/, '')}.${ext}`, blob);
                        resolve();
                    }, targetFormat, 0.92);
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
        processedCount++;
    }
    const zipBlob = await zip.generateAsync({ type: 'blob' });
    const zipUrl = URL.createObjectURL(zipBlob);
    showResult('convert-result', `<div class="stat-item">处理完成: ${processedCount} 个文件</div><div class="stat-item">目标格式: ${targetFormat.split('/')[1].toUpperCase()}</div><button class="btn btn-secondary" style="margin-top:15px" onclick="downloadBlob('${zipUrl}', 'converted_images.zip')">下载转换包</button>`, true);
}

// ==================== 二维码生成 ====================
function generateQrcode() {
    const text = document.getElementById('qr-input').value;
    if (!text) { showResult('qr-result', '请输入内容', false); return; }
    const canvas = document.getElementById('qr-canvas');
    const size = parseInt(document.getElementById('qr-size').value) || 200;
    const fgColor = document.getElementById('qr-fg-color').value || '#000000';
    const bgColor = document.getElementById('qr-bg-color').value || '#ffffff';
    const margin = parseInt(document.getElementById('qr-margin').value) || 2;
    const errorLevel = document.getElementById('qr-error-level').value || 'Q';
    if (typeof QRCode !== 'undefined') {
        QRCode.toCanvas(canvas, text, { width: size, margin: margin, color: { dark: fgColor, light: bgColor }, errorCorrectionLevel: errorLevel }, function(error) {
            if (error) { showResult('qr-result', '生成失败: ' + error, false); return; }
            document.getElementById('qr-result').innerHTML = '二维码生成成功！';
            document.getElementById('qr-result').style.borderColor = '#27ae60';
            document.getElementById('qr-preview').style.display = 'block';
        });
    } else { showResult('qr-result', '二维码库未加载，请刷新页面重试', false); }
}
function downloadQrcode() {
    const canvas = document.getElementById('qr-canvas');
    const link = document.createElement('a');
    link.download = 'qrcode.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}

// ==================== 二维码解析 ====================
function decodeQrcode() {
    const file = document.getElementById('qrfile-input').files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        const img = new Image();
        img.onload = function() {
            if (typeof jsQR !== 'undefined') {
                const canvas = document.createElement('canvas');
                canvas.width = img.width; canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0);
                const code = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
                if (code) showResult('qrdecode-result', `解析结果: <br><strong>${escapeHtml(code.data)}</strong>`, true);
                else showResult('qrdecode-result', '解析失败: 未能识别二维码，请确保图片清晰', false);
            } else { showResult('qrdecode-result', '二维码解析库未加载，请刷新页面重试', false); }
        };
        img.src = e.target.result;
    };
    reader.readAsDataURL(file);
}

// ==================== 工具函数 ====================
function showResult(id, html, success) {
    document.getElementById(id).innerHTML = html;
    document.getElementById(id).style.borderColor = success ? '#27ae60' : '#e74c3c';
}
function formatDate(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`; }
function formatDateTimeLocal(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}T${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`; }
function formatFileSize(b) { if (b < 1024) return b + ' B'; if (b < 1024*1024) return (b/1024).toFixed(2) + ' KB'; return (b/(1024*1024)).toFixed(2) + ' MB'; }
function escapeHtml(t) { const d = document.createElement('div'); d.textContent = t; return d.innerHTML; }
function downloadBlob(url, filename) { const a = document.createElement('a'); a.href = url; a.download = filename; a.click(); }

function copyToClipboard(text, elementId) {
    navigator.clipboard.writeText(text).then(() => {
        showResult(elementId, document.getElementById(elementId).innerHTML + '<div style="color:#27ae60;margin-top:10px">✅ 已复制到剪贴板</div>', true);
    }).catch(err => {
        showResult(elementId, document.getElementById(elementId).innerHTML + '<div style="color:#e74c3c;margin-top:10px">复制失败，请手动复制</div>', false);
    });
}

// ==================== 音乐格式转换 ====================
let ffmpegInstance = null;

async function initFFmpeg() {
    if (ffmpegInstance) return ffmpegInstance;
    try {
        if (typeof FFmpeg === 'undefined') { throw new Error('FFmpeg library not loaded'); }
        const { createFFmpeg, fetchFile } = FFmpeg;
        ffmpegInstance = createFFmpeg({ log: true });
        window.ffmpegFetchFile = fetchFile;
        await ffmpegInstance.load();
        return ffmpegInstance;
    } catch (e) {
        console.error('FFmpeg init failed:', e);
        throw e;
    }
}

async function convertAudio() {
    const files = document.getElementById('audio-convert-input').files;
    if (!files || files.length === 0) { showResult('audio-convert-result', '请选择音乐文件', false); return; }
    const targetFormat = document.getElementById('audio-convert-format').value;
    const bitrate = document.getElementById('audio-convert-bitrate').value;
    showResult('audio-convert-result', '正在加载 FFmpeg...', true);
    try {
        const ffmpeg = await initFFmpeg();
        const fetchFile = window.ffmpegFetchFile;
        const zip = new JSZip();
        showResult('audio-convert-result', '正在处理...', true);
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const inputName = `input_${i}.${file.name.split('.').pop()}`;
            const outputName = `${file.name.replace(/\.[^/.]+$/, '')}.${targetFormat}`;
            ffmpeg.FS('writeFile', inputName, await fetchFile(file));
            await ffmpeg.run('-i', inputName, '-b:a', `${bitrate}k`, '-y', outputName);
            const data = ffmpeg.FS('readFile', outputName);
            zip.file(outputName, data);
            ffmpeg.FS('unlink', inputName);
            ffmpeg.FS('unlink', outputName);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const zipUrl = URL.createObjectURL(zipBlob);
        showResult('audio-convert-result', `<div class="stat-item">处理完成: ${files.length} 个文件</div><div class="stat-item">目标格式: ${targetFormat.toUpperCase()}</div><div class="stat-item">码率: ${bitrate} kbps</div><button class="btn btn-secondary" style="margin-top:15px" onclick="downloadBlob('${zipUrl}', 'converted_audio.zip')">下载转换包</button>`, true);
    } catch (e) { showResult('audio-convert-result', '转换失败: ' + e.message, false); }
}

// ==================== 音乐压缩 ====================
async function compressAudio() {
    const files = document.getElementById('audio-compress-input').files;
    if (!files || files.length === 0) { showResult('audio-compress-result', '请选择音乐文件', false); return; }
    const bitrate = document.getElementById('audio-compress-quality').value;
    const targetFormat = document.getElementById('audio-compress-format').value;
    showResult('audio-compress-result', '正在加载 FFmpeg...', true);
    try {
        const ffmpeg = await initFFmpeg();
        const fetchFile = window.ffmpegFetchFile;
        const zip = new JSZip();
        let totalOriginal = 0, totalCompressed = 0;
        showResult('audio-compress-result', '正在处理...', true);
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            totalOriginal += file.size;
            const inputName = `input_${i}.${file.name.split('.').pop()}`;
            const outputName = `${file.name.replace(/\.[^/.]+$/, '')}_compressed.${targetFormat}`;
            ffmpeg.FS('writeFile', inputName, await fetchFile(file));
            await ffmpeg.run('-i', inputName, '-b:a', `${bitrate}k`, '-y', outputName);
            const data = ffmpeg.FS('readFile', outputName);
            totalCompressed += data.byteLength;
            zip.file(outputName, data);
            ffmpeg.FS('unlink', inputName);
            ffmpeg.FS('unlink', outputName);
        }
        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const zipUrl = URL.createObjectURL(zipBlob);
        showResult('audio-compress-result', `<div class="stat-item">处理完成: ${files.length} 个文件</div><div class="stat-item">原始大小: ${formatFileSize(totalOriginal)}</div><div class="stat-item">压缩后: ${formatFileSize(totalCompressed)}</div><div class="stat-item">压缩率: ${Math.round((1 - totalCompressed / totalOriginal) * 100)}%</div><button class="btn btn-secondary" style="margin-top:15px" onclick="downloadBlob('${zipUrl}', 'compressed_audio.zip')">下载压缩包</button>`, true);
    } catch (e) { showResult('audio-compress-result', '压缩失败: ' + e.message, false); }
}

document.addEventListener('DOMContentLoaded', function() { loadCurrencies(); getCurrentTimestamp(); colorConvert(); });