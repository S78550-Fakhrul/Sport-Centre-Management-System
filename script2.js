// script2.js — UMT Sport Centre Management System
'use strict';

// ======================================================
// 1. BASIC FUNCTION
// ======================================================

const $ = selector => document.querySelector(selector);
const id = name => document.getElementById(name);
const val = name => (id(name)?.value || '').trim();
const key = value => String(value ?? '').trim().toLowerCase();

const esc = value => String(value ?? '').replace(/[&<>"']/g, c =>
  ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[c]
);

function tpl(name, values = {}) {
  const element = id('tpl-' + name);
  if (!element) return '';

  return element.innerHTML.replace(
    /\{\{(\w+)\}\}/g,
    (_, field) => values[field] ?? ''
  );
}

const V = (...values) => Object.fromEntries(
  values.map((value, i) => ['value' + (i + 1), value])
);

const T = (name, ...values) => tpl(name, V(...values));
const join = (list, callback) => list.map(callback).join('');

function get(k, fallback = []) {
  try {
    return JSON.parse(localStorage.getItem('umt_' + k)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save(k, value) {
  try {
    localStorage.setItem('umt_' + k, JSON.stringify(value));
    return true;
  } catch {
    toast('Cannot save. Check browser storage.');
    return false;
  }
}

function toast(message) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.style.cssText = 'opacity:1;display:block;z-index:9999';
  el.textContent = message;
  document.body.append(el);
  setTimeout(() => el.remove(), 2800);
}

const badge = status => tpl('badge-1', {
  s: esc(status),
  value1: key(status).replace(/[^a-z0-9]+/g, '-')
});

const head = (title, sub = '', button = '') =>
  tpl('head-1', { title, sub, button });

const stat = (label, value1, ico, desc = '') =>
  tpl('stat-1', { label, value1, ico, desc });

const table = (headers, rows) => T(
  'table-1',
  join(headers, h => tpl('table-2', { h })),
  rows.length
    ? rows.join('')
    : tpl('table-3', { length: headers.length })
);

function data(event) {
  event.preventDefault();
  return Object.fromEntries(new FormData(event.target));
}

const uid = prefix => prefix + '-' + Date.now();
const pad = number => String(number).padStart(2, '0');

function today() {
  const d = new Date();
  return d.getFullYear() + '-' +
    pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}

const nowTime = () => new Date().toTimeString().slice(0, 5);

let user = null;
let page = 'dashboard';
let view = 'home';
let authMode = 'login';
let lang = 'en';
let availabilityFilter = 'all';
let previewDay = today();
let pendingFacility = '';

const staff = () =>
  ['Sport Staff', 'Sports Staff'].includes(user?.role);

const mine = record => record.username
  ? record.username === user.username
  : record.name === user.name;

const visible = list => staff() ? list : list.filter(mine);

// ======================================================
// 2. DATA DEMO
// ======================================================

const authUsers = get('auth_users');

if (!authUsers.some(a => key(a.username) === 'staff')) {
  authUsers.push({
    username: 'staff',
    password: 'Staff@123',
    name: 'Sport Centre Staff',
    role: 'Sport Staff'
  });

  save('auth_users', authUsers);
}

const bookings = get('bookings');
const loans = get('loans');
const returns = get('returns');
const replacements = get('replacements');
const payments = get('payments');
const usedBookingIds = new Set(bookings.map(b => b.id));

for (const p of payments) {
  if (p.sourceType === 'Facility Rental') {
    usedBookingIds.add(p.sourceId);
  }
}

let nextBookingNumber = 1001;

function nextBookingId() {
  while (nextBookingNumber <= 9999) {
    const code = 'BK-' + nextBookingNumber++;

    if (!usedBookingIds.has(code)) {
      usedBookingIds.add(code);
      return code;
    }
  }

  return null;
}

const shortBookingIds = new Map();

bookings.filter(b => /^BK-\d{5,}$/.test(b.id))
  .sort((a, b) => Number(a.id.slice(3)) - Number(b.id.slice(3)))
  .forEach(b => {
    const code = nextBookingId();
    if (code) shortBookingIds.set(b, code);
  });

function bookingCode(booking) {
  return shortBookingIds.get(booking) ?? booking.id;
}

const equipment = get('equipment', [
  ['Badminton Racket', 'Racket', 'Yonex', 150, 'Aluminium frame', 30, 'Store 1'],
  ['Basketball', 'Ball', 'Molten', 100, 'Size 7', 20, 'Store 2'],
  ['Football', 'Ball', 'Adidas', 80, 'Size 5', 25, 'Store 3'],
  ['Netball', 'Ball', 'Gilbert', 90, 'Size 5', 15, 'Store 2']
].map(([name, category, brand, price, specs, total, location], i) => ({
  id: 'EQ-00' + (i + 1),
  name, category, brand, price, specs, total, location,
  available: total,
  condition: 'Good'
})));

const facilityRates = {
  'badminton court': { nonGov: 100, gov: 80, unit: 'hour' },
  'futsal/handball court': { nonGov: 100, gov: 80, unit: 'hour' },
  'volleyball court': { nonGov: 100, gov: 80, unit: 'hour' },
  'netball court (indoor)': { nonGov: 100, gov: 80, unit: 'hour' },
  'ping pong court': { nonGov: 20, gov: 15, unit: 'hour' },
  'squash court': { nonGov: 20, gov: 15, unit: 'hour' },

  'tennis court': { nonGov: 20, gov: 15, unit: 'hour' },
  'sepak takraw court': { nonGov: 20, gov: 15, unit: 'hour' },
  'netball court': { nonGov: 20, gov: 15, unit: 'hour' },
  'basketball court': { nonGov: 20, gov: 15, unit: 'hour' },
  'volleyball court (outdoor)': { nonGov: 20, gov: 15, unit: 'hour' },
  'lawn bowls court': { nonGov: 20, gov: 15, unit: 'hour' },

  'football field': { nonGov: 300, gov: 250, unit: 'three-hour session' },
  'stadium track': { nonGov: 250, gov: 200, unit: 'three-hour session' },
  'swimming pool': { nonGov: 6, gov: 5, unit: 'person per two-hour session' }
};

function guestRateType(category) {
  const value = key(category);

  if (value.includes('government') &&
      !value.includes('non-government')) {
    return 'gov';
  }

  if (value === 'gov' || value === 'government') {
    return 'gov';
  }

  return 'nonGov';
}

function bookingCharge(booking) {
  if (!booking || booking.type === 'UMT User') {
    return { amount: 0, known: true };
  }

  const rate = facilityRates[key(booking.facility)];

  if (!rate) {
    return { amount: null, known: false };
  }

  const startParts = String(booking.start).split(':');
  const endParts = String(booking.end).split(':');

  const start = Number(startParts[0]) +
    Number(startParts[1] || 0) / 60;

  const end = Number(endParts[0]) +
    Number(endParts[1] || 0) / 60;

  const duration = Math.max(1, end - start);

  const rateValue = rate[guestRateType(booking.type)];

  const night = end > 19 || start >= 19;
  const multiplier = night ? 2 : 1;

  let amount;

  if (rate.unit === 'three-hour session') {
    amount = Math.ceil(duration / 3) * rateValue;
  } else if (rate.unit === 'person per two-hour session') {
    const people = Math.max(
      1,
      Number(booking.participants) || 1
    );

    amount = Math.ceil(duration / 2) * people * rateValue;
  } else {
    amount = duration * rateValue;
  }

  return {
    amount: Number((amount * multiplier).toFixed(2)),
    known: true
  };
}

function hasInvoice(sourceType, sourceId) {
  return payments.some(p =>
    p.sourceType === sourceType &&
    p.sourceId === sourceId
  );
}

function createFacilityInvoice(booking) {
  if (!booking ||
      booking.type === 'UMT User' ||
      hasInvoice('Facility Rental', booking.id)) {
    return;
  }

  const charge = bookingCharge(booking);

  payments.unshift({
    id: uid('PY'),
    sourceType: 'Facility Rental',
    sourceId: booking.id,
    username: booking.username,
    userType: 'Guest',
    name: booking.name,
    purpose: booking.facility + ' – ' +
      booking.date + ' (' + booking.time + ')',
    amount: charge.amount,
    date: today(),
    status: charge.known ? 'Pending' : 'Awaiting Rate'
  });
}

function update(...keys) {
  const db = {
    auth_users: authUsers,
    facilities,
    bookings,
    equipment,
    loans,
    returns,
    replacements,
    payments
  };

  keys.forEach(k => save(k, db[k]));
  render();
}

// ======================================================
// 3. INDOOR AND OUTDOOR FACILITIES
// ======================================================

const indoor = [
  ['Gymnasium', '🏋️', 'Indoor fitness facility', 0, 0, 0],
  ['Badminton Court', '🏸', 'Indoor court', 0, 1, 0],
  ['Futsal/Handball Court', '⚽', 'Indoor court', 0, 2, 0],
  ['Ping Pong Court', '🏓', 'Indoor court', 0, 0, 1],
  ['Volleyball Court', '🏐', 'Indoor court', 0, 1, 1],
  ['Netball Court (Indoor)', '🥅', 'Indoor court', 0, 2, 1]
];

const outdoor = [
  ['Tennis Court', '🎾', 'Outdoor court', 1, 0, 0],
  ['Sepak Takraw Court', '🥎', 'Outdoor court', 1, 1, 0],
  ['Netball Court', '🥅', 'Outdoor court', 1, 2, 0],
  ['Basketball Court', '🏀', 'Outdoor court', 1, 0, 1],
  ['Lawn Bowls Court', '🟢', 'Outdoor court', 1, 1, 1],
  ['Sports Complex Square', '🏟️', 'Outdoor square', 1, 2, 1],
  ['Volleyball Court (Outdoor)', '🏐', 'Outdoor court', 2, 0, 0],
  ['Squash Court', '🎾', 'Indoor court', 2, 2, 0],
  ['Football Field', '⚽', 'Outdoor field', 2, 0, 1],
  ['Stadium Track', '🏃', 'Outdoor track', 2, 1, 1],
  ['Stadium Upper Room', '🏟️', 'Outdoor stadium', 2, 2, 1],
  ['Sports Complex Elephant Runway', '🏃', 'Outdoor track', 3, 0, 0],
  ['Swimming Pool', '🏊', 'Outdoor aquatic facility', 3, 1, 0]
];

const venues = [...indoor, ...outdoor];
const facilities = get('facilities', []).filter(f =>
  !['waterfall', 'multipurpose hall'].includes(
    String(f[0]).trim().toLowerCase()
  )
);

const findCourt = name =>
  facilities.find(f => key(f[0]) === key(name));

for (const [name, icon, type] of venues) {
  const old = findCourt(name);

  if (!old) {
    facilities.push([name, icon, type, 'Available', 'UMT', 'Good']);
  } else if (['fitness facility', 'aquatic facility'].includes(key(old[2]))) {
    old[2] = type;
  }
}

save('facilities', facilities);

// ======================================================
// 4. FACILITY IMAGES 
// ======================================================

const facilityImages = {
  // INDOOR
  'Gymnasium': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Gym-scaled-2-2048x1357.jpg',
  'Badminton Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Indoor2-scaled-2-2048x1357.jpg',
  'Futsal/Handball Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Indoor-scaled-2-2048x1357.jpg',
  'Ping Pong Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Indoor-scaled-2-2048x1357.jpg',
  'Volleyball Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Indoor2-scaled-2-2048x1357.jpg',
  'Netball Court (Indoor)': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Indoor-scaled-2-2048x1357.jpg',

  // OUTDOOR
  'Tennis Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/01-IMG_1501-min-2.jpg',
  'Sepak Takraw Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/01-IMG_1501-min-2.jpg',
  'Netball Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/IMG_2557-min-scaled-2-2048x1536.jpg',
  'Basketball Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Picture1-min-2.jpg',
  'Lawn Bowls Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/IMG_1501-min-scaled-2-2048x1536.jpg',
  'Sports Complex Square': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/IMG_2564-min-scaled-2-2048x1536.jpg',
  'Volleyball Court (Outdoor)': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Picture1-min-2.jpg',
  'Squash Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Sqa-scaled-2-2048x1357.jpg',
  'Football Field': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Padang-Bola-Sepak-2.jpg',
  'Stadium Track': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/DSC_2594-min-1-scaled-2-2048x1357.jpg',
  'Stadium Upper Room': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/DSC_2607-min-scaled-2.jpg',
  'Sports Complex Elephant Runway': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/DSC_2609-min-scaled-2-2048x1357.jpg',
  'Swimming Pool': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/334173_241854632602595_1916548319_o-2.jpg'
};

function thumbnail(f) {
  const name = f[0];
  const photo = facilityImages[name]?.trim();

  if (!photo) return '';

  return `
    <img
      src="${esc(photo)}"
      alt="${esc(name)}"
      loading="lazy"
      style="display:block;width:100%;height:100%;object-fit:cover;"
      onerror="this.hidden=true;this.style.display='none';"
    >
  `;
}

// ======================================================
// 5. TARIKH, MASA DAN STATUS TEMPAHAN
// ======================================================

const hours = Array.from(
  { length: 15 },
  (_, i) => pad(i + 8) + ':00'
);

const good = f => f &&
  f[3] === 'Available' &&
  (f[5] || 'Good') === 'Good';

const reservedBookings = (name, date) => bookings.filter(b =>
  b.facility === name &&
  b.date === date &&
  ['Pending', 'Under Review', 'Approved'].includes(b.status)
);

function clash(name, date, start, end, ignore = null) {
  return reservedBookings(name, date).some(b => {
    if (b === ignore) return false;

    const [from, to] = String(b.time || '').split(/\s*-\s*/);
    const a = b.start || from;
    const z = b.end || to;

    return start < z && end > a;
  });
}

function free(name, date, start, end) {
  return date >= today() &&
    (date !== today() || start > nowTime()) &&
    !clash(name, date, start, end);
}

function getFacilityStatus(f, date) {
    const slots = reservedBookings(f[0], date).map(b => b.time);
  const canBook = good(f) &&
    hours.slice(0, -1).some((time, i) =>
      free(f[0], date, time, hours[i + 1])
    );

  let label = 'Available';

  if (!good(f)) {
    label = f[5] && f[5] !== 'Good' ? f[5] : 'Unavailable';
  } else if (!canBook) {
    label = 'No free slots';
  } else if (slots.length) {
    label = 'Partially Booked';
  }

  return { canBook, label, slots };
}

// ======================================================
// 6. FILTER ALL / INDOOR / OUTDOOR / AVAILABLE
// ======================================================

function renderAvailabilityPreview() {
  const section = id('availability-preview');
  const grid = id('availabilityGrid');
  const input = id('previewDate');

  if (!section || !grid || !input) return;

  section.hidden = false;
  input.min = today();

  if (!input.value || input.value < input.min) {
    input.value = input.min;
  }

  previewDay = input.value;

  section.querySelectorAll('[data-filter]').forEach(button => {
    const active = button.dataset.filter === availabilityFilter;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });

  const list = availabilityFilter === 'indoor'
    ? indoor
    : availabilityFilter === 'outdoor'
      ? outdoor
      : null;

  const rank = f => list.findIndex(v => key(v[0]) === key(f[0]));

  const rows = facilities.filter(f => {
    if (availabilityFilter === 'available') {
      return getFacilityStatus(f, previewDay).canBook;
    }

    if (!list || rank(f) >= 0) return true;

    return list === indoor
      ? /indoor|fitness/i.test(f[2])
      : /outdoor|field/i.test(f[2]);
  });

  // Ikut susunan gambar rujukan.
  if (list) {
    rows.sort((a, b) =>
      (rank(a) < 0 ? 999 : rank(a)) -
      (rank(b) < 0 ? 999 : rank(b))
    );
  }

  grid.innerHTML = join(rows, f => {
    const i = facilities.indexOf(f);
    const info = getFacilityStatus(f, previewDay);
    const state = !info.canBook
      ? 'is-booked'
      : info.slots.length ? 'is-partial' : '';

    const note = info.slots.length
     ? 'Reserved: ' + esc(info.slots.join(', '))
     : 'No reserved slots on this date';

    return `
      <article class="slot-card">
        <div class="facility-thumb-wrap">
          ${thumbnail(f)}
          <span class="status-pill ${state}">${esc(info.label)}</span>
        </div>

        <div class="facility-card-body">
          <h3 class="facility-card-title">
            ${esc(f[1])} ${esc(f[0])}
          </h3>

          <div class="facility-meta">
            <span>📍 ${esc(f[2])} • ${esc(f[4] || 'UMT')}</span>
            <span>🕒 8.00 AM - 10.00 PM</span>
          </div>

          <p class="facility-slot-note">${note}</p>

          <div class="facility-card-actions">
            <button type="button" class="view-details-link"
              onclick="detailsFor(${i})">
              View Details →
            </button>

            <button type="button" class="book-now-btn"
              onclick="bookFromPreview(${i})"
              ${info.canBook ? '' : 'disabled'}>
              ${info.canBook ? 'Book Now' : 'Unavailable'}
            </button>
          </div>
        </div>
      </article>
    `;
  }) || '<p role="status">No facilities match this filter.</p>';
}

function detailsFor(i) {
  const f = facilities[i];
  if (!f) return;

  const info = getFacilityStatus(f, previewDay);

  alert([
    f[0],
    f[2],
    f[4] || 'UMT',
    previewDay,
    info.label,
    ...info.slots
  ].join('\n'));
}

function openAvailabilityPreview(mode = 'all') {
  availabilityFilter = ['all', 'indoor', 'outdoor', 'available']
    .includes(mode) ? mode : 'all';

  renderAvailabilityPreview();

  id('availability-preview')?.scrollIntoView({
    behavior: 'smooth'
  });
}

// ======================================================
// 7. HOMEPAGE — BUANG SELURUH SECTION YANG BERULANG
// ======================================================

function homePage() {
  const cards = [
    ['▣', 'Facility Booking', 'Browse facilities and submit booking applications.'],
    ['⇄', 'Equipment Loan', 'Request equipment and check loan status.'],
    ['⌂', 'Sport Facilities', 'Explore UMT sports and recreation facilities.']
  ];

  return T(
    'home-page-1',
    join(cards, ([icon, title, desc]) =>
      tpl('home-page-2', { icon, title, desc })
    ),
    ''
  );
}

function setupHome() {

  id('facilities')?.remove();

  document.querySelectorAll(
    '#root a[href="#facilities"]'
  ).forEach(link => {

    link.href = '#availability-preview';

    link.onclick = event => {
      event.preventDefault();
      openAvailabilityPreview('all');
    };

  });

  const section = id('availability-preview');

  if (!section) return;

  section.querySelectorAll('[data-filter]').forEach(button => {

    button.onclick = () => {
      availabilityFilter = button.dataset.filter;
      renderAvailabilityPreview();
    };

  });

  const date = id('previewDate');

  date.value = previewDay;
  date.onchange = renderAvailabilityPreview;

  renderAvailabilityPreview();

}

// ======================================================
// 8. REGISTER, LOGIN DAN LOGOUT
// ======================================================

function showAuth(mode) {
  authMode = mode;
  view = 'auth';
  render();
}

function showHome() {
  view = 'home';
  pendingFacility = '';
  render();
}

function logout() {
  user = null;
  page = 'dashboard';
  showHome();
}

function bookFromPreview(i) {
  pendingFacility = typeof i === 'number' ? facilities[i][0] : i;
  showAuth('login');
}

function syncRegister() {
  const umt = val('registerRole') === 'UMT User';
  const guest = val('registerRole') === 'Guest';

  function show(field, active) {
    const input = id(field);
    input.closest('.field').hidden = !active;
    input.disabled = !active;

    if (!active) input.value = '';
  }

  show('umtRole', umt);
  show('umtId', umt);
  show('guestCategory', guest);

  const gov = guest &&
    val('guestCategory') === 'Government Organisation';

  const other = guest &&
    val('guestCategory') === 'Private Organisation';

  show('applicantType', other);

  show(
    'registerOrganisation',
    gov || (other && val('applicantType') === 'Organisation')
  );

  show('registerPosition', gov);

  id('registerOrganisation')
    .closest('.field')
    .classList.toggle('full', !gov);

  id('orgLabel').textContent = gov
    ? 'Government Agency / Department *'
    : 'Organisation Name *';

  id('umtIdLabel').textContent =
    val('umtRole') === 'Student' ? 'Matric Number *' :
    val('umtRole') === 'Staff' ? 'Staff ID *' :
    'UMT ID *';

  id('regNote').hidden = !guest;

  id('regNote').textContent =
    'Guest charges depend on the booking category. ' +
    'Online payment is simulated after use or full equipment return.';
}

function registerAccount() {
  const form = id('regForm');

  syncRegister();

  if (!form.reportValidity()) return;

  const username = key(val('registerUsername'));
  const name = val('registerName');
  const password = id('registerPassword').value;
  const role = val('registerRole');
  const umtRole = val('umtRole');
  const umtId = val('umtId').toUpperCase();
  const guestCategory = val('guestCategory');
  const organisation = val('registerOrganisation');
  const position = val('registerPosition');

  if (!name || !/^[a-z0-9._-]{4,20}$/.test(username)) {
    return toast(
      'Enter your name and a valid username ' +
      '(4–20 letters, numbers, dots, _ or -).'
    );
  }

  if (authUsers.some(a => key(a.username) === username)) {
    return toast('Username already taken.');
  }

  if (password.length < 8 ||
      password !== id('confirmPassword').value) {
    return toast(
      'Passwords must match and contain at least 8 characters.'
    );
  }

    if (role === 'UMT User') {
    if (umtRole === 'Student') {
      if (!/^S[0-9]{5}$/.test(umtId)) {
        return toast('Enter S followed by 5 digits, e.g. S12345.');
      }
    } else if (umtRole === 'Staff') {
      if (!umtId) {
        return toast('Please enter your staff ID.');
      }
    } else {
      return toast('Please select a UMT role.');
    }

    if (authUsers.some(a => key(a.umtId) === key(umtId))) {
      return toast('UMT ID already registered.');
    }

  } else if (role === 'Guest') {

  } else {
    return toast('Select an account type.');
  }

  const account = {
    name,
    username,
    password,
    role,
    umtRole,
    umtId,
    guestCategory,
    applicantType: val('applicantType'),
    organisation,
    position,
    email: val('registerEmail'),
    phone: val('registerPhone'),
    noShows: 0
  };

  if (!save('auth_users', [...authUsers, account])) return;

  authUsers.push(account);
  showAuth('login');
  id('loginUsername').value = typedUsername;  toast('Account created. Please sign in.');
}

function login() {
  const account = authUsers.find(a =>
    key(a.username) === key(val('loginUsername')) &&
    a.password === id('loginPassword').value
  );

  if (!account) {
    const error = id('loginError');
    error.style.display = 'block';
    error.textContent = 'Incorrect username or password.';
    return;
  }

  user = account;
  view = 'portal';
  page = 'dashboard';

  if (pendingFacility && !staff()) {
    return openBooking(pendingFacility);
  }

  pendingFacility = '';
  render();
}

function openForgotPasswordModal() {
  id('forgotModal').style.display = 'flex';
  id('resetUsername').value = val('loginUsername');
  id('resetError').style.display = 'none';
}

function closeForgotPasswordModal() {
  id('forgotModal').style.display = 'none';
}

function submitForgotPassword() {
  const account = authUsers.find(a =>
    key(a.username) === key(val('resetUsername'))
  );

  const password = id('resetNewPassword').value;

  if (!account || password.length < 8 ||
      password !== id('resetConfirmPassword').value) {
    id('resetError').textContent =
      'Check username and both passwords (minimum 8 characters).';
    id('resetError').style.display = 'block';
    return;
  }

  account.password = password;
  save('auth_users', authUsers);

  id('resetNewPassword').value = '';
  id('resetConfirmPassword').value = '';
  closeForgotPasswordModal();
  toast('Password updated.');
}

// ======================================================
// 9. MENU DAN DASHBOARD
// ======================================================

function menus() {
  const items = staff()
    ? {
        dashboard: 'Dashboard',
        bookings: 'Booking Approvals',
        facilities: 'Manage Facility',
        equipment: 'Manage Equipment',
        loans: 'Equipment Loan',
        returns: 'Returning Equipment',
        payments: 'Manage Payment'
      }
    : user?.role === 'Guest'
      ? {
          dashboard: 'Dashboard',
          facilities: 'Facilities',
          bookings: 'Facility Booking',
          loans: 'Equipment Loan',
          returns: 'Return Information',
          payments: 'Payment Records'
        }
      : {
          dashboard: 'Dashboard',
          facilities: 'Facilities',
          bookings: 'Facility Booking',
          loans: 'Equipment Loan',
          returns: 'Return Information'
        };

  return { ...items, faq: 'FAQ' };
}

function nav(p) {
  if (!user ||
      !Object.keys(menus()).includes(p) ||
      (p === 'payments' &&
       !staff() &&
       user.role !== 'Guest')) {
    return toast('Page unavailable.');
  }

  page = p;
  render();
}

function shell(content) {
  const buttons = join(Object.entries(menus()), ([p, label]) =>
    tpl('shell-2', {
      p,
      label,
      value1: p === page ? 'active' : ''
    })
  );

  return tpl('shell-1', {
    ...V(
      staff() ? 'staff-portal' : 'user-portal',
      esc(user.role.toUpperCase()),
      buttons,
      staff() ? 'STAFF MANAGEMENT PORTAL' : 'USER SELF-SERVICE PORTAL'
    ),
    name: esc(user.name),
    content
  });
}

const waiting = b => ['Pending', 'Under Review'].includes(b.status);

function dashboard() {
  const b = visible(bookings);
  const pending = b.filter(waiting);
  const count = stat('Facilities', facilities.length, '⌂', 'Facility types');

  if (staff()) {
    return T(
      'dashboard-1',
      head('Staff Operations Dashboard', 'Manage requests and inventory.'),
      stat('Booking Requests', b.length, '▣'),
      stat('Awaiting Review', pending.length, '◷'),
      stat('Equipment Units', equipment.reduce((a, e) => a + Number(e.total), 0), '⚒'),
      stat('Payment Records', payments.length, 'RM'),
      table(
        ['ID', 'Applicant', 'Facility', 'Date', 'Status'],
        pending.map(x => tpl('dashboard-2', {
          id: esc(bookingCode(x)),
          name: esc(x.name),
          facility: esc(x.facility),
          date: esc(x.date),
          value1: badge(x.status)
        }))
      ),
      table(
        ['Equipment', 'Total', 'Available', 'Storage', 'Condition'],
        equipment.map(x => tpl('dashboard-3', {
          name: esc(x.name),
          total: x.total,
          available: x.available,
          location: esc(x.location),
          value1: badge(x.condition)
        }))
      )
    );
  }

  const guest = user.role === 'Guest';

  return T(
    guest ? 'dashboard-4' : 'dashboard-6',
    head(guest ? 'Guest Service Portal' : 'My UMT Dashboard',
      'Welcome, ' + esc(user.name)),
    stat('My Bookings', b.length, '▣'),
    stat('My Loan Requests', visible(loans).length, '⇄'),
    guest ? stat('My Payments', visible(payments).length, 'RM') : count,
    guest ? count : stat('Pending Requests', pending.length, '◷'),
    table(
      guest
        ? ['Facility', 'Date', 'Status']
        : ['Facility', 'Date', 'Time', 'Status'],
      b.map(x => tpl(guest ? 'dashboard-5' : 'dashboard-7', {
        facility: esc(x.facility),
        date: esc(x.date),
        ...V(guest ? badge(x.status) : esc(x.time), badge(x.status))
      }))
    )
  );
}

// ======================================================
// 10. MANAGE FACILITIES
// ======================================================

function facilitiesPage() {
  if (staff()) {
    return T(
      'facilities-page-1',
      head('Manage Facility', 'Update facility details and condition.',
        tpl('facilities-page-2')),
      table(
        ['ID', 'Facility', 'Type', 'Location', 'Status', 'Condition', 'Action'],
        facilities.map((f, i) => {
          const condition = f[5] || 'Good';

          return tpl('facilities-page-3', {
            ...V(
              pad(i + 1),
              esc(f[0]),
              esc(f[2]),
              badge(f[3]),
              esc(f[4] || 'UMT'),
              esc(condition)
            ),
            i,
            goodSelected: condition === 'Good' ? 'selected' : '',
            damagedSelected: condition === 'Damaged' ? 'selected' : '',
            maintenanceSelected: condition === 'Under Maintenance' ? 'selected' : ''
          });
        })
      )
    );
  }

  return T(
  'facilities-page-4',
  head('Sports Facilities', 'Choose a facility to book.',
    tpl('facilities-page-5')),
  join(facilities, (f, i) => T(
    'facilities-page-6',
    thumbnail(f),
    esc(f[0]),
    esc([f[2], f[4] || 'UMT', f[5] || 'Good'].join(' | ')),
    badge(f[3]),
    i,
    good(f) ? '' : 'disabled'
  ))
);
}

function addFacility() {
  if (!staff()) return;

  const name = val('facilityName');
  const type = val('facilityType');
  const location = val('facilityLocation');
  const condition = val('facilityCondition') || 'Good';

  if (!name || !type || !location || findCourt(name)) {
    return toast('Missing details or duplicate facility.');
  }

  facilities.push([
    name, '🏟️', type,
    condition === 'Good' ? 'Available' : 'Unavailable',
    location, condition
  ]);

  update('facilities');
}

function editFacilityCondition(i, condition) {
  if (!staff() || !facilities[i] ||
      !['Good', 'Damaged', 'Under Maintenance'].includes(condition)) {
    return;
  }

  facilities[i][5] = condition;
  facilities[i][3] = condition === 'Good' ? 'Available' : 'Unavailable';
  update('facilities');
}

// ======================================================
// 11. FACILITY BOOKING
// ======================================================

function bookingForm(preferred = '') {
  const umt = user.role === 'UMT User';

  return tpl('booking-form-1', {
    name: esc(user.name),

    govSelected: user.guestCategory === 'Government Organisation'
      ? 'selected' : '',

    privateSelected: user.guestCategory === 'Private Organisation'
      ? 'selected' : '',

    categoryDisplay: umt ? 'none' : 'block',
    categoryDisabled: umt ? 'disabled' : '',
    umtDisabled: umt ? '' : 'disabled',

    value1: join(facilities, f =>
      T(
        'booking-form-2',
        preferred === f[0] ? 'selected' : '',
        esc(f[0])
      )
    )
  });
}

function openBooking(f = '') {
  if (!user || staff()) return;

  if (typeof f === 'number' || (/^\d+$/.test(f) && !findCourt(f))) {
    f = facilities[Number(f)]?.[0] || '';
  }

  pendingFacility = f;
  nav('bookings');
}

function syncBookingTimeLimits(form) {
  const { date, start, end, facility } = form.elements;
  const previousStart = start.value;
  const previousEnd = end.value;

  date.min = today();

  if (date.value && date.value < today()) {
    date.value = '';
  }

  const day = date.value || today();
  const name = facility.value;
  const limit = user.role === 'UMT User' ? 2 : 6;

  const starts = hours.slice(0, -1).filter((time, i) =>
    good(findCourt(name)) && free(name, day, time, hours[i + 1])
  );

  const options = times => join(times, t => '<option>' + t + '</option>');

  start.innerHTML = '<option value="">Select start time</option>' +
    options(starts);

  if (starts.includes(previousStart)) start.value = previousStart;

  const ends = hours.filter(time =>
    start.value &&
    time > start.value &&
    parseInt(time, 10) - parseInt(start.value, 10) <= limit &&
    free(name, day, start.value, time)
  );

  end.innerHTML = '<option value="">Select end time</option>' +
    options(ends);

  if (ends.includes(previousEnd)) end.value = previousEnd;

  const hint = id('bookingTimeHint');

  if (hint) {
    hint.style.display = 'block';
    hint.textContent = starts.length
      ? `Hourly slots. Maximum ${limit} hours per booking.`
      : 'No available slots. Choose another date or facility.';
  }
}

function submitBooking(event) {
  const d = data(event);

  if (!user || staff()) return;

  if (user.blacklistUntil && new Date(user.blacklistUntil) > new Date()) {
    return toast('Account temporarily suspended.');
  }

  if (user.role === 'UMT User') {
  d.type = 'UMT User';
} else if (user.role === 'Guest' && !d.type) {
  return toast('Please select your guest category.');
}

if (!d.type || !d.date || !good(findCourt(d.facility))) {
  return toast('Check facility, date and category.');
}

  if (!hours.includes(d.start) ||
      !hours.includes(d.end) ||
      d.start >= d.end ||
      !free(d.facility, d.date, d.start, d.end)) {
    return toast('Please choose an available time.');
  }

  const limit = user.role === 'UMT User' ? 2 : 6;

  if (parseInt(d.end, 10) - parseInt(d.start, 10) > limit) {
    return toast('Maximum ' + limit + ' hours.');
  }

  const bookingId = nextBookingId();

if (!bookingId) {
  return toast('No four-digit booking IDs available.');
}

bookings.unshift({
  ...d,
  id: bookingId,
  username: user.username,
  time: d.start + ' - ' + d.end,
  status: 'Pending'
});

  pendingFacility = '';
  update('bookings');
  toast('Booking request submitted.');
}

function bookingsPage() {
  const list = visible(bookings);

  if (staff()) {
    return T(
      'bookings-page-4',
      head('Booking Approvals'),
      table(
        ['ID', 'Applicant', 'Facility', 'Date', 'Time', 'Status', 'Action'],
        list.map(x => {
          const i = bookings.indexOf(x);

          const action = waiting(x)
  ? T('bookings-page-3', i, i)
  : x.status === 'Approved' && x.date < today()
    ? T('bookings-page-7', i, i)
    : x.status === 'Approved' && x.date === today()
      ? T('bookings-page-8', i)
      : x.status === 'Completed'
        ? 'Completed'
        : '—';

          return tpl('bookings-page-1', {
    id: esc(bookingCode(x)),
    name: esc(x.name),
    facility: esc(x.facility),
    date: esc(x.date),
    ...V(esc(x.time), badge(x.status), T('bookings-page-2', action))
        });
        })
      )
    );
  }

  return T(
    'bookings-page-5',
    head('Facility Booking', 'Submit and track booking requests.'),
    bookingForm(pendingFacility),
    table(
      ['ID', 'Facility', 'Date', 'Status', 'Action'],
      list.map(x => tpl('bookings-page-6', {
      id: esc(bookingCode(x)),
      facility: esc(x.facility),
      date: esc(x.date),
      value1: badge(x.status),
        value2: ['Pending', 'Approved'].includes(x.status)
          ? `<button class="btn danger"
              onclick="cancelBooking(${bookings.indexOf(x)})">
              Cancel Booking
            </button>`
          : '—'
      }))
    )
  );
}

function setBooking(i, status) {
  const b = bookings[i];

  if (!staff() || !b || !waiting(b) ||
      !['Approved', 'Rejected'].includes(status)) return;

  if (status === 'Approved') {
    const [start, end] = String(b.time).split(/\s*-\s*/);

    if (!good(findCourt(b.facility)) || !start || !end ||
        clash(b.facility, b.date, start, end, b)) {      return toast('Unavailable or overlapping booking.');
    }
  }

  b.status = status;

if (status === 'Approved') {
  b.approvedAt = today();
}

update('bookings');
}

function cancelBooking(i) {
  const b = bookings[i];

  if (!user || !b || !mine(b) ||
      !['Pending', 'Approved'].includes(b.status)) return;

  if (Date.parse(b.date) - Date.parse(today()) < 7 * 86400000) {
    return toast('Cancel at least 7 days in advance.');
  }

  if (confirm('Cancel this booking?')) {
    b.status = 'Cancelled';
    update('bookings');
  }
}

function markNoShow(i) {
  const b = bookings[i];

  if (!staff() || !b || b.status !== 'Approved' || b.date >= today()) {
    return;
  }

  const account = authUsers.find(a =>
    b.username ? a.username === b.username : a.name === b.name
  );

  if (!account) return toast('Account not found.');

  b.status = 'No-show';
  account.noShows = (account.noShows || 0) + 1;

  if (account.noShows >= 3) {
    account.blacklistUntil = new Date(Date.now() + 7 * 86400000).toISOString();
    account.noShows = 0;
  }

  update('bookings', 'auth_users');
}

function markBookingCompleted(i) {
  const booking = bookings[i];

  if (!staff() ||
      !booking ||
      booking.status !== 'Approved' ||
      booking.date > today()) {
    return toast('Booking cannot be completed yet.');
  }

  booking.status = 'Completed';
  booking.completedAt = today();

  createFacilityInvoice(booking);

  update('bookings', 'payments');

  toast(
    booking.type === 'UMT User'
      ? 'Booking completed. No payment required.'
      : 'Booking completed. Guest invoice generated.'
  );
}

// ======================================================
// 12. EQUIPMENT
// ======================================================

const itemFor = name => equipment.find(x => key(x.name) === key(name));

function equipmentPage() {
  const isStaff = staff();
  const sum = field => equipment.reduce((n, x) => n + Number(x[field]), 0);

  return T(
    'equipment-page-3',
    head('Equipment Inventory', 'Check stock and storage.',
      isStaff ? tpl('equipment-page-4') : ''),
    stat('Equipment Types', equipment.length, '⚒'),
    stat('Total Units', sum('total'), '▤'),
    stat('Available Units', sum('available'), '✓'),
    stat('Storage Areas', new Set(equipment.map(x => x.location)).size, '⌂'),
    table(
      ['ID', 'Equipment', 'Category', 'Total', 'Available', 'Location',
        'Condition', ...(isStaff ? ['Action'] : [])],
      equipment.map((x, i) => tpl('equipment-page-1', {
        id: esc(x.id),
        name: esc(x.name),
        category: esc(x.category),
        total: x.total,
        available: x.available,
        location: esc(x.location),
        value1: badge(x.condition || 'Good'),
        value2: isStaff ? tpl('equipment-page-2', { i }) : ''
      }))
    )
  );
}

function addEquipment() {
  if (!staff()) return;

  const name = prompt('Equipment name:')?.trim();

  if (!name || itemFor(name)) {
    return toast('Enter a unique equipment name.');
  }

  const total = Number(prompt('Total stock:', '10'));
  const location = prompt('Location:', 'Store 1');
  const brand = prompt('Brand:');
  const price = Number(prompt('Price (RM):'));
  const specs = prompt('Specifications:');

  if (!Number.isInteger(total) || total < 0 || !location ||
      !brand || !specs || !Number.isFinite(price) || price <= 0) {
    return toast('Invalid equipment data.');
  }

  equipment.push({
    id: uid('EQ'),
    name,
    category: 'Sports equipment',
    brand,
    price,
    specs,
    total,
    available: total,
    location,
    condition: 'Good'
  });

  update('equipment');
}

function editAvailable(i) {
  const item = equipment[i];
  if (!staff() || !item) return;

  const borrowed = loans
    .filter(loan =>
      loan.status === 'Approved' && itemFor(loan.item) === item
    )
    .reduce((sum, loan) => sum + remaining(loan), 0);

  const max = Number(item.total) - borrowed;

  if (!Number.isSafeInteger(max) || max < 0) {
    return toast('Check total stock and active loans first.');
  }

  const box = document.createElement('dialog');
  box.id = 'stockBox';
  box.setAttribute('aria-labelledby', 'availableTitle');

  box.innerHTML = `
    <form novalidate>
      <header>
        <div>
          <h2 id="availableTitle">Edit Available Stock</h2>
          <div class="stock-item">
            ${esc(item.name)} · ${esc(item.location)}
          </div>
        </div>
        <strong class="stock-id">${esc(item.id)}</strong>
      </header>

      <div>
        <label for="availableQty">Available units</label>
        <input id="availableQty" type="text" inputmode="numeric"
          value="${esc(item.available)}" autocomplete="off"
          style="display:block;width:100%;margin:8px 0;font-size:16px"
          aria-describedby="availableHint availableError">

        <div class="stock-item" id="availableHint">
          Enter 0 to ${max}. Total stock stays at ${esc(item.total)}.
        </div>
        <p class="stock-error" id="availableError" role="alert"></p>
      </div>

      <footer>
        <button type="button" class="btn secondary">Cancel</button>
        <button type="submit" class="btn">Save Changes</button>
      </footer>
    </form>
  `;

  document.body.append(box);

  const input = box.querySelector('#availableQty');
  const error = box.querySelector('#availableError');

  box.querySelector('[type="button"]').onclick = () => box.close();
  box.onclose = () => box.remove();
  input.oninput = () => { error.textContent = ''; };

  box.querySelector('form').onsubmit = event => {
    event.preventDefault();
    if (!staff() || equipment[i] !== item) return;

    const raw = input.value.trim();
    const n = Number(raw);

    if (!/^\d+$/.test(raw) || !Number.isSafeInteger(n) || n > max) {
      error.textContent = `Enter a whole number from 0 to ${max}.`;
      input.focus();
      return;
    }

    const previous = item.available;
    item.available = n;

    if (!save('equipment', equipment)) {
      item.available = previous;
      error.textContent = 'Could not save. Check browser storage.';
      return;
    }

    box.close();
    render();
  };

  box.showModal();
  input.select();
}

function editStock(i) {
  const item = equipment[i];
  if (!staff() || !item) return;

  const borrowed = loans
    .filter(l => l.status === 'Approved' && itemFor(l.item) === item)
    .reduce((sum, l) => sum + remaining(l), 0);

  const box = document.createElement('dialog');
  box.id = 'stockBox';
  box.setAttribute('aria-labelledby', 'eqEditTitle');

  box.innerHTML = `
    <form>
      <header>
        <div>
          <h2 id="eqEditTitle">Edit Equipment</h2>
          <div class="stock-item">${esc(item.name)}</div>
        </div>
        <strong class="stock-id">${esc(item.id)}</strong>
      </header>

      <div class="form-grid">
        <div class="field">
          <label for="eqCategory">Category</label>
          <input id="eqCategory" name="category" readonly
            value="${esc(item.category)}">
        </div>

        <div class="field">
          <label for="eqLocation">Location</label>
          <input id="eqLocation" name="location" required
            value="${esc(item.location)}">
        </div>

        <div class="field">
          <label for="eqTotal">Total units</label>
          <input id="eqTotal" name="total" type="number"
            min="${borrowed}" step="1" required
            value="${esc(item.total)}">
        </div>

        <div class="field">
          <label for="eqAvailable">Available units</label>
          <input id="eqAvailable" name="available" type="number"
            min="0" step="1" required value="${esc(item.available)}">
        </div>

        <div class="field full">
          <label for="eqCondition">Condition</label>
          <select id="eqCondition" name="condition" required>
          <option value="" disabled>Select condition</option>
          <option value="Good">Good</option>
          <option value="Maintenance">Under Maintenance</option>
          <option value="Damaged">Damaged</option>
    </select>
          <small id="eqHint" class="stock-item"></small>
        </div>
      </div>

      <p class="stock-error" role="alert"></p>

      <footer>
        <button type="button" class="btn secondary">Cancel</button>
        <button type="submit" class="btn">Save Changes</button>
      </footer>
    </form>
  `;

  document.body.append(box);

  const form = box.querySelector('form');
  const f = form.elements;
  const error = box.querySelector('.stock-error');
  const hint = box.querySelector('#eqHint');

  f.condition.value = item.condition || 'Good';

if (!f.condition.value) {
  f.condition.value = '';
}

  let previousAvailable = f.available.value;

  function syncCondition() {
    const blocked = ['Maintenance', 'Damaged'].includes(f.condition.value);

    if (blocked && !f.available.readOnly) {
      previousAvailable = f.available.value;
      f.available.value = '0';
    } else if (!blocked && f.available.readOnly) {
      f.available.value = previousAvailable;
    }

    f.available.readOnly = blocked;
    error.textContent = '';

    hint.textContent = blocked
        ? 'No units can be borrowed in this condition.'
        : `${borrowed} units currently on loan.`;
  }

  f.condition.onchange = syncCondition;
  form.oninput = () => { error.textContent = ''; };
  box.querySelector('[type="button"]').onclick = () => box.close();
  box.onclose = () => box.remove();

  form.onsubmit = event => {
    event.preventDefault();
    if (!staff() || equipment[i] !== item) return;

    const category = item.category;
    const location = f.location.value.trim();
    const total = f.total.valueAsNumber;
    const available = f.available.valueAsNumber;
    const condition = f.condition.value;

    if (!category || !location) {
      error.textContent = 'Enter a category and location.';
      return;
    }

    if (!Number.isSafeInteger(total) || total < borrowed) {
      error.textContent = `Total must be at least ${borrowed}.`;
      return;
    }

    const max = total - borrowed;

    if (!Number.isSafeInteger(available) ||
        available < 0 || available > max) {
      error.textContent =
        `Available must be between 0 and ${max}. ` +
        `${borrowed} units are on loan.`;
      return;
    }

    const changed = {
      ...item, category, location, total, available, condition
    };

    const next = equipment.slice();
    next[i] = changed;

    if (!save('equipment', next)) {
      error.textContent = 'Could not save. Check browser storage.';
      return;
    }

    Object.assign(item, changed);
    box.close();
    render();
    toast('Equipment updated.');
  };

  syncCondition();
  box.showModal();
}

// ======================================================
// 13. EQUIPMENT LOAN
// ======================================================

function loansPage() {
  return T(
    'loans-page-1',
    head(staff() ? 'Manage Equipment Loans' : 'Equipment Loan',
      'Request and monitor equipment loans.'),
    staff() ? '' : tpl('loans-page-2', {
      name: esc(user.name),
      minDate: today(),
      value1: join(equipment, item =>
        tpl('loans-page-3', { name: esc(item.name) })
      )
    }),
    table(
      ['Loan ID', 'Applicant', 'Equipment', 'Quantity', 'Due', 'Status', 'Action'],
      visible(loans).map(loan => {
        const i = loans.indexOf(loan);

        return tpl('loans-page-4', {
          id: esc(loan.id),
          name: esc(loan.name),
          item: esc(loan.item),
          qty: loan.qty,
          due: esc(loan.due),
          value1: badge(loan.status),
          value2: staff() && loan.status === 'Pending'
            ? T('loans-page-5', i, i)
            : '—'
        });
      })
    )
  );
}

function submitLoan(event) {
  const d = data(event);
  const qty = Number(d.qty);
  const item = itemFor(d.item);

  if (!user || staff() || !item ||
      !Number.isInteger(qty) ||
      qty < 1 ||
      qty > item.available ||
      !d.due ||
      d.due < today()) {
    return toast('Check quantity, stock and due date.');
  }

  loans.unshift({
    ...d,
    id: uid('LN'),
    username: user.username,
    userType: user.role,
    qty,
    returnedQty: 0,
    issuedDate: '',
    status: 'Pending'
  });

  update('loans');

  toast('Loan request submitted.');
}

function approveLoan(i) {
  const loan = loans[i];

  if (!staff() || loan?.status !== 'Pending') return;

  const item = itemFor(loan.item);

  if (!item || loan.qty > item.available || loan.qty <= 0) {
    return toast('Insufficient stock.');
  }

  item.available -= loan.qty;

  loan.status = 'Approved';
  loan.issuedDate = today();

  update('loans', 'equipment');
}

// ======================================================
// 14. RETURN DAN REPLACEMENT
// ======================================================

const remaining = loan => loan.qty - (loan.returnedQty || 0);

const needsReplacement = record =>
  record.condition === 'Lost' &&
  !replacements.some(x => x.returnId === record.id);

function returnsPage() {
  if (!staff()) {
    return T(
      'returns-page-1',
      head('Return Information', 'Return borrowed items to Sport Centre staff.'),
      table(
        ['Loan ID', 'Equipment', 'Quantity', 'Due', 'Status'],
        visible(loans).map(loan => tpl('returns-page-2', {
          id: esc(loan.id),
          item: esc(loan.item),
          qty: loan.qty,
          due: esc(loan.due),
          value1: badge(loan.status)
        }))
      )
    );
  }

  const lost = returns.filter(needsReplacement);

  return T(
    'returns-page-3',
    head('Returning Equipment', 'Record returns and inspect equipment.'),
    join(
      loans.filter(loan => loan.status === 'Approved' && remaining(loan) > 0),
      loan => tpl('returns-page-4', {
        id: esc(loan.id),
        name: esc(loan.name),
        item: esc(loan.item),
        remaining: remaining(loan)
      })
    ),
    table(
      ['ID', 'Borrower', 'Equipment', 'Quantity', 'Condition', 'Notes', 'Action'],
      returns.map(r => tpl('returns-page-5', {
        id: esc(r.id),
        name: esc(r.name),
        item: esc(r.item),
        qty: r.qty,
        value1: badge(r.condition),
        value2: esc(r.notes || '—'),
        value3: needsReplacement(r)
          ? 'Replacement required'
          : r.condition === 'Lost'
            ? 'Replacement received'
            : r.condition === 'Damaged'
              ? 'Disposal pending'
              : 'Inventory updated'
      }))
    ),
    lost.length
      ? T('returns-page-6', join(lost, r =>
          `<option value="${esc(r.id)}">
            ${esc(r.id)} | ${esc(r.item)} | ${r.qty}
          </option>`
        ))
      : ''
  );
}

function submitReturn(event) {
  const d = data(event);
  const loan = loans.find(x => x.id === d.loanId);
  const qty = Number(d.qty);

  if (!staff() || loan?.status !== 'Approved' ||
      !Number.isInteger(qty) || qty < 1 || qty > remaining(loan) ||
      !['Good', 'Damaged', 'Lost'].includes(d.condition)) {
    return toast('Check return details.');
  }

  const item = itemFor(loan.item);
  if (!item) return toast('Equipment not found.');

  returns.unshift({
     ...d,
    originalSpec: d.condition === 'Lost' ? replacementDetails({ item: loan.item, qty }) : null,
    id: uid('RT'),
    id: uid('RT'),
    name: loan.name,
    item: loan.item,
    qty,
    inventoryAdjusted: true
  });

  loan.returnedQty = Number(loan.returnedQty || 0) + qty;

  if (d.condition === 'Good' &&
    !['Maintenance', 'Damaged'].includes(item.condition)) {
  item.available += qty;
}

if (d.condition === 'Lost') {
  item.total -= qty;
}

if (remaining(loan) === 0) {
  loan.returnedAt = today();
  loan.status = 'Returned';
}

update('loans', 'returns', 'equipment');

}

function replacementDetails(record) {
  const item = itemFor(record.item);

  if (item) {
    return {
      name: item.name,
      category: item.category,
      brand: item.brand,
      qty: record.qty,
      specs: item.specs || item.specifications || ''
    };
  }
}

function replacementCase(id) {
  const r = returns.find(x => x.id === id && needsReplacement(x));
  if (!staff() || !r) return null;

  const item = itemFor(r.item);
  const spec = r.originalSpec || replacementDetails(r);
  const qty = Number(r.qty);

  if (!item || !spec || !Number.isSafeInteger(qty) || qty < 1 ||
      ![spec.name, spec.category, spec.brand, spec.specs].every(key)) {
    return null;
  }

  const details = { ...spec, qty };
  return { r, item, details, stamp: JSON.stringify([id, item.id, details]) };
}

function onLostEquipmentChange(select) {
  const form = select.form;
  const panel = form.querySelector('#originalSpec');
  const error = form.querySelector('#replacementError');
  const check = form.elements.verified;
  const entry = replacementCase(select.value);

  check.checked = false;
  check.disabled = !entry;
  form.querySelector('.btn').disabled = true;
  form.checkedSpec = entry?.stamp;
  panel.hidden = !entry;
  error.hidden = !select.value || !!entry;
  error.textContent = error.hidden ? '' :
    'Record unavailable or incomplete. Check the original equipment details.';

  panel.querySelectorAll('[data-spec]').forEach(el => {
    el.textContent = entry?.details[el.dataset.spec] ?? '';
  });
}

function submitReplacement(event) {
  const d = data(event);
  const form = event.target;
  const entry = replacementCase(d.returnId);

  if (!entry || entry.stamp !== form.checkedSpec) {
    onLostEquipmentChange(form.elements.returnId);
    return toast('Check the selected record again.');
  }

  if (d.verified !== 'yes') {
    return toast('Verify the replacement first.');
  }

  const { r, item, details } = entry;
  item.total += details.qty;

  if (!['Maintenance', 'Damaged'].includes(item.condition)) {
    item.available += details.qty;
  }

  replacements.unshift({
    ...details,
    id: uid('RP'),
    returnId: r.id,
    borrower: r.name,
    item: r.item,
    verifiedBy: user.username || user.name,
    verifiedAt: new Date().toISOString(),
    status: 'Verified'
  });

  update('equipment', 'replacements');
  toast('Replacement verified and stock updated.');
}

// ======================================================
// 15. PAYMENT RECORDS AND SIMULATED ONLINE PAYMENT
// ======================================================

function paymentsPage() {

  if (!staff() && user?.role !== 'Guest') {
    return T(
      'payments-page-4',
      head('Payment Records'),
      '',
      '',
      '<div class="notice">Equipment loans are free for everyone. UMT staff and students are also exempt from facility rental charges. No payment record is required.</div>'
    );
  }

  const rates = T(
    'payments-page-1',
    table(
      [
        'Facility Category',
        'Non-Government / Private',
        'Government'
      ],
      [
        ['Indoor Badminton (5 Courts)', 'RM100/hour', 'RM80/hour'],
        ['Indoor Netball, Futsal, Volleyball', 'RM100/hour', 'RM80/hour'],
        ['Indoor Ping Pong and Squash', 'RM20/hour', 'RM15/hour'],
        ['Outdoor Courts and Lawn Bowls', 'RM20/hour', 'RM15/hour'],
        ['Football Field (3-hour session)', 'RM300', 'RM250'],
        ['Athletics Track (3-hour session)', 'RM250', 'RM200'],
        ['Swimming Pool (2-hour session)', 'RM6/person', 'RM5/person']
      ].map(([name, privateRate, governmentRate]) =>
        T(
          'payments-page-2',
          name,
          privateRate,
          governmentRate
        )
      )
    )
  );

const list = visible(payments).filter(p =>
  p.sourceType !== 'Equipment Rental' || p.status === 'Paid'
);

  return tpl('payments-page-4', {
    staffForm: '',

    ...V(
      head(
        staff()
          ? 'Manage Payment Records'
          : 'My Payment Records'
      ),

      user.role === 'Guest' ? rates : '',

      staff()
        ? 'All Guest Rental Payments'
        : 'My Rental Payments',

      table(
        [
          'Payment ID',
          'Applicant',
          'Rental Details',
          'Amount (RM)',
          'Date',
          'Status',
          'Action'
        ],

        list.map(p => {
          const i = payments.indexOf(p);

          const action =
            p.status === 'Awaiting Rate' && staff()
              ? T('payments-page-6', i)

              : p.status === 'Pending' && !staff()
                ? T('payments-page-7', i)

                : p.status === 'Paid'
                  ? T('payments-page-8', i)

                  : '—';

          return tpl('payments-page-5', {
            id: esc(p.id),
            name: esc(p.name),
            purpose: esc(p.purpose),

            value1: p.amount == null
              ? 'Awaiting rate confirmation'
              : 'RM ' + Number(p.amount).toFixed(2),

            date: esc(p.date),
            value2: badge(p.status),
            value3: action
          });
        })
      )
    )
  });
}


// STAFF SETS THE APPROVED RENTAL AMOUNT

function setInvoiceAmount(i) {
  const payment = payments[i];

  if (!staff() ||
      !payment ||
      payment.status !== 'Awaiting Rate') {
    return;
  }

  const input = prompt(
    'Enter the UMT-approved rental amount (RM):'
  );

  if (input === null) return;

  const amount = Number(input);

  if (!Number.isFinite(amount) || amount <= 0) {
    return toast('Enter a valid amount.');
  }

  payment.amount = Number(amount.toFixed(2));
  payment.status = 'Pending';

  update('payments');

  toast('Rental amount saved. Guest can now pay.');
}


// SIMULATED ONLINE PAYMENT

function payNow(i) {
  const payment = payments[i];

  if (!user ||
      user.role !== 'Guest' ||
      !payment ||
      !mine(payment) ||
      payment.status !== 'Pending' ||
      !Number.isFinite(Number(payment.amount)) ||
      Number(payment.amount) <= 0) {
    return toast('This payment is not available.');
  }

  if (id('paymentBox')) return;

  const amount = Number(payment.amount);
  const box = document.createElement('dialog');

  box.id = 'paymentBox';
  box.setAttribute('aria-labelledby', 'paymentTitle');
  box.setAttribute('aria-describedby', 'paymentNote');

  box.innerHTML = `
    <div class="pay-content">
      <h2 id="paymentTitle">Confirm Payment</h2>
      <p class="pay-details">${esc(payment.purpose)}</p>

      <div class="pay-amount">
        <span>Amount to pay</span>
        <strong>RM ${amount.toFixed(2)}</strong>
      </div>

      <div class="pay-method">
        <span>Payment method</span>
        <strong>FPX Online Banking (Demo)</strong>
      </div>

      <p id="paymentNote">
        This is a simulated payment. No real money will be deducted.
      </p>

      <p class="pay-error" role="alert"></p>

      <div class="pay-actions">
        <button type="button" class="btn secondary" id="cancelPay">
          Cancel
        </button>
        <button type="button" class="btn" id="confirmPay">
          Confirm Payment
        </button>
      </div>
    </div>
  `;

  document.body.append(box);

  const cancel = box.querySelector('#cancelPay');
  const confirmBtn = box.querySelector('#confirmPay');
  const error = box.querySelector('.pay-error');

  cancel.onclick = () => box.close();
  box.onclose = () => box.remove();

  confirmBtn.onclick = () => {
    if (user?.role !== 'Guest' ||
        payments[i] !== payment ||
        !mine(payment) ||
        payment.status !== 'Pending' ||
        Number(payment.amount) !== amount) {
      box.close();
      return toast('Payment details changed. Please check again.');
    }

    confirmBtn.disabled = true;

    const paid = {
      ...payment,
      status: 'Paid',
      method: 'FPX Online Banking (Demo)',
      paidAt: today(),
      receiptNo: uid('RCT')
    };

    const next = payments.slice();
    next[i] = paid;

    if (!save('payments', next)) {
      error.textContent = 'Could not save payment. Please try again.';
      confirmBtn.disabled = false;
      return;
    }

    payments[i] = paid;
    box.close();
    render();
    toast('Simulated payment successful.');
    viewReceipt(i);
  };

  box.showModal();
}


// DIGITAL RECEIPT

function viewReceipt(i) {
  const p = payments[i];

  if (!p ||
      p.status !== 'Paid' ||
      (!staff() && !mine(p))) {
    return;
  }

  const w = window.open('', '_blank');

  const receiptHtml = `
    <!doctype html>
    <html>
    <head>
      <title>UMT Digital Receipt</title>

      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 680px;
          margin: 40px auto;
          padding: 24px;
          color: #18324b;
        }

        .receipt {
          border: 1px solid #d8e0e8;
          border-radius: 12px;
          padding: 28px;
        }

        h2, p {
          text-align: center;
        }

        .row {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          padding: 10px 0;
          border-bottom: 1px solid #edf1f5;
        }

        .total {
          font-size: 22px;
          font-weight: bold;
        }

        .note {
          background: #fff7df;
          padding: 12px;
          margin-top: 20px;
          font-size: 13px;
        }

        button {
          margin-top: 20px;
          padding: 10px 18px;
          background: #147d91;
          color: white;
          border: 0;
          cursor: pointer;
        }

        @media print {
          button {
            display: none;
          }
        }
      </style>
    </head>

    <body>
      <div class="receipt">

        <h2>UNIVERSITI MALAYSIA TERENGGANU</h2>

        <p>SPORT CENTRE MANAGEMENT SYSTEM</p>

        <p>DIGITAL PAYMENT RECEIPT</p>

        <hr>

        <div class="row">
          <span>Receipt No.</span>
          <strong>${esc(p.receiptNo || p.id)}</strong>
        </div>

        <div class="row">
          <span>Payment ID</span>
          <strong>${esc(p.id)}</strong>
        </div>

        <div class="row">
          <span>Applicant</span>
          <strong>${esc(p.name)}</strong>
        </div>

        <div class="row">
          <span>Description</span>
          <strong>${esc(p.purpose)}</strong>
        </div>

        <div class="row">
          <span>Payment Method</span>
          <strong>${esc(p.method)}</strong>
        </div>

        <div class="row">
          <span>Payment Date</span>
          <strong>${esc(p.paidAt)}</strong>
        </div>

        <div class="row total">
          <span>Amount Paid</span>
          <strong>RM ${Number(p.amount).toFixed(2)}</strong>
        </div>

        <div class="row">
          <span>Status</span>
          <strong>PAID</strong>
        </div>

        <div class="note">
          This is a simulated receipt for assignment
          demonstration only. No real payment was processed.
        </div>

        <div style="display:flex; justify-content:space-between;
            gap:12px; flex-wrap:wrap;">

        <button type="button" onclick="window.close()"
         style="background:white; color:#142b4a;
           border:1px solid #cbd5e1; border-radius:8px;">
        ← Back to Payments
        </button>

        <button type="button" onclick="window.print()"
        style="border-radius:8px;">
        Print / Save as PDF
        </button>

</div>
        </div>

      </div>
    </body>
    </html>
  `;

  if (w) {
    w.document.open();
    w.document.write(receiptHtml);
    w.document.close();
  } else {
    alert(
      'Payment successful. Receipt No: ' +
      (p.receiptNo || p.id)
    );
  }
}
// ======================================================
// 16. FAQ ENGLISH DAN BAHASA MELAYU
// ======================================================

function changeLanguage(value) {
  lang = value;
  nav('faq');
}

function faqPage() {
  const en = lang === 'en';

  const questions = en ? [
    ['How do I book?', 'Choose a facility, date and time. Submit the booking form.'],
    ['When is it confirmed?', 'Only after staff approval.'],
    ['Can I cancel?', 'Cancel at least 7 days in advance.'],
    ['How do I borrow equipment?', 'Select Equipment Loan, quantity and due date.'],
    ['What if equipment is damaged?', 'Return it to staff for inspection.'],
    ['What if equipment is lost?', 'Provide a matching replacement for staff verification.'],
    ['How do I pay?', 'After the programme is completed, open Payment Records and use Pay Now to complete the simulated online payment. A digital receipt will be generated.']  
  ]:[

    ['Bagaimana nak tempah?', 'Pilih fasiliti, tarikh dan masa. Hantar borang tempahan.'],
    ['Bila tempahan disahkan?', 'Selepas kelulusan staf sukan.'],
    ['Boleh batalkan tempahan?', 'Batalkan sekurang-kurangnya 7 hari sebelum tarikh tempahan.'],
    ['Cara pinjam peralatan?', 'Pilih Equipment Loan, kuantiti dan tarikh pulang.'],
    ['Jika peralatan rosak?', 'Pulangkan kepada staf untuk pemeriksaan.'],
    ['Jika peralatan hilang?', 'Sediakan pengganti yang sama untuk semakan staf.'],
    ['Bagaimana nak bayar?', 'Selepas program selesai, buka Payment Records dan tekan Pay Now untuk membuat simulasi pembayaran online. Resit digital akan dijana selepas pembayaran berjaya.']  ];

  return T(
    'faq-page-1',
    head(en ? 'Frequently Asked Questions' : 'Soalan Lazim'),
    en ? 'selected' : '',
    en ? '' : 'selected',
    join(questions, ([question, answer]) =>
      T('faq-page-2', question, answer)
    )
  );
}

// ======================================================
// 17. PAPAR HALAMAN DAN MULAKAN SISTEM
// ======================================================

const routes = {
  dashboard,
  facilities: facilitiesPage,
  bookings: bookingsPage,
  equipment: equipmentPage,
  loans: loansPage,
  returns: returnsPage,
  payments: paymentsPage,
  faq: faqPage
};

function render() {
  const root = id('root');
  if (!root) return;

  root.classList.remove('loading-screen');

  if (!user) {
    if (view === 'home') {
      root.innerHTML = homePage();
      setupHome();
    } else {
      const authContent = tpl(
        authMode === 'register' ? 'render-1' : 'render-2'
      );

      root.innerHTML = tpl('render-3', { authContent });
    }

    return;
  }

  if (!Object.keys(menus()).includes(page)) {
    page = 'dashboard';
  }

  root.innerHTML = shell(routes[page]());

  const form = $('form[onsubmit*="submitBooking"]');

  if (form) {
    if (pendingFacility && findCourt(pendingFacility)) {
      form.elements.facility.value = pendingFacility;
    }

    pendingFacility = '';

    form.elements.date.value =
      previewDay < today() ? today() : previewDay;

    form.elements.facility.onchange = () =>
      syncBookingTimeLimits(form);

    form.onreset = () =>
      setTimeout(() => syncBookingTimeLimits(form), 0);

    syncBookingTimeLimits(form);
  }

  const due = $('input[name="due"]');
  if (due) due.min = today();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', render);
} else {
  render();
}

function addPasswordEyes() {
  document.querySelectorAll('input[type="password"]').forEach(input => {

    if (input.parentElement.classList.contains('password-wrap')) {
      return;
    }

    const wrap = document.createElement('div');
    wrap.className = 'password-wrap';

    input.before(wrap);
    wrap.append(input);

    const btn = document.createElement('button');

    btn.type = 'button';
    btn.className = 'password-eye';
    btn.setAttribute('aria-controls', input.id);
    btn.setAttribute('aria-label', 'Show password');
    btn.setAttribute('aria-pressed', 'false');

    btn.innerHTML = `
      <svg width="21" height="21"
           viewBox="0 0 24 24"
           fill="none"
           stroke="currentColor"
           stroke-width="1.8"
           stroke-linecap="round"
           stroke-linejoin="round"
           aria-hidden="true">

        <path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/>
        <circle cx="12" cy="12" r="3"/>
        <path class="eye-slash" d="M4 20L20 4"/>

      </svg>
    `;

    btn.onclick = () => {
      const show = input.type === 'password';

      input.type = show ? 'text' : 'password';
      btn.setAttribute('aria-pressed', String(show));
    };

    wrap.append(btn);
  });
}

addPasswordEyes();

new MutationObserver(addPasswordEyes).observe(
  document.getElementById('root'),
  { childList: true }
);