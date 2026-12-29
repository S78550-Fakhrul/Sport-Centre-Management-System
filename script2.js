// ==========================================
// UMT SPORT CENTRE MANAGEMENT SYSTEM
// JavaScript
// ==========================================

const $ = s => document.querySelector(s);

// Ambil templat HTML dari index.html dan isi ruang {{nama}}
const tpl = (id, data = {}) =>
    document.getElementById(id).innerHTML.replace(
        /\{\{(\w+)\}\}/g,
        (_, key) => String(data[key])
    );

const get = (k, d) =>
    JSON.parse(localStorage.getItem('umt_' + k) || JSON.stringify(d));

const save = (k, v) =>
    localStorage.setItem('umt_' + k, JSON.stringify(v));

let user = null;
let page = 'dashboard';
let lang = 'en';
let view = 'home';
let authMode = 'login';

let availabilityOpen = true;
let availabilityFilter = 'all';
let pendingFacility = '';

function changeLanguage(value) {
    lang = value;
    page = 'faq';
    render();
}
// ==========================================
// USER ACCOUNTS
// ==========================================

let authUsers = get('auth_users', []);

if (!authUsers.some(x => x.username === 'staff')) {
    authUsers.push({
        username: 'staff',
        password: 'Staff@123',
        name: 'Sport Centre Staff',
        role: 'Sport Staff'
    });

    save('auth_users', authUsers);
}

// ==========================================
// SYSTEM DATA
// ==========================================

let bookings = get('bookings', [
    {
        id: 'BK-1001',
        name: 'Aiman Hakim',
        facility: 'Badminton Court',
        date: '2026-12-17',
        time: '10:00 - 12:00',
        type: 'UMT User',
        status: 'Approved'
    },
    {
        id: 'BK-1002',
        name: 'Chong Wei',
        facility: 'Basketball Court',
        date: '2026-12-18',
        time: '14:00 - 16:00',
        type: 'UMT User',
        status: 'Pending'
    },
    {
        id: 'BK-1003',
        name: 'Terengganu Sports Club',
        facility: 'Multipurpose Hall',
        date: '2026-12-20',
        time: '09:00 - 13:00',
        type: 'Guest',
        status: 'Under Review'
    }
]);


let equipment = get('equipment', [
    {
        id: 'EQ-001',
        name: 'Badminton Racket',
        category: 'Racket',
        brand: 'Yonex',
        price: 150,
        specs: 'Aluminium frame',
        total: 30,
        available: 18,
        location: 'Store 1',
        condition: 'Good'
    },
    {
        id: 'EQ-002',
        name: 'Basketball',
        category: 'Ball',
        brand: 'Molten',
        price: 100,
        specs: 'Size 7, synthetic leather',
        total: 20,
        available: 12,
        location: 'Store 2',
        condition: 'Good'
    },
    {
        id: 'EQ-003',
        name: 'Football',
        category: 'Ball',
        brand: 'Adidas',
        price: 80,
        specs: 'Size 5, synthetic leather',
        total: 25,
        available: 20,
        location: 'Store 3',
        condition: 'Good'
    },
    {
        id: 'EQ-004',
        name: 'Netball',
        category: 'Ball',
        brand: 'Gilbert',
        price: 90,
        specs: 'Size 5, rubber material',
        total: 15,
        available: 9,
        location: 'Store 2',
        condition: 'Good'
    }
]);

// Update existing equipment records with new information
equipment.forEach(e => {

    if (e.id === 'EQ-001') {
        e.brand = e.brand || 'Yonex';
        e.price = e.price || 150;
        e.specs = e.specs || 'Aluminium frame';
    }

    if (e.id === 'EQ-002') {
        e.brand = e.brand || 'Molten';
        e.price = e.price || 100;
        e.specs = e.specs || 'Size 7, synthetic leather';
    }

    if (e.id === 'EQ-003') {
        e.brand = e.brand || 'Adidas';
        e.price = e.price || 80;
        e.specs = e.specs || 'Size 5, synthetic leather';
    }

    if (e.id === 'EQ-004') {
        e.brand = e.brand || 'Gilbert';
        e.price = e.price || 90;
        e.specs = e.specs || 'Size 5, rubber material';
    }

});

save('equipment', equipment);


let loans = get('loans', [
    {
        id: 'LN-201',
        name: 'Aiman Hakim',
        item: 'Badminton Racket',
        qty: 2,
        due: '2026-12-18',
        status: 'Approved'
    },
    {
        id: 'LN-202',
        name: 'Nur Izzah',
        item: 'Basketball',
        qty: 1,
        due: '2026-12-16',
        status: 'Pending'
    }
    
]);
// Track returned quantity for each loan
loans.forEach(l => {
    if (typeof l.returnedQty !== 'number') {
        l.returnedQty = 0;
    }
});

save('loans', loans);

let payments = get('payments', [
    {
        id: 'PY-301',
        name: 'Terengganu Sports Club',
        purpose: 'Facility rental',
        amount: 350,
        date: '2026-12-10',
        status: 'Paid'
    },
    {
        id: 'PY-302',
        name: 'Private Organisation',
        purpose: 'Multipurpose Hall',
        amount: 500,
        date: '2026-12-12',
        status: 'Pending'
    }
]);

let returns = get('returns', []);
// Adjust old lost records that were recorded before inventory tracking
returns.forEach(r => {

    if (r.condition === 'Lost' && !r.inventoryAdjusted) {

        let item = equipment.find(e => e.name === r.item);

        if (item) {
            item.total -= r.qty;
        }

        r.inventoryAdjusted = true;
    }

});

save('returns', returns);
save('equipment', equipment);

let replacements = get('replacements', []);

let facilities = get('facilities', [
    ['Badminton Court', '🏸', 'Indoor court', 'Available'],
    ['Swimming Pool', '🏊', 'Aquatic facility', 'Available'],
    ['Football Field', '⚽', 'Outdoor field', 'Available'],
    ['Basketball Court', '🏀', 'Outdoor court', 'Available'],
    ['Netball Court', '🥅', 'Outdoor court', 'Available'],
    ['Multipurpose Hall', '🏟️', 'Indoor event space', 'Available'],
    ['Tennis Court', '🎾', 'Outdoor court', 'Available'],
    ['Squash Court', '🎾', 'Indoor court', 'Available'],
    ['Gymnasium', '🏋️', 'Fitness facility', 'Available']
]);


// ==========================================
// GENERAL FUNCTIONS
// ==========================================

function toast(msg) {
    let n = document.createElement('div');
    n.className = 'toast';
    n.textContent = msg;
    document.body.append(n);

    setTimeout(() => n.remove(), 2600);
}

function badge(s) {
    return tpl('tpl-badge-1', {
        value1: s.toLowerCase().replaceAll(' ', '-'),
        s: s
    });
}

function table(headers, rows) {
    return tpl('tpl-table-1', {
        value1: headers.map(h => tpl('tpl-table-2', {
        h: h
    })).join(''),
        value2: rows.length
                    ? rows.join('')
                    : tpl('tpl-table-3', {
        length: headers.length
    })
    });
}

function head(title, sub, button = '') {
    return tpl('tpl-head-1', {
        title: title,
        sub: sub,
        button: button
    });
}

function stat(label, value, ico, desc) {
    return tpl('tpl-stat-1', {
        label: label,
        ico: ico,
        value1: value,
        desc: desc
    });
}

// ==========================================
// LOGIN AND REGISTRATION
// ==========================================


