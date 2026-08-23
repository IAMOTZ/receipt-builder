  const $ = id => document.getElementById(id);

  const CURRENCIES = {
    USD: {
      symbol: '$',
      locale: 'en-US',
      label: 'US Dollars ($)',
      major: { one: 'dollar', other: 'dollars' },
      minor: { one: 'cent', other: 'cents' }
    },
    GBP: {
      symbol: '\u00A3',
      locale: 'en-GB',
      label: 'British Pounds (\u00A3)',
      major: { one: 'pound', other: 'pounds' },
      minor: { one: 'penny', other: 'pence' }
    },
    NGN: {
      symbol: '\u20A6',
      locale: 'en-NG',
      label: 'Nigerian Naira (\u20A6)',
      major: { one: 'naira', other: 'naira' },
      minor: { one: 'kobo', other: 'kobo' }
    }
  };

  function getCurrency(){
    return CURRENCIES[$('currency').value] || CURRENCIES.USD;
  }

  // Set today's date
  (function(){
    const d = new Date();
    const iso = d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0');
    $('rdate').value = iso;
  })();

  // Parse a money string into a number
  function parseMoney(str){
    if(str === null || str === undefined) return 0;
    const n = parseFloat(String(str).replace(/[^0-9.]/g,''));
    return isNaN(n) ? 0 : n;
  }

  // Format number with the active currency symbol and locale
  function formatMoney(n){
    const c = getCurrency();
    return c.symbol + n.toLocaleString(c.locale,{minimumFractionDigits:2,maximumFractionDigits:2});
  }

  // Format a long date
  function prettyDate(iso){
    if(!iso) return '';
    const parts = iso.split('-');
    const d = new Date(Number(parts[0]), Number(parts[1])-1, Number(parts[2]));
    if(isNaN(d)) return iso;
    return d.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  }

  // Number to words
  const ONES = ['','one','two','three','four','five','six','seven','eight','nine','ten',
    'eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen'];
  const TENS = ['','','twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'];

  function threeToWords(num){
    let s = '';
    const h = Math.floor(num/100);
    const rest = num % 100;
    if(h){ s += ONES[h] + ' hundred'; if(rest) s += ' and '; }
    if(rest){
      if(rest < 20){ s += ONES[rest]; }
      else{
        s += TENS[Math.floor(rest/10)];
        if(rest % 10) s += '-' + ONES[rest % 10];
      }
    }
    return s;
  }

  function intToWords(num){
    if(num === 0) return 'zero';
    const scales = ['','thousand','million','billion','trillion'];
    let groups = [];
    while(num > 0){ groups.push(num % 1000); num = Math.floor(num/1000); }
    let parts = [];
    for(let i = groups.length - 1; i >= 0; i--){
      if(groups[i] === 0) continue;
      parts.push(threeToWords(groups[i]) + (scales[i] ? ' ' + scales[i] : ''));
    }
    return parts.join(', ');
  }

  function unitName(forms, count){
    return count === 1 ? forms.one : forms.other;
  }

  function amountInWords(amount){
    const c = getCurrency();
    const whole = Math.floor(amount);
    const minor = Math.round((amount - whole) * 100);
    let words = intToWords(whole) + ' ' + unitName(c.major, whole);
    if(minor > 0){
      words += ', ' + intToWords(minor) + ' ' + unitName(c.minor, minor);
    }
    words = words.replace(/\b\w/, ch => ch.toUpperCase());
    return words + ' only';
  }

  const LOGO_MAX_BYTES = 2 * 1024 * 1024;
  const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
  let logoDataUrl = null;

  function updateLogoOnReceipt(){
    const wrap = $('oLogoWrap');
    const img = $('oLogo');
    const preview = $('logoPreview');
    const removeBtn = $('logoRemoveBtn');

    if(logoDataUrl){
      img.src = logoDataUrl;
      wrap.hidden = false;
      preview.src = logoDataUrl;
      preview.hidden = false;
      removeBtn.hidden = false;
    } else {
      img.src = '';
      wrap.hidden = true;
      preview.src = '';
      preview.hidden = true;
      removeBtn.hidden = true;
    }
  }

  function clearLogo(){
    logoDataUrl = null;
    $('logoInput').value = '';
    updateLogoOnReceipt();
  }

  function handleLogoFile(file){
    if(!file) return;
    if(!LOGO_TYPES.includes(file.type)){
      alert('Please choose a PNG, JPG, WebP, or SVG image.');
      return;
    }
    if(file.size > LOGO_MAX_BYTES){
      alert('Logo must be 2 MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      logoDataUrl = reader.result;
      updateLogoOnReceipt();
    };
    reader.readAsDataURL(file);
  }

  $('logoChooseBtn').addEventListener('click', () => $('logoInput').click());
  $('logoInput').addEventListener('change', e => {
    handleLogoFile(e.target.files && e.target.files[0]);
  });
  $('logoRemoveBtn').addEventListener('click', clearLogo);

  function applyCurrencyChrome(){
    const c = getCurrency();
    $('currencyLabel').textContent = c.label;
    document.querySelectorAll('.money-input').forEach(el => {
      el.setAttribute('data-symbol', c.symbol);
    });
  }

  function render(){
    applyCurrencyChrome();

    const total = parseMoney($('total').value);
    const paid = parseMoney($('paid').value);
    const balance = Math.max(total - paid, 0);

    // Text fields
    const issuer = $('issuer').value.trim();
    $('oIssuer').textContent = issuer;
    $('oIssuer').hidden = !issuer;
    $('oContact').textContent = $('contact').value || '';
    $('oRno').textContent = $('rno').value || '';
    $('oDate').textContent = prettyDate($('rdate').value);
    $('oPayer').textContent = $('payer').value || '—';
    $('oMethod').textContent = $('method').value;
    $('oDesc').textContent = $('desc').value || '—';
    $('oSigName').textContent = issuer;

    // Money fields
    $('oPaid').textContent = formatMoney(paid);
    $('oPaid2').textContent = formatMoney(paid);
    $('oTotal').textContent = formatMoney(total);
    $('oBalance').textContent = formatMoney(balance);
    $('oWords').textContent = paid > 0 ? amountInWords(paid) : '';

    // Balance readout (control panel)
    const ro = $('balanceReadout');
    $('balanceVal').textContent = formatMoney(balance);
    ro.classList.toggle('settled', balance <= 0);
    ro.classList.toggle('owing', balance > 0);

    // Balance row state on receipt
    const row = $('oBalanceRow');
    if(balance <= 0){
      row.classList.remove('owing'); row.classList.add('settled');
    } else {
      row.classList.remove('settled'); row.classList.add('owing');
    }
  }

  // ---------- Signature pad ----------
  const canvas = $('sigCanvas');
  const ctx = canvas.getContext('2d');
  let drawing = false;
  let hasSig = false;

  function getPos(e){
    const r = canvas.getBoundingClientRect();
    const scaleX = canvas.width / r.width;
    const scaleY = canvas.height / r.height;
    if(e.touches){
      return {
        x:(e.touches[0].clientX - r.left) * scaleX,
        y:(e.touches[0].clientY - r.top) * scaleY
      };
    }
    return {x:(e.clientX - r.left)*scaleX, y:(e.clientY - r.top)*scaleY};
  }

  function startDraw(e){
    e.preventDefault();
    drawing = true;
    const p = getPos(e);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }
  function doDraw(e){
    if(!drawing) return;
    e.preventDefault();
    const p = getPos(e);
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1B1B1A';
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    hasSig = true;
    updateSigOnReceipt();
  }
  function endDraw(){ drawing = false; }

  canvas.addEventListener('mousedown', startDraw);
  canvas.addEventListener('mousemove', doDraw);
  canvas.addEventListener('mouseup', endDraw);
  canvas.addEventListener('mouseleave', endDraw);
  canvas.addEventListener('touchstart', startDraw, {passive:false});
  canvas.addEventListener('touchmove', doDraw, {passive:false});
  canvas.addEventListener('touchend', endDraw);

  $('sigClear').addEventListener('click', ()=>{
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasSig = false;
    updateSigOnReceipt();
  });

  function updateSigOnReceipt(){
    const img = $('oSigImg');
    const ph = $('oSigPlaceholder');
    if(hasSig){
      img.src = canvas.toDataURL('image/png');
      img.style.display = 'block';
      ph.style.display = 'none';
    } else {
      img.src = '';
      img.style.display = 'none';
      ph.style.display = 'block';
    }
  }

  // Reformat money inputs with thousands separators on blur
  function formatMoneyField(el){
    const n = parseMoney(el.value);
    const locale = getCurrency().locale;
    el.value = n ? n.toLocaleString(locale,{maximumFractionDigits:2}) : '';
  }
  ['total','paid'].forEach(id=>{
    $(id).addEventListener('blur', e=>{ formatMoneyField(e.target); render(); });
  });

  // Live render on any input / select change
  document.querySelectorAll('input,select,textarea').forEach(el=>{
    el.addEventListener('input', render);
    el.addEventListener('change', render);
  });

  // Reset — leave currency selection as-is
  $('resetBtn').addEventListener('click', ()=>{
    ['issuer','contact','rno','payer','desc'].forEach(id=>$(id).value='');
    $('total').value=''; $('paid').value='';
    $('rno').value='RCP-0001';
    $('method').selectedIndex=0;
    const d=new Date();
    $('rdate').value=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
    clearLogo();
    render();
  });

  // Print: open a standalone window with just the receipt, then trigger print dialog
  $('printBtn').addEventListener('click', () => {
    const receiptHTML = $('receipt').outerHTML;
    const pw = window.open('', '_blank', 'width=700,height=900');
    if (!pw) {
      alert('Pop-up blocked. Please allow pop-ups for this page, then try again.');
      return;
    }
    pw.document.write('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Payment Receipt</title>'
      + '<link rel="preconnect" href="https://fonts.googleapis.com">'
      + '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
      + '<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap" rel="stylesheet">'
      + '<style>'
      + ':root{--ink:#1B1B1A;--paper:#FBFAF7;--green:#0F6B4F;--green-soft:#e4efe9;--rust:#B4451F;--rust-soft:#f6e7df;--line:#D8D4C8;--muted:#6B6B66;}'
      + '*{box-sizing:border-box;margin:0;padding:0;}'
      + '@page{margin:14mm;}'
      + 'body{font-family:"Inter",system-ui,sans-serif;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;display:flex;justify-content:center;padding:20px;}'
      + '.receipt{background:var(--paper);width:100%;max-width:560px;padding:46px 48px 40px;border-top:6px solid var(--green);}'
      + '.r-top{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-bottom:20px;border-bottom:1px solid var(--line);}'
      + '.r-logo img{max-height:48px;max-width:160px;object-fit:contain;display:block;margin-bottom:10px;}'
      + '.r-issuer .name{font-family:"Archivo",sans-serif;font-weight:800;font-size:21px;line-height:1.1;color:var(--ink);word-break:break-word;}'
      + '.r-issuer .contact{font-size:12px;color:var(--muted);margin-top:6px;line-height:1.5;white-space:pre-line;}'
      + '.r-badge{text-align:right;flex-shrink:0;}'
      + '.r-badge .kicker{font-family:"Archivo",sans-serif;font-weight:700;font-size:12px;letter-spacing:.16em;text-transform:uppercase;color:var(--green);}'
      + '.r-badge .rno{font-family:"IBM Plex Mono",monospace;font-size:13px;color:var(--ink);margin-top:8px;}'
      + '.r-badge .rdate{font-family:"IBM Plex Mono",monospace;font-size:12px;color:var(--muted);margin-top:2px;}'
      + '.r-meta{display:grid;grid-template-columns:1fr 1fr;gap:18px 26px;padding:22px 0;border-bottom:1px solid var(--line);}'
      + '.r-meta .cell .k{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:4px;}'
      + '.r-meta .cell .v{font-size:14.5px;font-weight:500;color:var(--ink);line-height:1.4;word-break:break-word;white-space:pre-line;}'
      + '.r-meta .cell.full{grid-column:1 / -1;}'
      + '.r-amount{margin:24px 0 4px;background:var(--green-soft);border:1px solid #cfe2d8;border-radius:10px;padding:20px 22px;}'
      + '.r-amount .k{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--green);font-weight:600;}'
      + '.r-amount .big{font-family:"IBM Plex Mono",monospace;font-weight:600;font-size:34px;color:var(--ink);line-height:1.1;margin-top:6px;}'
      + '.r-amount .words{font-size:12.5px;color:var(--muted);margin-top:8px;font-style:italic;line-height:1.5;}'
      + '.r-ledger{margin-top:22px;border:1px solid var(--line);border-radius:10px;overflow:hidden;}'
      + '.r-ledger .lr{display:flex;justify-content:space-between;align-items:center;padding:11px 16px;font-size:13.5px;}'
      + '.r-ledger .lr:not(:last-child){border-bottom:1px solid var(--line);}'
      + '.r-ledger .lr .k{color:var(--muted);}'
      + '.r-ledger .lr .v{font-family:"IBM Plex Mono",monospace;font-weight:500;color:var(--ink);}'
      + '.r-ledger .lr.balance{background:#fff;}'
      + '.r-ledger .lr.balance .k{font-weight:600;color:var(--ink);text-transform:uppercase;font-size:11px;letter-spacing:.06em;}'
      + '.r-ledger .lr.balance.owing{background:var(--rust-soft);}'
      + '.r-ledger .lr.balance.owing .v{color:var(--rust);font-weight:600;}'
      + '.r-ledger .lr.balance.settled .v{color:var(--green);font-weight:600;}'
      + '.r-note{margin-top:30px;padding-top:16px;border-top:1px solid var(--line);font-size:11.5px;color:var(--muted);text-align:center;line-height:1.5;}'
      + '.r-sig-row{display:flex;gap:32px;margin-top:28px;padding-top:20px;border-top:1px solid var(--line);align-items:flex-end;}'
      + '.r-sig-block{flex:1;}'
      + '.r-sig-block .sig-label{font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);margin-bottom:6px;}'
      + '.r-sig-block .sig-img-wrap{border-bottom:1.4px solid var(--ink);min-height:54px;display:flex;align-items:flex-end;padding-bottom:4px;}'
      + '.r-sig-block .sig-img-wrap img{max-height:50px;max-width:100%;display:block;}'
      + '.r-sig-block .sig-name{font-size:11.5px;color:var(--muted);margin-top:5px;}'
      + '.r-sig-placeholder{display:none !important;}'
      + '</style></head><body>'
      + receiptHTML
      + '<script>document.fonts.ready.then(function(){window.focus();window.print();});<\/script>'
      + '</body></html>');
    pw.document.close();
  });

  updateLogoOnReceipt();
  render();
