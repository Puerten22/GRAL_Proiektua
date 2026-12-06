/* ---------- Orrien helbideak eta biltegiratzea ---------- */
var PAGE_FILES = {
    hasiera: 'index.html',
    araudia: 'araudia.html',
    deialdiak: 'deialdiak.html',
    memoriak: 'memoriak.html',
    autoebaluazioa: 'autoebaluazioa.html',
    aboutus: 'aboutus.html',
    auth: 'saioa-hasi.html',
    gralgunea: 'gral-gunea.html'
};

function readSession(key) {
    try { return sessionStorage.getItem(key); } catch (e) { return null; }
}

function writeSession(key, value) {
    try {
        if (value === null) sessionStorage.removeItem(key);
        else sessionStorage.setItem(key, value);
    } catch (e) {}
}

/* Orria freskatzean (F5), saioa eta letra-tamaina hasierara itzultzen dira */
(function () {
    var entry = window.performance && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
    if (entry && entry.type === 'reload') {
        writeSession('gral-auth', null);
        writeSession('gral-font', null);
    }
})();

function getCurrentPage() {
    return document.body.getAttribute('data-page');
}

/* ---------- Nabigazioa eta menua ---------- */
function toggleMenu() {
    var menu = document.getElementById('menu');
    var overlay = document.getElementById('menuOverlay');
    var button = document.getElementById('menuBtn');
    var isOpen = menu.classList.toggle('open');
    overlay.classList.toggle('open', isOpen);
    button.classList.toggle('open', isOpen);
    button.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) closeSettings();
}

function closeMenu() {
    var menu = document.getElementById('menu');
    var overlay = document.getElementById('menuOverlay');
    var button = document.getElementById('menuBtn');
    if (menu) menu.classList.remove('open');
    if (overlay) overlay.classList.remove('open');
    if (button) {
        button.classList.remove('open');
        button.setAttribute('aria-expanded', 'false');
    }
}

function toggleSettings(event) {
    if (event) event.stopPropagation();
    var dropdown = document.getElementById('settingsDropdown');
    var button = document.getElementById('settingsBtn');
    if (!dropdown || !button) return;
    var isOpen = dropdown.classList.toggle('open');
    button.setAttribute('aria-expanded', String(isOpen));
    if (isOpen) closeMenu();
}

function closeSettings() {
    var dropdown = document.getElementById('settingsDropdown');
    var button = document.getElementById('settingsBtn');
    if (dropdown) dropdown.classList.remove('open');
    if (button) button.setAttribute('aria-expanded', 'false');
}

document.addEventListener('click', function (event) {
    var controls = document.querySelector('.header-controls');
    if (controls && !controls.contains(event.target)) {
        closeSettings();
    }
});

document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
        closeSettings();
        closeMenu();
    }
});

function showPage(pageId) {
    if (pageId !== getCurrentPage()) {
        window.location.href = PAGE_FILES[pageId];
        return;
    }

    closeMenu();
    closeSettings();
    window.scrollTo(0, 0);
}

function navigatePage(event, pageId) {
    if (event) event.preventDefault();
    showPage(pageId);
}

/* ---------- GrAL gunea: Saioa hasi ---------- */
function isAuthenticated() {
    return readSession('gral-auth') === 'true';
}

function openGralGunea(event) {
    if (event) event.preventDefault();
    if (isAuthenticated()) {
        if (getCurrentPage() === 'gralgunea') selectStudent(studentsData[0].id);
        showPage('gralgunea');
    } else {
        var loginFeedback = document.getElementById('loginFeedback');
        if (loginFeedback) { loginFeedback.className = 'auth-feedback'; loginFeedback.textContent = ''; }
        showPage('auth');
    }
}

function handleLogin(event) {
    event.preventDefault();
    var user = document.getElementById('loginUser').value.trim();
    var pass = document.getElementById('loginPass').value.trim();
    var feedback = document.getElementById('loginFeedback');

    if (!user || !pass) {
        feedback.textContent = 'Mesedez, bete eremu guztiak saioa hasteko.';
        feedback.className = 'auth-feedback show error';
        return;
    }

    writeSession('gral-auth', 'true');
    feedback.className = 'auth-feedback';
    showPage('gralgunea');
}

function logoutGralGunea() {
    writeSession('gral-auth', null);
    showPage('auth');
}

/* ---------- GrAL gunea: Ikasleen datuak (y = 168 kreditu minimo) ---------- */
var MIN_CREDITS_FOR_GRAL = 168;