function login() {
    const username = $('#loginUsername').value.trim().toLowerCase();
    const password = $('#loginPassword').value;

    const errEl = document.getElementById('loginError');

    if (errEl) {
        errEl.classList.remove('login-error--success');
        errEl.style.display = 'none';
        errEl.textContent = '';
    }

    // Refresh account list from localStorage before checking login
    authUsers = get('auth_users', []);

    const account = authUsers.find(
        x => String(x.username || '').trim().toLowerCase() === username &&
             String(x.password || '') === password
    );

    
    if (!account) {
        const registeredAccount = authUsers.find(
            x => String(x.username || '').trim().toLowerCase() === username
        );

        if (errEl) {
            if (!registeredAccount) {
                errEl.textContent = 'This account is not registered. Please create an account first.';
            } else {
                errEl.textContent = 'Wrong password. Please try again.';
            }

            errEl.style.display = 'block';
        }

        toast(
            !registeredAccount
                ? 'Account is not registered'
                : 'Incorrect password'
        );

        return;
    }


    user = {
        name: account.name,
        role: account.role,
        username: account.username
    };

    page = 'dashboard';
    view = 'portal';

    render();

    const savedFacility =
        pendingFacility || sessionStorage.getItem('umt_pending_facility');

    if (savedFacility && user.role !== 'Sport Staff') {
        pendingFacility = '';
        sessionStorage.removeItem('umt_pending_facility');
        openBooking(savedFacility);
    }
}


function openForgotPasswordModal() {
    const modal = document.getElementById('forgotModal');
    const err = document.getElementById('resetError');
    const loginUser = document.getElementById('loginUsername')?.value?.trim() || '';
    if (err) {
        err.style.display = 'none';
        err.textContent = '';
    }
    const uInput = document.getElementById('resetUsername');
    if (uInput) uInput.value = loginUser;
    if (modal) modal.style.display = 'flex';
}

function closeForgotPasswordModal() {
    const modal = document.getElementById('forgotModal');
    if (modal) modal.style.display = 'none';
}

function submitForgotPassword() {
    const username = (document.getElementById('resetUsername')?.value || '').trim().toLowerCase();
    const newPass = document.getElementById('resetNewPassword')?.value || '';
    const confirmPass = document.getElementById('resetConfirmPassword')?.value || '';
    const err = document.getElementById('resetError');

    const showErr = (msg) => {
        if (!err) return;
        err.textContent = msg;
        err.style.display = 'block';
    };

    if (!username || !newPass) {
        showErr('Please enter username and new password.');
        return;
    }
    if (newPass.length < 6) {
        showErr('Password must be at least 6 characters.');
        return;
    }
    if (newPass !== confirmPass) {
        showErr('Passwords do not match.');
        return;
    }

    const idx = authUsers.findIndex(x => String(x.username || '').toLowerCase() === username);
    if (idx === -1) {
        showErr('Account not found.');
        return;
    }

    authUsers[idx].password = newPass;
    if (typeof save === 'function') {
        save('auth_users', authUsers);
    }

    closeForgotPasswordModal();
   const loginErr = document.getElementById('loginError');
    if (loginErr) {
        loginErr.classList.add('login-error--success');
        loginErr.textContent = 'Password updated. Please sign in with your new password.';
        loginErr.style.display = 'block';
    }
    if (typeof toast === 'function') {
        toast('Password updated successfully');
    }
}

function registerAccount() {
    let name = $('#registerName').value.trim();
    let username = $('#registerUsername').value.trim().toLowerCase();
    let password = $('#registerPassword').value;
    let confirm = $('#confirmPassword').value;
    let role = $('#registerRole').value;

    if (!name || !username || !password) {
        toast('Please complete all fields');
        return;
    }

    if (!/^[a-z0-9._-]{4,20}$/.test(username)) {
        toast('Username must contain 4–20 valid characters');
        return;
    }

    if (password.length < 8) {
        toast('Password must contain at least 8 characters');
        return;
    }

    if (password !== confirm) {
        toast('Passwords do not match');
        return;
    }

    if (authUsers.some(x => x.username.toLowerCase() === username)) {
        toast('That username is already taken');
        return;
    }

    authUsers.push({
        name,
        username,
        password,
        role,
        noShows: 0,
        blacklistUntil: null,
        phone: $('#registerPhone')?.value.trim() || '',
        email: $('#registerEmail')?.value.trim() || '',
        organisation: $('#registerOrganisation')?.value.trim() || ''
    });

    save('auth_users', authUsers);

    toast('Account created successfully');

    authMode = 'login';
    view = 'auth';

    render();
}

function showAuth(mode) {
    authMode = mode;
    view = 'auth';
    render();
}

function showHome() {
    view = 'home';
    render();
}

function logout() {
    user = null;
    view = 'home';
    page = 'dashboard';
    render();
}

// ==========================================
// ROLE-BASED ACCESS CONTROL
// ==========================================



function allowedPages() {

    if (user.role === 'Sport Staff') {
        return [
            'dashboard',
            'bookings',
            'facilities',
            'equipment',
            'loans',
            'returns',
            'payments',
            'faq'
        ];
    }

    // UMT User and Guest
    return [
        'dashboard',
        'facilities',
        'bookings',
        'loans',
        'returns',
        'payments',
        'faq'
    ];
}



function nav(p) {
    if (!user || !allowedPages().includes(p)) {
        toast('This section is not available');
        return;
    }

    page = p;
    render();
}

// ==========================================
// DIFFERENT INTERFACES FOR STAFF AND USERS
// ==========================================

function shell(content) {

    const isStaff = user.role === 'Sport Staff';

    let menus;

    if (isStaff) {

        menus = [
            ['dashboard', 'Dashboard'],
            ['bookings', 'Booking Approvals'],
            ['facilities', 'Manage Facility'],
            ['equipment', 'Manage Equipment'],
            ['loans', 'Equipment Loan'],
            ['returns', 'Returning Equipment'],
            ['payments', 'Manage Payment'],
            ['faq', 'FAQ']
        ];

    
} else if (user.role === 'Guest') {

    menus = [
        ['dashboard', 'Dashboard'],
        ['facilities', 'Facilities'],
        ['bookings', 'Facility Booking'],
        ['loans', 'Equipment Loan'],
        ['returns', 'Return Information'],
        ['payments', 'Payment Records'],
        ['faq', 'FAQ']
    ];

} else {

    menus = [
        ['dashboard', 'Dashboard'],
        ['facilities', 'Facilities'],
        ['bookings', 'Facility Booking'],
        ['loans', 'Equipment Loan'],
        ['returns', 'Return Information'],
        ['payments', 'Payment Records'],
        ['faq', 'FAQ']
    ];
}


    return tpl('tpl-shell-1', {
        value1: isStaff ? 'staff-portal' : 'user-portal',
        value2: user.role.toUpperCase(),
        name: user.name,
        value3: menus.map(([p, label]) => tpl('tpl-shell-2', {
        value1: page === p ? 'active' : '',
        p: p,
        label: label
    })).join(''),
        content: content,
        value4: isStaff ? 'STAFF MANAGEMENT PORTAL' : 'USER SELF-SERVICE PORTAL'
    });
}

// ==========================================
// DASHBOARD
// ==========================================

