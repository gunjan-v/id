// ID Studio — interactive ID card generator
// Built with vanilla JavaScript; no framework required.

const $ = (id) => document.getElementById(id);
const form = $('cardForm');
const card = $('idCard');
let activeSide = 'front';
let uploadedPhoto = '';
let activeTheme = 'ocean';

const themeColors = {
  ocean: ['#183b91', '#4674ff'],
  midnight: ['#111827', '#53627c'],
  forest: ['#075b50', '#25a58d'],
  berry: ['#79234e', '#e06a9b']
};

const fields = ['category','organization','tagline','fullName','identity','course','department','validity','blood','phone','email','address'];

function initials(value) {
  return value.trim().split(/\\s+/).filter(Boolean).slice(0, 2).map(word => word[0].toUpperCase()).join('') || 'ID';
}

function displayMonth(value) {
  if (!value) return 'NOT SET';
  const date = new Date(`${value}-01T00:00:00`);
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
}

function updatePreview() {
  const organization = $('organization').value.trim() || 'YOUR ORGANIZATION';
  const name = $('fullName').value.trim() || 'Your Name';
  $('previewOrg').textContent = organization;
  $('previewTagline').textContent = $('tagline').value.trim() || 'IDENTITY CARD';
  $('orgSymbol').textContent = initials(organization).slice(0, 1);
  $('previewCategory').textContent = `${$('category').value} ID`;
  $('previewName').textContent = name;
  $('previewCourse').textContent = $('course').value.trim() || 'Course / Designation';
  $('previewId').textContent = $('identity').value.trim() || '—';
  $('previewDepartment').textContent = $('department').value.trim() || '—';
  $('previewValidity').textContent = displayMonth($('validity').value);
  $('photoPlaceholder').textContent = initials(name);
}

fields.forEach(id => $(id).addEventListener('input', updatePreview));
$('category').addEventListener('change', updatePreview);

$('photo').addEventListener('change', event => {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image file.');
    event.target.value = '';
    return;
  }
  if (file.size > 5 * 1024 * 1024) {
    alert('Please choose an image smaller than 5 MB.');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    uploadedPhoto = reader.result;
    $('photoFrame').innerHTML = `<img src="${uploadedPhoto}" alt="ID card portrait">`;
  };
  reader.readAsDataURL(file);
});

document.querySelectorAll('.theme-option').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.theme-option').forEach(item => item.classList.remove('active'));
    button.classList.add('active');
    activeTheme = button.dataset.theme;
    applyTheme();
  });
});

function applyTheme() {
  const [first, second] = themeColors[activeTheme];
  card.style.setProperty('--card-a', first);
  card.style.setProperty('--card-b', second);
}

document.querySelectorAll('.side-btn').forEach(button => {
  button.addEventListener('click', () => {
    activeSide = button.dataset.side;
    document.querySelectorAll('.side-btn').forEach(item => item.classList.toggle('active', item === button));
    renderSide();
  });
});

function renderSide() {
  if (activeSide === 'front') {
    card.innerHTML = `
      <div class="card-top">
        <div class="institution-symbol" id="orgSymbol">${escapeText(initials($('organization').value).slice(0,1))}</div>
        <div class="institution-copy"><h3 id="previewOrg">${escapeText($('organization').value || 'YOUR ORGANIZATION')}</h3><p id="previewTagline">${escapeText($('tagline').value || 'IDENTITY CARD')}</p></div>
        <span class="card-label" id="previewCategory">${escapeText($('category').value)} ID</span>
      </div>
      <div class="card-middle">
        <div class="photo-frame" id="photoFrame">${uploadedPhoto ? `<img src="${uploadedPhoto}" alt="ID card portrait">` : `<div class="photo-placeholder" id="photoPlaceholder">${escapeText(initials($('fullName').value))}</div>`}</div>
        <div class="identity-copy">
          <p class="micro-label">CARD HOLDER</p><h2 id="previewName">${escapeText($('fullName').value || 'Your Name')}</h2><p class="role" id="previewCourse">${escapeText($('course').value || 'Course / Designation')}</p>
          <div class="detail-grid"><div><small>ID NUMBER</small><b id="previewId">${escapeText($('identity').value || '—')}</b></div><div><small>DEPARTMENT</small><b id="previewDepartment">${escapeText($('department').value || '—')}</b></div><div><small>VALID UNTIL</small><b id="previewValidity">${displayMonth($('validity').value)}</b></div></div>
        </div>
      </div>
      <div class="card-bottom"><span>OFFICIAL IDENTITY CARD</span><span class="bottom-chip">ID STUDIO</span></div>`;
  } else {
    card.innerHTML = `
      <div class="card-top"><div class="institution-symbol">ID</div><div class="institution-copy"><h3>${escapeText($('organization').value || 'YOUR ORGANIZATION')}</h3><p>IDENTITY INFORMATION</p></div><span class="card-label">BACK SIDE</span></div>
      <div class="back-details">
        <p class="micro-label">CARD HOLDER CONTACT</p>
        <h2>${escapeText($('fullName').value || 'Your Name')}</h2>
        <p>PHONE &nbsp; ${escapeText($('phone').value || 'Not provided')}</p>
        <p>EMAIL &nbsp; ${escapeText($('email').value || 'Not provided')}</p>
        <p>ADDRESS &nbsp; ${escapeText($('address').value || 'Not provided')}</p>
        <p>BLOOD GROUP &nbsp; ${escapeText($('blood').value || 'Not specified')}</p>
        <div class="signature-line">AUTHORIZED SIGNATURE</div>
      </div>
      <div class="card-bottom"><span>If found, please return to the issuing organization.</span><span class="bottom-chip">${escapeText($('identity').value || 'ID CARD')}</span></div>`;
    card.querySelector('.back-details').style.cssText = 'position:relative;z-index:1;color:white;font-size:10px;line-height:1.35';
    card.querySelector('.back-details h2').style.cssText = 'font:800 20px Manrope;margin:5px 0 9px';
    card.querySelectorAll('.back-details p:not(.micro-label)').forEach(p => p.style.cssText = 'margin:5px 0;color:#ffffffdf');
    card.querySelector('.signature-line').style.cssText = 'border-top:1px solid #ffffff9a;width:145px;padding-top:5px;margin-top:12px;font-size:7px;letter-spacing:1px';
  }
  applyTheme();
}

function escapeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}

function roundedRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
}

function loadImage(source) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = source;
  });
}

$('downloadBtn').addEventListener('click', () => {
  activeSide = 'front';
  document.querySelector('[data-side="front"]').click();
  exportCard();
});
$('exportPng').addEventListener('click', exportCard);

async function exportCard() {
  const canvas = document.createElement('canvas');
  canvas.width = 1016;
  canvas.height = 640;
  const context = canvas.getContext('2d');
  const [start, end] = themeColors[activeTheme];
  const gradient = context.createLinearGradient(0, 0, 1016, 640);
  gradient.addColorStop(0, start);
  gradient.addColorStop(1, end);
  context.fillStyle = gradient;
  roundedRect(context, 0, 0, 1016, 640, 38);
  context.fillStyle = '#ffffff';
  context.font = 'bold 30px Arial';
  context.fillText(($('organization').value || 'YOUR ORGANIZATION').toUpperCase().slice(0, 34), 58, 82);
  context.fillStyle = '#ffffffc9';
  context.font = '17px Arial';
  context.fillText(($('tagline').value || 'IDENTITY CARD').slice(0, 55), 58, 112);

  if (activeSide === 'front') {
    context.fillStyle = '#ffffff2d';
    roundedRect(context, 58, 170, 220, 275, 18);
    if (uploadedPhoto) {
      try {
        const image = await loadImage(uploadedPhoto);
        const scale = Math.max(210 / image.width, 265 / image.height);
        const width = image.width * scale;
        const height = image.height * scale;
        context.save();
        context.beginPath();
        context.roundRect(63, 175, 210, 265, 14);
        context.clip();
        context.drawImage(image, 63 + (210-width)/2, 175 + (265-height)/2, width, height);
        context.restore();
      } catch (error) { console.warn('Could not draw uploaded photo.', error); }
    } else {
      context.fillStyle = '#fff';
      context.font = 'bold 68px Arial';
      context.fillText(initials($('fullName').value), 125, 320);
    }
    context.fillStyle = '#fff';
    context.font = 'bold 42px Arial';
    context.fillText(($('fullName').value || 'Your Name').slice(0, 23), 320, 215);
    context.font = '20px Arial';
    context.fillText($('category').value + ' • ' + ($('course').value || 'Course'), 320, 252);
    const details = [['ID NUMBER', $('identity').value], ['DEPARTMENT', $('department').value], ['VALID UNTIL', displayMonth($('validity').value)]];
    details.forEach((item, index) => {
      const x = 320 + (index % 2) * 300;
      const y = 320 + Math.floor(index / 2) * 82;
      context.fillStyle = '#ffffffb9'; context.font = 'bold 14px Arial'; context.fillText(item[0], x, y);
      context.fillStyle = '#fff'; context.font = '20px Arial'; context.fillText((item[1] || '—').slice(0, 22), x, y + 28);
    });
  } else {
    context.fillStyle = '#fff'; context.font = 'bold 34px Arial'; context.fillText('CONTACT INFORMATION', 58, 190);
    const details = [['PHONE', $('phone').value], ['EMAIL', $('email').value], ['ADDRESS', $('address').value], ['BLOOD GROUP', $('blood').value || 'Not specified']];
    details.forEach((item, index) => {
      const y = 265 + index * 58;
      context.fillStyle = '#ffffffb9'; context.font = 'bold 15px Arial'; context.fillText(item[0], 60, y);
      context.fillStyle = '#fff'; context.font = '22px Arial'; context.fillText((item[1] || '—').slice(0, 65), 245, y);
    });
    context.font = '16px Arial'; context.fillText('AUTHORIZED SIGNATURE __________________', 60, 555);
  }
  context.fillStyle = '#ffffffbd'; context.font = '14px Arial';
  context.fillText('ID STUDIO  •  CREATED BY GUNJAN VERMA', 650, 600);
  const link = document.createElement('a');
  link.download = `ID_Studio_${activeSide}_${($('fullName').value || 'card').replace(/[^a-z0-9]/gi, '_')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}

$('printBtn').addEventListener('click', () => window.print());

$('resetBtn').addEventListener('click', () => {
  setTimeout(() => {
    uploadedPhoto = '';
    $('photoFrame').innerHTML = '<div class="photo-placeholder" id="photoPlaceholder">AS</div>';
    activeTheme = 'ocean';
    document.querySelectorAll('.theme-option').forEach(button => button.classList.toggle('active', button.dataset.theme === 'ocean'));
    activeSide = 'front';
    document.querySelectorAll('.side-btn').forEach(button => button.classList.toggle('active', button.dataset.side === 'front'));
    applyTheme();
    updatePreview();
    renderSide();
  }, 0);
});

updatePreview();
applyTheme();