/* Saioa hasi duen irakaslea/langilea (ez du kreditu edo matrikularik) */
var staffData = {
    name: 'Maddi Etxebarria',
    initials: 'ME',
    nan: '72849105K',
    ldap: '941827'
};

var studentsData = [
    {
        id: 'ander',
        name: 'Ander',
        initials: 'AN',
        isMe: false,
        enrollmentType: 'Ohiko matrikula',
        academicYear: '2026/2027',
        credits: 192 /* 6 * 32 */
    },
    {
        id: 'ane',
        name: 'Ane',
        initials: 'AE',
        isMe: false,
        enrollmentType: 'Ohiko matrikula',
        academicYear: '2026/2027',
        credits: 162 /* 6 * 27 */
    },
    {
        id: 'unai',
        name: 'Unai',
        initials: 'UN',
        isMe: false,
        enrollmentType: 'Ezohiko deialdia',
        academicYear: '2026/2027',
        credits: 210 /* 6 * 35 */
    },
    {
        id: 'irati',
        name: 'Irati',
        initials: 'IR',
        isMe: false,
        enrollmentType: 'Matrikulatu gabea',
        academicYear: '2025/2026',
        credits: 150 /* 6 * 25 */
    }
];

var selectedStudentId = studentsData[0].id;

function renderStudentSidebar() {
    var listEl = document.getElementById('studentSidebarList');
    if (!listEl) return;

    listEl.innerHTML = studentsData.map(function (student) {
        var activeClass = student.id === selectedStudentId ? ' active' : '';
        return '<button type="button" class="student-select-btn' + activeClass + '" onclick="selectStudent(\'' + student.id + '\')">' +
            '<span>' + student.name + '</span>' +
        '</button>';
    }).join('');
}

function renderStudentDetail() {
    var panelEl = document.getElementById('studentDetailPanel');
    if (!panelEl) return;

    var student = studentsData.find(function (s) { return s.id === selectedStudentId; }) || studentsData[0];
    var hasMinimum = student.credits >= MIN_CREDITS_FOR_GRAL;
    var pct = Math.min(100, Math.round((student.credits / MIN_CREDITS_FOR_GRAL) * 100));

    panelEl.innerHTML =
        '<div class="student-top-row">' +
            '<div class="student-identity">' +
                '<div class="student-avatar">' + student.initials + '</div>' +
                '<div>' +
                    '<div class="student-name-line">' +
                        '<h2>' + student.name + '</h2>' +
                    '</div>' +
                '</div>' +
            '</div>' +
        '</div>' +

        '<div class="enrollment-grid">' +
            '<div class="enrollment-item">' +
                '<span class="enrollment-label">Matrikula mota</span>' +
                '<span class="enrollment-value">' + student.enrollmentType + '</span>' +
            '</div>' +
            '<div class="enrollment-item">' +
                '<span class="enrollment-label">Ikasturtea</span>' +
                '<span class="enrollment-value">' + student.academicYear + '</span>' +
            '</div>' +
        '</div>' +

        '<div class="credits-section">' +
            '<div class="credits-header">' +
                '<span class="credits-text">' + student.credits + ' kreditu dituzu ' + MIN_CREDITS_FOR_GRAL + ' kreditutik</span>' +
                '<span class="credits-status ' + (hasMinimum ? 'ok' : 'pending') + '">' +
                    (hasMinimum ? 'Gutxienekoa beteta' : 'Gutxienekora iritsi gabe') +
                '</span>' +
            '</div>' +
            '<div class="credits-bar-track" role="progressbar" aria-valuenow="' + student.credits + '" aria-valuemin="0" aria-valuemax="' + MIN_CREDITS_FOR_GRAL + '">' +
                '<div class="credits-bar-fill ' + (hasMinimum ? 'ok' : 'pending') + '" style="width: ' + pct + '%;"></div>' +
            '</div>' +
            '<div class="credits-scale">' +
                '<span>0 kreditu</span>' +
                '<span>Gutxienekoa: ' + MIN_CREDITS_FOR_GRAL + ' kreditu</span>' +
            '</div>' +
        '</div>';
}

function renderStaffPanel() {
    var el = document.getElementById('staffPanel');
    if (!el) return;
    el.innerHTML =
        '<div class="student-identity">' +
            '<div class="student-avatar">' + staffData.initials + '</div>' +
            '<div>' +
                '<div class="student-name-line"><h2>' + staffData.name + '</h2><span class="me-badge">ni</span></div>' +
                '<div class="student-ids">' +
                    '<span class="id-pill">NAN: ' + staffData.nan + '</span>' +
                    '<span class="id-pill">LDAP: ' + staffData.ldap + '</span>' +
                '</div>' +
            '</div>' +
        '</div>';
}