function dashboard() {

    let pending = bookings.filter(
        x => x.status === 'Pending' || x.status === 'Under Review'
    ).length;

    // STAFF DASHBOARD

    if (user.role === 'Sport Staff') {

        return tpl('tpl-dashboard-1', {
        value1: head(
            'Staff Operations Dashboard',
            'Manage facility requests, equipment inventory and centre administration.'
        ),
        value2: stat('Booking Requests', bookings.length, '▣', 'All applications'),
        value3: stat('Awaiting Review', pending, '◷', 'Requests needing action'),
        value4: stat(
                'Equipment Units',
                equipment.reduce((a, x) => a + x.total, 0),
                '⚒',
                'Total equipment'
            ),
        value5: stat('Payment Records', payments.length, '＄', 'Rental records'),
        value6: table(
                    ['ID', 'Applicant', 'Facility', 'Date', 'Status'],

                    bookings
                    .filter(b => b.status === 'Pending' || b.status === 'Under Review')
                    .map(b => tpl('tpl-dashboard-2', {
        id: b.id,
        name: b.name,
        facility: b.facility,
        date: b.date,
        value1: badge(b.status)
    }))
                ),
        value7: table(
                ['Equipment', 'Total', 'Available', 'Storage', 'Condition'],

                equipment.map(e => tpl('tpl-dashboard-3', {
        name: e.name,
        total: e.total,
        available: e.available,
        location: e.location,
        value1: badge(e.condition)
    }))
            )
    });
    }

    // GUEST DASHBOARD

    if (user.role === 'Guest') {

        return tpl('tpl-dashboard-4', {
        value1: head(
            'Guest Service Portal',
            `Welcome, ${user.name}. Apply to use UMT sports facilities and track your requests.`
        ),
        value2: stat(
                'My Bookings',
                bookings.filter(x => x.name === user.name).length,
                '▣',
                'Your applications'
            ),
        value3: stat(
                'My Loan Requests',
                loans.filter(x => x.name === user.name).length,
                '⇄',
                'Equipment loan records'
            ),
        value4: stat(
                'My Payments',
                payments.filter(x => x.name === user.name).length,
                '＄',
                'Payment records'
            ),
        value5: stat('Facilities', facilities.length, '⌂', 'Facility types'),
        value6: table(
                    ['Facility', 'Date', 'Status'],

                    bookings
                    .filter(x => x.name === user.name)
                    .map(b => tpl('tpl-dashboard-5', {
        facility: b.facility,
        date: b.date,
        value1: badge(b.status)
    }))
                )
    });
    }

    // UMT USER DASHBOARD

    return tpl('tpl-dashboard-6', {
        value1: head(
        'My UMT Dashboard',
        `Welcome back, ${user.name}. Manage your sports activities at UMT.`
    ),
        value2: stat(
            'My Bookings',
            bookings.filter(x => x.name === user.name).length,
            '▣',
            'Facility requests'
        ),
        value3: stat(
            'My Loan Requests',
            loans.filter(x => x.name === user.name).length,
            '⇄',
            'Equipment borrowing'
        ),
        value4: stat('Facilities', facilities.length, '⌂', 'Available facilities'),
        value5: stat(
            'Pending Requests',
            bookings.filter(x => x.name === user.name && x.status === 'Pending').length,
            '◷',
            'Awaiting review'
        ),
        value6: table(
                ['Facility', 'Date', 'Time', 'Status'],

                bookings
                .filter(x => x.name === user.name)
                .map(b => tpl('tpl-dashboard-7', {
        facility: b.facility,
        date: b.date,
        value1: b.time || '—',
        value2: badge(b.status)
    }))
            )
    });
}

// ==========================================
// FACILITY MANAGEMENT
// ==========================================

function facilitiesPage() {

    // STAFF VIEW

    if (user.role === 'Sport Staff') {

        return tpl('tpl-facilities-page-1', {
        value1: head(
            'Manage Facility',
            'Maintain facility information, availability and operating condition.',
            tpl('tpl-facilities-page-2')
        ),
        value2: table(
                ['Facility ID', 'Facility', 'Type', 'Location', 'Availability', 'Condition', 'Action'],

                
facilities.map((f, i) => tpl('tpl-facilities-page-3', {
    value1: String(i + 1).padStart(2, '0'),
    value2: f[0],
    value3: f[2],
    value4: badge(f[3]),
    value5: f[4] || 'UMT',
    value6: f[5] || 'Good',
    i: i,
    goodSelected: (f[5] || 'Good') === 'Good' ? 'selected' : '',
    damagedSelected: f[5] === 'Damaged' ? 'selected' : '',
    maintenanceSelected: f[5] === 'Under Maintenance' ? 'selected' : ''
}))

            )
    });
    }

    // USER VIEW

    
return tpl('tpl-facilities-page-4', {
    value1: head(
        'Sports Facilities',
        'Explore available facilities and submit a booking application.',
        tpl('tpl-facilities-page-5')
    ),

    value2: facilities.map(f => tpl('tpl-facilities-page-6', {
        value1: f[1],
        value2: f[0],
        value3: `${f[2]} | ${f[4] || 'UMT'} | Condition: ${f[5] || 'Good'}`,
        value4: badge(f[3]),
        value5: f[0],

        value6: (
            f[3] !== 'Available' ||
            (f[5] || 'Good') !== 'Good'
        ) ? 'disabled' : ''
    })).join('')
});
}

function toggleFacilityForm() {
    const form = document.getElementById('facilityForm');

    if (!form) return;

    form.hidden = !form.hidden;
}


function addFacility() {

    const name = document.getElementById('facilityName').value.trim();
    const type = document.getElementById('facilityType').value;
    const location = document.getElementById('facilityLocation').value.trim();
    const condition = document.getElementById('facilityCondition').value;

    if (!name || !type || !location) {
        alert('Please complete all required fields.');
        return;
    }

    const exists = facilities.some(
        f => f[0].toLowerCase() === name.toLowerCase()
    );

    if (exists) {
        alert('This facility already exists.');
        return;
    }

    facilities.push([
        name,
        '🏟️',
        type,
        condition === 'Good' ? 'Available' : 'Unavailable',
        location,
        condition
    ]);

    save('facilities', facilities);

    alert('Facility added successfully!');

    render();
}


function toggleFacility(i) {

    facilities[i][3] =
        facilities[i][3] === 'Available'
            ? 'Unavailable'
            : 'Available';

            save('facilities', facilities);
    render();
}

function editFacilityCondition(i, condition) {

    if (!['Good', 'Damaged', 'Under Maintenance'].includes(condition)) {
        toast('Invalid facility condition');
        return;
    }

    facilities[i][5] = condition;

    facilities[i][3] = condition === 'Good'
        ? 'Available'
        : 'Unavailable';

    save('facilities', facilities);

    toast('Facility condition updated successfully');

    render();
}

// ==========================================
// FACILITY BOOKING
// ==========================================

function bookingForm(pref = '') {

    const isUMTUser = user.role === 'UMT User';

    setTimeout(() => {
        const form = document.querySelector('form[onsubmit^="submitBooking"]');
        if (form) syncBookingTimeLimits(form);
    }, 0);

    return tpl('tpl-booking-form-1', {
        name: user.name,

        categoryDisplay: isUMTUser ? 'none' : 'block',
        categoryDisabled: isUMTUser ? 'disabled' : '',
        umtDisabled: isUMTUser ? '' : 'disabled',

        value1: facilities.map(f => tpl('tpl-booking-form-2', {
            value1: pref === f[0] ? 'selected' : '',
            value2: f[0]
        })).join('')
    });
}

function openBooking(f = '') {

    page = 'bookings';
    render();

    setTimeout(() => {
        let s = $('select[name="facility"]');

        if (s) s.value = f;
    }, 0);
}

    function getLocalDateStr() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

const BOOKING_SLOTS = [
    '08:00', '09:00', '10:00', '11:00', '12:00', '13:00',
    '14:00', '15:00', '16:00', '17:00', '18:00', '19:00',
    '20:00', '21:00', '22:00'
];

function timeToHour(t) {
    return Number(String(t || '').split(':')[0]);
}

function getBookingDurationHours(start, end) {
    return timeToHour(end) - timeToHour(start);
}

function getCurrentTimeStr() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
}

function syncBookingTimeLimits(form) {
    if (!form) return;

    const dateInput = form.querySelector('input[name="date"]');
    const startSelect = form.querySelector('select[name="start"]');
    const endSelect = form.querySelector('select[name="end"]');
    const hint = form.querySelector('#bookingTimeHint');
    if (!dateInput || !startSelect || !endSelect) return;

    const today = getLocalDateStr();
    const nowTime = getCurrentTimeStr();
    const isUmtUser = user && user.role === 'UMT User';
    const maxHours = isUmtUser ? 2 : 6;

    dateInput.min = today;
    if (dateInput.value && dateInput.value < today) {
        dateInput.value = '';
        toast('Booking date cannot be in the past.');
    }

    const prevStart = startSelect.value;
    const prevEnd = endSelect.value;

    const validStarts = BOOKING_SLOTS.filter(slot =>
        dateInput.value !== today || slot > nowTime
    );

    startSelect.innerHTML =
        '<option value="">Select start time</option>' +
        validStarts.map(slot => `<option value="${slot}">${slot}</option>`).join('');

    startSelect.value = validStarts.includes(prevStart) ? prevStart : '';

    if (prevStart && !validStarts.includes(prevStart) && dateInput.value === today) {
        toast(`Start time has already passed (current time: ${nowTime}).`);
    }

    const startVal = startSelect.value;
    const validEnds = startVal
        ? BOOKING_SLOTS.filter(slot => {
            const diff = getBookingDurationHours(startVal, slot);
            return diff > 0 && diff <= maxHours;
        })
        : [];

    endSelect.innerHTML =
        '<option value="">Select end time</option>' +
        validEnds.map(slot => {
            const hrs = getBookingDurationHours(startVal, slot);
            return `<option value="${slot}">${slot} (${hrs} ${hrs === 1 ? 'hr' : 'hrs'})</option>`;
        }).join('');

    if (prevEnd && startVal) {
        const prevDiff = getBookingDurationHours(startVal, prevEnd);
        if (prevDiff <= 0) {
            endSelect.value = '';
            toast('End time must be later than start time.');
        } else if (isUmtUser && prevDiff > 2) {
            endSelect.value = '';
            toast('Maximum booking duration for UMT User is 2 hours only.');
        } else if (validEnds.includes(prevEnd)) {
            endSelect.value = prevEnd;
        } else {
            endSelect.value = '';
        }
    } else {
        endSelect.value = '';
    }

    if (hint) {
        const lines = [];
        if (dateInput.value === today) {
            lines.push(`Today's bookings must start after ${nowTime}.`);
        }
        if (isUmtUser) {
            lines.push('UMT User: maximum 2 hours per booking (hourly slots only).');
        }
        hint.textContent = lines.join(' ');
        hint.style.display = lines.length ? 'block' : 'none';
    }
}

function submitBooking(e) {
    e.preventDefault();

    let d = Object.fromEntries(new FormData(e.target));

    if (user.role === 'UMT User') {
        d.type = 'UMT User';
    }

    const durationHours = getBookingDurationHours(d.start, d.end);

    if (!Number.isFinite(durationHours) || durationHours <= 0) {
        toast('End time must be later than start time.');
        return;
    }

    if (user.role === 'UMT User' && durationHours > 2) {
        toast('Maximum booking duration for UMT User is 2 hours only.');
        return;
    }

    let selectedFacility = facilities.find(f => f[0] === d.facility);

    if (
        !selectedFacility ||
        selectedFacility[3] !== 'Available' ||
        (selectedFacility[5] || 'Good') !== 'Good'
    ) {
        toast('This facility is currently unavailable for booking');
        return;
    }

    let account = authUsers.find(a => a.username === user.username);

    if (
        account?.blacklistUntil &&
        new Date() < new Date(account.blacklistUntil)
    ) {
        toast(
            'Your account is blacklisted until ' +
            new Date(account.blacklistUntil).toLocaleDateString()
        );
        return;
    }

    const today = getLocalDateStr();
    const nowTime = getCurrentTimeStr();

    if (d.date < today) {
        toast('Booking date cannot be in the past.');
        return;
    }

    if (d.date === today && d.start < nowTime) {
        toast(`Start time has already passed (current time: ${nowTime}).`);
        return;
    }

    if (d.start >= d.end) {
        toast('End time must be later than start time.');
        return;
    }

    let conflict = bookings.some(b =>
        b.facility === d.facility &&
        b.date === d.date &&
        b.status === 'Approved' &&
        d.start < b.time.split(' - ')[1] &&
        d.end > b.time.split(' - ')[0]
    );

    if (conflict) {
        toast('This facility has an overlapping approved booking');
        return;
    }

    let id = 'BK-' + (1000 + bookings.length + 1);

    bookings.unshift({
        id,
        name: d.name,
        username: user.username,
        facility: d.facility,
        date: d.date,
        time: d.start + ' - ' + d.end,
        type: d.type,
        status: 'Pending',
        purpose: d.purpose
    });

    save('bookings', bookings);
    toast('Booking request submitted');
    render();
}


function bookingsPage() {

    let visible = user.role === 'Sport Staff'
        ? bookings
        : bookings.filter(b => b.name === user.name);

    let rows = visible.map(b => tpl('tpl-bookings-page-1', {
        id: b.id,
        name: b.name,
        facility: b.facility,
        date: b.date,
        value1: b.time || '—',
        value2: badge(b.status),
        value3: user.role === 'Sport Staff' ? tpl('tpl-bookings-page-2', {
            value1: ['Pending', 'Under Review'].includes(b.status)
                ? tpl('tpl-bookings-page-3', {
                    value1: bookings.indexOf(b),
                    value2: bookings.indexOf(b)
                })
                : b.status === 'Approved' &&
                  new Date(b.date + 'T00:00:00') < new Date(new Date().setHours(0, 0, 0, 0))
                    ? tpl('tpl-bookings-page-7', {
                        value1: bookings.indexOf(b)
                    })
                    : '—'
        }) : ''
    }));

    if (user.role === 'Sport Staff') {

        return tpl('tpl-bookings-page-4', {
        value1: head(
            'Booking Approvals',
            'Review applications submitted by UMT users and external guests.'
        ),
        value2: table(
                ['Booking ID', 'Applicant', 'Facility', 'Date', 'Time', 'Status', 'Action'],
                rows
            )
    });
    }

    return tpl('tpl-bookings-page-5', {
        value1: head(
        'Facility Booking',
        'Submit a facility request and monitor its approval status.'
    ),
        value2: bookingForm(),
        value3: table(
                ['Booking ID', 'Facility', 'Date', 'Status', 'Action'],

        visible.map(b => tpl('tpl-bookings-page-6', {
            id: b.id,
            facility: b.facility,
            date: b.date,
            value1: badge(b.status),
            value2: ['Pending', 'Approved'].includes(b.status)
                ? `<button class="btn danger" onclick="cancelBooking(${bookings.indexOf(b)})">Cancel Booking</button>`
                : '—'
        }))
            )
    });
}