function selectStudent(studentId) {
    selectedStudentId = studentId;
    renderStudentSidebar();
    renderStudentDetail();
}

/* ---------- Letra-tamaina (defektuz %100ean / erdian) ---------- */
function setFontScale(value) {
    var scale = parseInt(value, 10);
    if (isNaN(scale)) scale = 100;
    scale = Math.max(80, Math.min(120, scale));

    document.documentElement.style.fontSize = (16 * scale / 100) + 'px';

    writeSession('gral-font', String(scale));

    var slider = document.getElementById('fontSizeSlider');
    var label = document.getElementById('fontSizeValue');
    if (slider) {
        slider.value = String(scale);
        slider.setAttribute('aria-valuenow', String(scale));
    }
    if (label) {
        label.textContent = scale + '%';
    }
}

function getSavedFontScale() {
    return readSession('gral-font') || 100;
}

/* ---------- Ilun-modua ---------- */
function getSavedTheme() {
    try {
        var saved = localStorage.getItem('gral-theme');
        if (saved === 'dark' || saved === 'light') return saved;
    } catch (e) {}
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function getTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}

function applyTheme(theme) {
    var dark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');

    var btn = document.getElementById('themeToggle');
    if (btn) btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
    var icon = document.getElementById('themeIcon');
    var label = document.getElementById('themeLabel');
    if (icon) icon.textContent = dark ? '\u2600\uFE0F' : '\uD83C\uDF19';
    if (label) label.textContent = dark ? 'Modu argia' : 'Ilun-modua';

    var meta = document.getElementById('themeColorMeta');
    if (meta) meta.setAttribute('content', dark ? '#111a26' : '#1b4f8a');
}

function toggleTheme() {
    var root = document.documentElement;
    var next = getTheme() === 'dark' ? 'light' : 'dark';

    root.classList.add('theme-transition');
    applyTheme(next);
    setTimeout(function () { root.classList.remove('theme-transition'); }, 350);

    try { localStorage.setItem('gral-theme', next); } catch (e) {}
}

/* ---------- Autoebaluazio formularioaren altuera ---------- */
/* Altuerak pixeletan, formularioaren atal bakoitzeko. Egokitu zenbakiak behar izanez gero. */
var FORM_HEIGHTS = [
    { desktop: 650,  mobile: 800 },   /* 1. atala (laburra) */
    { desktop: 1250, mobile: 1750 },  /* 2. atala (luzea) */
    { desktop: 450,  mobile: 550 }    /* bidalitakoan agertzen den mezua */
];

var formStep = -1;

function resizeForm() {
    var frame = document.getElementById('autoevalFrame');
    if (!frame || formStep < 0) return;
    /* Zerrendan baino karga gehiago badaude, altuera luzea erabili */
    var size = FORM_HEIGHTS[formStep] || FORM_HEIGHTS[1];
    var isMobile = window.matchMedia('(max-width: 600px)').matches;
    frame.style.height = (isMobile ? size.mobile : size.desktop) + 'px';
}

/* Google Forms-ek atala aldatzen duen bakoitzean iframea berriro kargatzen da */
function onFormLoad() {
    formStep++;
    resizeForm();
    if (formStep > 0) {
        document.getElementById('formContainer').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

window.addEventListener('resize', resizeForm);

/* ---------- Hasierako egoera aplikatu ---------- */
function applySavedState() {
    setFontScale(getSavedFontScale());
    applyTheme(getSavedTheme());
}

/* Orria marraztu aurretik, keinurik egon ez dadin */
applySavedState();

document.addEventListener('DOMContentLoaded', function () {
    /* Saioa hasi gabe ezin da GrAL gunean sartu */
    if (getCurrentPage() === 'gralgunea' && !isAuthenticated()) {
        window.location.replace(PAGE_FILES.auth);
        return;
    }

    applySavedState();
    renderStaffPanel();
    selectStudent(studentsData[0].id);
});

/* Nabigatzailearen "atzera / aurrera" botoiak erabiltzean egoera eguneratu */
window.addEventListener('pageshow', function (event) {
    if (!event.persisted) return;
    closeMenu();
    closeSettings();
    applySavedState();
    if (getCurrentPage() === 'gralgunea' && !isAuthenticated()) {
        window.location.replace(PAGE_FILES.auth);
    }
});