function setBooking(i, s) {

    let booking = bookings[i];

    if (!booking || !['Pending', 'Under Review'].includes(booking.status)) {
        toast('This booking has already been processed');
        return;
    }

    if (!['Approved', 'Rejected'].includes(s)) {
        toast('Invalid booking status');
        return;
    }

    if (s === 'Approved') {

        let [start, end] = booking.time.split(' - ');

        let conflict = bookings.some((b, index) => {

            if (index === i) return false;

            return (
                b.facility === booking.facility &&
                b.date === booking.date &&
                b.status === 'Approved' &&
                start < b.time.split(' - ')[1] &&
                end > b.time.split(' - ')[0]
            );
        });

        if (conflict) {
            toast('This facility already has an approved booking for that time');
            return;
        }
    }

    booking.status = s;

    save('bookings', bookings);

    toast('Booking ' + s.toLowerCase());

    render();
}

function cancelBooking(i) {

    let booking = bookings[i];

    if (!booking || !['Pending', 'Approved'].includes(booking.status)) {
        toast('This booking cannot be cancelled');
        return;
    }

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let bookingDate = new Date(booking.date + 'T00:00:00');

    let daysBefore = Math.ceil(
        (bookingDate - today) / (1000 * 60 * 60 * 24)
    );

    if (daysBefore < 7) {
        toast('Cancellation must be made at least 7 days before the booking date');
        return;
    }

    if (!confirm('Are you sure you want to cancel this booking?')) {
        return;
    }

    booking.status = 'Cancelled';

    save('bookings', bookings);

    toast('Booking cancelled successfully');

    render();
}

function markNoShow(i) {

    let booking = bookings[i];

    if (!booking || booking.status !== 'Approved') {
        toast('This booking cannot be marked as no-show');
        return;
    }

    let today = new Date();
    today.setHours(0, 0, 0, 0);

    let bookingDate = new Date(booking.date + 'T00:00:00');

    if (bookingDate >= today) {
        toast('No-show can only be recorded after the booking date');
        return;
    }

    let account =
        authUsers.find(a => a.username === booking.username) ||
        authUsers.find(a => a.name === booking.name);

    if (!account) {
        toast('User account not found');
        return;
    }

    booking.status = 'No-show';

    account.noShows = (account.noShows || 0) + 1;

    if (account.noShows >= 3) {

        let blacklistDate = new Date();
        blacklistDate.setDate(blacklistDate.getDate() + 7);

        account.blacklistUntil = blacklistDate.toISOString();
        account.noShows = 0;

        toast('User blacklisted for 7 days due to 3 no-shows');

    } else {
        toast('No-show recorded. Total: ' + account.noShows + '/3');
    }

    save('bookings', bookings);
    save('auth_users', authUsers);

    render();
}

// ==========================================
// EQUIPMENT MANAGEMENT
// ==========================================

function equipmentPage() {

    let rows = equipment.map((e, i) => tpl('tpl-equipment-page-1', {
        id: e.id,
        name: e.name,
        category: e.category,
        total: e.total,
        available: e.available,
        location: e.location,
        value1: badge(e.condition),
        value2: user.role === 'Sport Staff' ? tpl('tpl-equipment-page-2', {
        i: i
    }) : ''
    }));

    return tpl('tpl-equipment-page-3', {
        value1: head(
        user.role === 'Sport Staff' ? 'Manage Equipment' : 'Equipment Inventory',
        'Monitor sports equipment stock across storage locations.',
        user.role === 'Sport Staff'
            ? tpl('tpl-equipment-page-4')
            : ''
    ),
        value2: stat('Equipment Types', equipment.length, '⚒', 'Registered items'),
        value3: stat(
            'Total Units',
            equipment.reduce((a, e) => a + e.total, 0),
            '▤',
            'All storage locations'
        ),
        value4: stat(
            'Available Units',
            equipment.reduce((a, e) => a + e.available, 0),
            '✓',
            'Ready for borrowing'
        ),
        value5: stat('Storage Areas', 3, '⌂', 'Store 1, 2 and 3'),
        value6: table(
            [
                'Item ID',
                'Equipment',
                'Category',
                'Total',
                'Available',
                'Storage',
                'Condition',
                ...(user.role === 'Sport Staff' ? ['Action'] : [])
            ],
            rows
        )
    });
}

function addEquipment() {

    let name = prompt('Equipment name:');

    if (!name) return;

    let total = Number(prompt('Total stock:', '10'));

    if (!Number.isInteger(total) || total < 0) {
        toast('Enter a valid quantity');
        return;
    }

    let loc = prompt('Storage location:', 'Store 1');

    let brand = prompt('Equipment brand:');

    let price = Number(prompt('Equipment price (RM):'));

    let specifications = prompt('Equipment specifications:');

    if (!brand || !specifications || !Number.isFinite(price) || price <= 0) {
        toast('Please enter valid equipment details');
        return;
    }

    equipment.push({
        id: 'EQ-' + String(equipment.length + 1).padStart(3, '0'),
        name,
        category: 'Sports equipment',
        brand,
        price,
        specifications,
        total,
        available: total,
        location: loc || 'Store 1',
        condition: 'Good'
    });

    save('equipment', equipment);

    render();
}

function editStock(i) {

    let n = prompt('Enter additional stock quantity:');

    if (n === null) return;

    n = Number(n);

    if (!Number.isInteger(n) || n <= 0) {
        toast('Enter a valid stock quantity');
        return;
    }

    equipment[i].total += n;
    equipment[i].available += n;

    save('equipment', equipment);

    toast('Stock updated successfully');

    render();
}

// ==========================================
// EQUIPMENT LOAN
// ==========================================

function loansPage() {

    let visibleLoans = user.role === 'Sport Staff'
        ? loans
        : loans.filter(l => l.name === user.name);

    return tpl('tpl-loans-page-1', {
        value1: head(
        user.role === 'Sport Staff' ? 'Manage Equipment Loans' : 'Equipment Loan',
        'Request sports equipment and monitor loan approval.'
    ),
        value2: user.role !== 'Sport Staff' ? tpl('tpl-loans-page-2', {
        name: user.name,
        value1: equipment.map(e => tpl('tpl-loans-page-3', {
        name: e.name
    })).join('')
    }) : '',
        value3: table(
            ['Loan ID', 'Applicant', 'Equipment', 'Quantity', 'Return Date', 'Status', 'Action'],

            visibleLoans.map(l => tpl('tpl-loans-page-4', {
        id: l.id,
        name: l.name,
        item: l.item,
        qty: l.qty,
        due: l.due,
        value1: badge(l.status),
        value2: user.role === 'Sport Staff' && l.status === 'Pending' ? tpl('tpl-loans-page-5', {
        value1: loans.indexOf(l),
        value2: loans.indexOf(l)
    }) : '—'
    }))
        )
    });
}

function submitLoan(e) {

    e.preventDefault();

    let d = Object.fromEntries(new FormData(e.target));

    let quantity = Number(d.qty);

    if (!Number.isInteger(quantity) || quantity <= 0) {
        toast('Enter a valid loan quantity');
        return;
    }

    let item = equipment.find(x => x.name === d.item);

    if (!item || quantity > item.available) {
        toast('Not enough equipment stock available');
        return;
    }

    loans.unshift({
        id: 'LN-' + (201 + loans.length),
        ...d,
        qty: Number(d.qty),
        status: 'Pending'
    });

    save('loans', loans);

    toast('Loan request submitted');

    render();
}

function approveLoan(i) {

    console.log('Approve clicked. Index:', i);
    console.log('Loan:', loans[i]);

    let l = loans[i];

    if (!l || l.status !== 'Pending') {
        toast('This loan request has already been processed');
        return;
    }

    let e = equipment.find(x => x.name === l.item);

    if (!e || e.available < l.qty) {
        toast('Insufficient stock');
        return;
    }

    e.available -= l.qty;
    l.status = 'Approved';

    save('loans', loans);
    save('equipment', equipment);

    toast('Loan approved successfully');
    render();
}

function rejectLoan(i) {

    loans[i].status = 'Rejected';

    save('loans', loans);

    render();
}

// ==========================================
// EQUIPMENT RETURN
// ==========================================


function returnsPage() {

    // USER VIEW

    if (user.role !== 'Sport Staff') {

        return tpl('tpl-returns-page-1', {
            value1: head(
                'Return Information',
                'Check your borrowed equipment and return it to Sport Centre personnel.'
            ),

            value2: table(
                ['Loan ID', 'Equipment', 'Quantity', 'Expected Return', 'Status'],

                loans
                    .filter(l => l.name === user.name)
                    .map(l => tpl('tpl-returns-page-2', {
                        id: l.id,
                        item: l.item,
                        qty: l.qty,
                        due: l.due,
                        value1: badge(l.status)
                    }))
            )
        });
    }

    // STAFF VIEW

    let eligibleLoans = loans.filter(l =>
        l.status === 'Approved' &&
        (l.returnedQty || 0) < l.qty
    );

    return tpl('tpl-returns-page-3', {

        value1: head(
            'Returning Equipment',
            'Record returned equipment and inspect its condition.'
        ),

        value2: eligibleLoans.map(l =>
            tpl('tpl-returns-page-4', {
                id: l.id,
                name: l.name,
                item: l.item,
                remaining: l.qty - (l.returnedQty || 0)
            })
        ).join(''),

        value3: table(
            ['Return ID', 'Borrower', 'Equipment', 'Quantity', 'Condition', 'Notes', 'Next Action'],

            returns.map(r =>
                tpl('tpl-returns-page-5', {
                    id: r.id,
                    name: r.name,
                    item: r.item,
                    qty: r.qty,
                    value1: badge(r.condition),
                    value2: r.notes || '—',
                    value3: (() => {
                        if (r.condition === 'Lost') {

                            const replacedQty = replacements
                                .filter(x => x.returnId === r.id)
                                .reduce((sum, x) => sum + Number(x.qty || 0), 0);

                            if (replacedQty === 0) {
                                return 'Replacement Required';
                            }

                            if (replacedQty >= Number(r.qty)) {
                                return 'Fully Replaced';
                            }

                            return 'Partially Replaced';
                        }

                        if (r.condition === 'Damaged') {
                            return 'Disposal Pending';
                        }

                        return 'Inventory Updated';
                    })()
                })
            )
        ),

        
        // EQUIPMENT REPLACEMENT FORM

        value4: returns.some(r =>
            r.condition === 'Lost' &&
            r.qty > replacements
                .filter(x => x.returnId === r.id)
                .reduce((sum, x) => sum + Number(x.qty || 0), 0)
        )
            ? tpl('tpl-returns-page-6', {
                value1: returns
                    .filter(r =>
                        r.condition === 'Lost' &&
                        r.qty > replacements
                            .filter(x => x.returnId === r.id)
                            .reduce((sum, x) => sum + Number(x.qty || 0), 0)
                    )
                    .map(r =>
                        '<option value="' + r.id + '">' +
                        r.id + ' | ' + r.item +
                        ' | Quantity Lost: ' + r.qty +
                        '</option>'
                    )
                    .join('')
            })
            : ''

    });
}



function submitReturn(e) {

    e.preventDefault();

    let d = Object.fromEntries(new FormData(e.target));

    if (!['Good', 'Damaged', 'Lost'].includes(d.condition)) {
        toast('Invalid equipment condition');
        return;
    }

    // Find the selected loan
    let loan = loans.find(l => l.id === d.loanId);

    if (!loan || loan.status !== 'Approved') {
        toast('Invalid or unapproved loan');
        return;
    }

    // Check remaining quantity
    let returnedQty = loan.returnedQty || 0;
    let remainingQty = loan.qty - returnedQty;
    let qty = Number(d.qty);

    if (!Number.isInteger(qty) || qty < 1 || qty > remainingQty) {
        toast('Invalid return quantity');
        return;
    }

    // Find equipment
    let item = equipment.find(x => x.name === loan.item);

    if (!item) {
        toast('Equipment record not found');
        return;
    }

    // Create return record
    let returnRecord = {
        id: 'RT-' + (401 + returns.length),
        loanId: loan.id,
        name: loan.name,
        item: loan.item,
        qty: qty,
        condition: d.condition,
        notes: d.notes || '',
        inventoryAdjusted: true
    };

    returns.unshift(returnRecord);

    // Update returned quantity
    loan.returnedQty = returnedQty + qty;

    // Update inventory
    if (d.condition === 'Good') {
        item.available += qty;
    }

    if (d.condition === 'Lost') {
        item.total -= qty;
    }

    // Save all records
    save('loans', loans);
    save('returns', returns);
    save('equipment', equipment);

    toast('Return record saved successfully');

    render();
}


function submitReplacement(e) {

    e.preventDefault();

    const d = Object.fromEntries(new FormData(e.target));

    const lostRecord = returns.find(r =>
        r.id === d.returnId &&
        r.condition === 'Lost'
    );

    if (!lostRecord) {
        toast('Invalid lost equipment record');
        return;
    }

    const original = equipment.find(x =>
        x.name === lostRecord.item
    );

    if (!original) {
        toast('Original equipment not found');
        return;
    }

    // Calculate quantity already replaced
    const alreadyReplaced = replacements
        .filter(r => r.returnId === lostRecord.id)
        .reduce((sum, r) => sum + Number(r.qty || 0), 0);

    const remainingQty = lostRecord.qty - alreadyReplaced;
    const replacementQty = Number(d.qty);

    // Validate replacement quantity
    if (
        !Number.isInteger(replacementQty) ||
        replacementQty < 1 ||
        replacementQty > remainingQty
    ) {
        toast('Replacement quantity exceeds remaining lost quantity');
        return;
    }

    // Save verified replacement
    replacements.unshift({
        id: 'RP-' + (501 + replacements.length),
        returnId: lostRecord.id,
        borrower: lostRecord.name,
        item: original.name,
        category: original.category,
        brand: original.brand,
        price: Number(original.price),
        qty: replacementQty,
        specs: original.specs || original.specifications || '',
        status: 'Verified'
    });

    // Update equipment inventory
    original.total += replacementQty;
    original.available += replacementQty;

    save('replacements', replacements);
    save('equipment', equipment);

    toast('Replacement verified successfully');

    render();
}



function onLostEquipmentChange(selectEl) {

    const form = selectEl?.closest('form');
    if (!form) return;

    const getField = id => form.querySelector('#' + id);

    const nameInput = getField('replacementName');
    const categoryInput = getField('replacementCategory');
    const brandInput = getField('replacementBrand');
    const priceInput = getField('replacementPrice');
    const specsInput = getField('replacementSpecs');
    const lostQtyInput = getField('replacementLostQty');
    const remainingQtyInput = getField('replacementRemainingQty');
    const qtyInput = getField('replacementQty');
    const submitButton = getField('replacementSubmit');

    const fields = [
        nameInput,
        categoryInput,
        brandInput,
        priceInput,
        specsInput,
        lostQtyInput,
        remainingQtyInput
    ];

    const clearForm = () => {
        fields.forEach(input => {
            if (input) input.value = '';
        });

        if (qtyInput) {
            qtyInput.value = '';
            qtyInput.disabled = true;
            qtyInput.removeAttribute('max');
        }

        if (submitButton) submitButton.disabled = true;
    };

    const lostRecord = returns.find(r =>
        r.id === selectEl.value &&
        r.condition === 'Lost'
    );

    if (!lostRecord) {
        clearForm();
        return;
    }

    const original = equipment.find(x =>
        String(x.name).trim().toLowerCase() ===
        String(lostRecord.item).trim().toLowerCase()
    );

    if (!original) {
        clearForm();
        toast('Original equipment not found');
        return;
    }

    const alreadyReplaced = replacements
        .filter(r => r.returnId === lostRecord.id)
        .reduce((sum, r) => sum + Number(r.qty || 0), 0);

    const remainingQty = lostRecord.qty - alreadyReplaced;

    // Display original equipment requirements
    nameInput.value = original.name;
    categoryInput.value = original.category;
    brandInput.value = original.brand;
    priceInput.value = Number(original.price).toFixed(2);
    specsInput.value = original.specs || original.specifications || '';
    lostQtyInput.value = lostRecord.qty;
    remainingQtyInput.value = remainingQty;

    // Allow staff to enter only the remaining quantity
    qtyInput.value = '';
    qtyInput.min = 1;
    qtyInput.max = remainingQty;
    qtyInput.disabled = remainingQty <= 0;

    if (submitButton) {
        submitButton.disabled = remainingQty <= 0;
    }
}



// ==========================================
// PAYMENT MANAGEMENT
// ==========================================

function paymentsPage() {

    const visible = user.role === 'Sport Staff'
        ? payments
        : payments.filter(p => p.name === user.name);

    const ratePanel = tpl('tpl-payments-page-1', {
        value1: table(
            ['Guest Category', 'Weekday Rate', 'Weekend Rate'],

            [
                
                ['Government Organisation', 'RM 30/hour', 'RM 40/hour'],
                ['Private Organisation', 'RM 50/hour', 'RM 70/hour'],
                ['Individual / Public', 'RM 15/hour', 'RM 20/hour']
            
            ].map(r => tpl('tpl-payments-page-2', {
        value1: r[0],
        value2: r[1],
        value3: r[2]
    }))
        )
    });

    const staffForm = user.role === 'Sport Staff' ? tpl('tpl-payments-page-3') : '';

    return tpl('tpl-payments-page-4', {
        value1: head(
        user.role === 'Sport Staff' ? 'Manage Payment' : 'My Payment Records',
        'Maintain rental charges and payment confirmation records.'
    ),
        value2: user.role === 'Guest' ? ratePanel : '',
        staffForm: staffForm,
        value3: user.role === 'Sport Staff'
                ? 'Payment Records'
                : 'My Payment Records',
        value4: table(
            ['Payment ID', 'Applicant', 'Purpose', 'Amount', 'Date', 'Status', 'Action'],

            visible.map(p => tpl('tpl-payments-page-5', {
        id: p.id,
        name: p.name,
        purpose: p.purpose,
        value1: Number(p.amount).toFixed(2),
        date: p.date,
        value2: badge(p.status),
        value3: user.role === 'Sport Staff' && p.status === 'Pending'
                            ? tpl('tpl-payments-page-6', {
        value1: payments.indexOf(p)
    })
                            : '—'
    }))
        )
    });
}

function submitPayment(e) {

    e.preventDefault();

    let d = Object.fromEntries(new FormData(e.target));

    let amount = Number(d.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
        toast('Please enter a valid payment amount');
        return;
    }

    if (!d.name || !d.name.trim() || !d.purpose || !d.purpose.trim()) {
        toast('Please complete all payment details');
        return;
    }

    payments.unshift({
        id: 'PY-' + (301 + payments.length),
        ...d,
        amount: amount,
        status: 'Pending'
    });

    save('payments', payments);

    toast('Payment record saved');

    render();
}

function verifyPayment(i) {

    payments[i].status = 'Paid';

    save('payments', payments);

    render();
}

// ==========================================
// FAQ
// ==========================================

function faqPage() {

    let questions = lang === 'en'
        ? [
            [
                'How do I book a sports facility?',
                'Choose a facility, enter the booking date and time, and submit your request. Sport Staff will review and approve or reject the application.'
            ],
            [
                'When is my booking confirmed?',
                'Your booking is confirmed only after Sport Staff approves the request.'
            ],
            [
                'What is the cancellation policy?',
                'Cancellation requests must be submitted at least one week before the scheduled programme.'
            ],
            [
                'How do I borrow equipment?',
                'Select the equipment, enter the quantity and expected return date, then submit the loan request.'
            ],
            [
                'What happens if equipment is damaged?',
                'Return the damaged item to Sport Centre personnel as evidence. Staff records the condition and prepares a disposal report for approval.'
            ],
            [
                'What if equipment is lost?',
                'A replacement is required. Sport Staff will inspect the replacement.'
            ],
            [
                'How do I pay facility rental charges?',
                'Payment is made through the Treasurer’s Office after the programme.'
            ]
        ]
        : [
            [
                'Bagaimanakah cara menempah kemudahan sukan?',
                'Pilih kemudahan, masukkan tarikh dan masa, kemudian hantar permohonan. Staf Sukan akan menyemak permohonan.'
            ],
            [
                'Bilakah tempahan disahkan?',
                'Tempahan hanya disahkan selepas diluluskan oleh Staf Sukan.'
            ],
            [
                'Apakah polisi pembatalan?',
                'Permohonan pembatalan perlu dihantar sekurang-kurangnya satu minggu sebelum program.'
            ],
            [
                'Bagaimanakah cara meminjam peralatan?',
                'Pilih peralatan, masukkan kuantiti dan tarikh pemulangan, kemudian hantar permohonan.'
            ],
            [
                'Apakah yang berlaku jika peralatan rosak?',
                'Pulangkan peralatan rosak kepada Staf Sukan sebagai bukti.'
            ],
            [
                'Bagaimana jika peralatan hilang?',
                'Penggantian diperlukan dan Staf Sukan akan memeriksa peralatan gantian.'
            ],
            [
                'Bagaimanakah cara membuat bayaran?',
                'Bayaran dibuat melalui Pejabat Bendahari selepas program selesai.'
            ]
        ];

    return tpl('tpl-faq-page-1', {
        value1: head(
        'Frequently Asked Questions',
        'Find information about registration, bookings, equipment and payments.'
    ),
        value2: lang === 'en' ? 'selected' : '',
        value3: lang === 'ms' ? 'selected' : '',
        value4: questions.map(x => tpl('tpl-faq-page-2', {
        value1: x[0],
        value2: x[1]
    })).join('')
    });
}

// ==========================================
// PUBLIC HOMEPAGE
// ==========================================

function getFacilityStatus(facilityRow, selectedDate) {
    const [name, , type = '', status = 'Available', , condition = 'Good'] = facilityRow;

    if (status !== 'Available' || condition !== 'Good') {
        return { label: condition !== 'Good' ? condition : 'Unavailable', canBook: false, bookedSlots: [] };
    }

    const bookedSlots = bookings
        .filter(b => b.facility === name && b.date === selectedDate && b.status === 'Approved')
        .map(b => b.time || 'Booked');

    return {
        label: bookedSlots.length ? 'Partially Booked' : 'Available',
        canBook: true,
        bookedSlots
    };
}

function renderAvailabilityPreview() {
    const section = document.getElementById('availability-preview');
    const grid = document.getElementById('availabilityGrid');
    const dateInput = document.getElementById('previewDate');
    if (!section || !grid || !dateInput) return;

    const today = getLocalDateStr();
    dateInput.min = today;

    if (!dateInput.value || dateInput.value < today) {
        if (dateInput.value && dateInput.value < today) {
            toast('Past dates are not available.');
        }
        dateInput.value = today;
    }
    const selectedDate = dateInput.value;

    section.hidden = !availabilityOpen;
    if (!availabilityOpen) return;

    const filtered = facilities.filter(f => {
        const typeText = String(f[2] || '').toLowerCase();
        const info = getFacilityStatus(f, selectedDate);
        if (availabilityFilter === 'indoor') return typeText.includes('indoor');
        if (availabilityFilter === 'outdoor') return typeText.includes('outdoor') || typeText.includes('field');
        if (availabilityFilter === 'available') return info.canBook;
        return true;
    });

    const facilityImages = {
        'Badminton Court': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Indoor2-scaled-2.jpg.webp',
        'Swimming Pool': 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Kolam-Terjun-2-1568x1046.jpg',
        'Football Field': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
        'Basketball Court': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80',
        'Netball Court': 'https://images.unsplash.com/photo-1519861531473-9200262188bf?auto=format&fit=crop&w=800&q=80',
        'Multipurpose Hall': 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?auto=format&fit=crop&w=800&q=80',
        'Tennis Court': 'https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?auto=format&fit=crop&w=800&q=80',
        'Squash Court': 'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?auto=format&fit=crop&w=800&q=80',
        'Gymnasium': 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80'
    };
    const fallbackImg = 'https://hepa.umt.edu.my/wp-content/uploads/2021/03/Indoor2-scaled-2.jpg.webp';

    grid.innerHTML = filtered.map(f => {
        const [name, icon, type, , location] = f;
        const info = getFacilityStatus(f, selectedDate);
        const safeName = String(name).replace(/'/g, "\\'");
        const imgSrc = facilityImages[name] || fallbackImg;

        const statusClass = !info.canBook
            ? 'is-booked'
            : info.bookedSlots.length
                ? 'is-partial'
                : '';

        const slotNote = info.bookedSlots.length
            ? `Booked: ${info.bookedSlots.join(', ')}`
            : 'No approved bookings on this date';

        return `
            <article class="slot-card">
                <div class="facility-thumb-wrap">
                    <img src="${imgSrc}" alt="${name}" loading="lazy">
                    <span class="status-pill ${statusClass}">${info.label}</span>
                </div>
                <div class="facility-card-body">
                    <h3 class="facility-card-title">${icon} ${name}</h3>
                    <div class="facility-meta">
                        <span>📍 ${type} • ${location || 'UMT'}</span>
                        <span>🕒 8.00 AM - 10.00 PM</span>
                    </div>
                    <p class="facility-slot-note">${slotNote}</p>
                    <div class="facility-card-actions">
                        <button type="button" class="view-details-link" onclick="openAvailabilityPreview('all')">View Details →</button>
                        ${
                            info.canBook
                                ? `<button type="button" class="book-now-btn" onclick="bookFromPreview('${safeName}')">Book Now</button>`
                                : `<button type="button" class="btn secondary" disabled>Unavailable</button>`
                        }
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function openAvailabilityPreview(mode = 'all') {
    if (mode === 'Equipment Loan') {
        availabilityFilter = 'available';
    } else {
        availabilityFilter = 'all';
    }
    availabilityOpen = true;

    document.querySelectorAll('#availability-preview .filter-btn').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.filter === availabilityFilter);
    });

    renderAvailabilityPreview();
    document.getElementById('availability-preview')?.scrollIntoView({ behavior: 'smooth' });
}

function closeAvailabilityPreview() {
    availabilityOpen = false;
    renderAvailabilityPreview();
}

function bookFromPreview(facilityName) {
    pendingFacility = facilityName;
    sessionStorage.setItem('umt_pending_facility', facilityName);
    showAuth('login');
}

function homePage() {

    const serviceCards = [
        ['▣', 'Facility Booking', 'Browse facilities and submit booking applications.'],
        ['⇄', 'Equipment Loan', 'Request equipment and check loan status.'],
        ['⌂', 'Sport Facilities', 'Explore UMT sports and recreation facilities.']
    ];

    return tpl('tpl-home-page-1', {
        value1: serviceCards.map(([icon, title, desc]) => tpl('tpl-home-page-2', {
        icon: icon,
        title: title,
        desc: desc
    })).join(''),
        value2: facilities.slice(0, 6).map(f => tpl('tpl-home-page-3', {
        value1: f[1],
        value2: f[0]
    })).join('')
    });
}

// ==========================================
// MAIN RENDER FUNCTION
// ==========================================

function render() {

    let root = $('#root');

    if (user && !allowedPages().includes(page)) {
        page = 'dashboard';
    }

    // PUBLIC HOMEPAGE

    if (!user && view === 'home') {
        root.innerHTML = homePage();

        const dateInput = document.getElementById('previewDate');
        if (dateInput) {
            const today = getLocalDateStr();
            dateInput.min = today;
            if (!dateInput.value || dateInput.value < today) {
                dateInput.value = today;
            }
        }
        dateInput?.addEventListener('change', () => {
            const today = getLocalDateStr();
            dateInput.min = today;
            if (dateInput.value && dateInput.value < today) {
                dateInput.value = today;
                toast('Past dates are not available.');
            }
            renderAvailabilityPreview();
        });

        renderAvailabilityPreview();
        return;
    }

    // LOGIN AND REGISTRATION

    if (!user) {

        let authContent = authMode === 'register'

            ? tpl('tpl-render-1')

            : tpl('tpl-render-2');

        root.innerHTML = tpl('tpl-render-3', {
        authContent: authContent
    });

        return;
    }

    // USER AND STAFF PORTAL

    let pages = {
        dashboard,
        facilities: facilitiesPage,
        bookings: bookingsPage,
        equipment: equipmentPage,
        loans: loansPage,
        returns: returnsPage,
        payments: paymentsPage,
        faq: faqPage
    };

    let content = (pages[page] || dashboard)();

    root.innerHTML = shell(content);
    if (page === 'loans' || page === 'equipment') {
    const returnDateInput = document.querySelector('form[onsubmit*="submitLoan"] input[type="date"]');
    if (returnDateInput) {
        const today = getLocalDateStr();
        returnDateInput.min = today;
        if (returnDateInput.value && returnDateInput.value < today) {
            returnDateInput.value = today;
        }
    }

    const lostSelect = document.querySelector('form[onsubmit*="submitReplacement"] select[name="returnId"]');
    if (lostSelect && lostSelect.value) {
    onLostEquipmentChange(lostSelect);
}
}
}

// ==========================================
// START APPLICATION
// ==========================================

try {

    render();

} catch (error) {

    console.error(error);

    document.getElementById('root').innerHTML = tpl('tpl-app-1');

    document.querySelector('#root pre').textContent =
        error && error.stack ? error.stack : String(error);
}
