
/* ==========================================================================
   SPENSE - Group Expense Tracker & Settlement Engine (js/app.js)
   ========================================================================== */

const CONFIG_URL = 'config.json';
let API_URL = '';

const CURRENCY_SYMBOLS = {
    USD: '$',
    EUR: '€',
    TRY: '₺'
};

const DEFAULT_CATEGORIES = [    'Food & Dining',    'Groceries',    'Transport',    'Accommodation',    'Entertainment',    'Utilities',    'Shopping',    'Other'];

const SETTLEMENT_CATEGORY = 'Settlement';

const DEFAULT_CARD_ORDER = ['header', 'participants', 'expense', 'settlement', 'history'];

const TRANSLATIONS = {
    en: {
        activeLedgerLabel: 'Active ledger:',
        awaitingAuth: 'AWAITING AUTHENTICATION...',
        settingsBtn: '⚙ Settings',
        shareLinkBtn: 'Share Link',
        deleteBtn: 'Delete',
        participantsTitle: 'Participants',
        participantsSub: 'Add or remove people from this group.',
        namePlaceholder: 'Name...',
        addBtn: 'Add',
        saveMembersBtn: 'Save Participants',
        newExpenseTitle: 'New Expense',
        newExpenseSub: 'Log a transaction to split.',
        editExpenseTitle: 'Edit Expense',
        editExpenseSub: 'Update transaction details or remove it.',
        dateLabel: 'Date',
        categoryLabel: 'Category',
        descLabel: 'Description',
        descPlaceholder: 'e.g. Dinner',
        amountLabel: 'Amount',
        paidByLabel: 'Paid By',
        splitBetweenLabel: 'Split Between:',
        selectAllBtn: 'Select All',
        recordExpenseBtn: 'Record Expense',
        updateExpenseBtn: 'Update Expense',
        deleteExpenseBtn: 'Delete Expense',
        cancelEditBtn: 'Cancel',
        settlementTitle: 'Settlement Matrix',
        copySummaryBtn: 'Copy Summary',
        historyTitle: 'Ledger History',
        generateReportBtn: 'Generate Report',
        printBtn: 'Print / PDF',
        settlementModalTitle: 'Record Payment',
        editSettlementModalTitle: 'Edit Payment',
        payerLabel: 'Payer:',
        payToLabel: 'To',
        savePaymentBtn: 'Save Payment',
        deletePaymentBtn: 'Delete Payment',
        closeBtn: 'Close',
        tabCreate: 'Create New',
        tabRecall: 'Recall Existing',
        ledgerNameLabel: 'Ledger Name',
        ledgerNamePh: 'e.g. dinner-club',
        setPinLabel: 'Set 4-Digit PIN',
        initializeBtn: 'Initialize Ledger',
        selectArchiveLabel: 'Select Archive',
        enterPinLabel: 'Enter 4-Digit PIN',
        accessLedgerBtn: 'Access Ledger',
        settingsModalTitle: 'Ledger Settings',
        languageLabel: 'Language',
        currencyLabel: 'Currency',
        themeLabel: 'Visual Template',
        saveSettingsBtn: 'Save Settings',
        shareLinkHeader: 'Share Ledger Link',
        shareLinkSub: 'Anyone with this link will only need to enter the 4-digit PIN to access this ledger.',
        copyBtn: 'Copy',
        copiedToast: 'Copied to clipboard!',
        noParticipants: 'No participants yet.',
        noExpenses: 'No expenses recorded.',
        allSettled: 'All balances are currently settled!',
        owesText: 'owes',
        toText: 'to',
        clickToPay: 'Click to record payment',
        clickToEditPayment: 'Click to edit payment',
        paymentBadge: 'SETTLEMENT',
        paymentDefaultDesc: 'Settlement Payment',
        savingStatus: 'Syncing with Google Sheets...',
        savedStatus: 'Saved to Google Sheets!',
        errorStatus: 'Sync error. Please check connection.',
        invalidPin: 'Please enter a valid 4-digit PIN.',
        invalidLedgerName: 'Please enter a valid ledger name.',
        invalidAmount: 'Please enter a valid amount greater than 0.',
        selectSplitError: 'Select at least one participant to split with.',
        confirmDeleteLedger: 'Delete this entire ledger? This cannot be undone.',
        confirmDeleteExpense: 'Delete this entry?',
        confirmDeletePayment: 'Delete this settlement payment?',
        reportTitle: 'SPENSE LEDGER REPORT',
        reportNameLabel: 'Ledger Name',
        reportGeneratedOn: 'Generated On',
        reportParticipants: 'Participants',
        reportTotalSpend: 'Total Spend',
        reportTotalSettled: 'Total Settled',
        reportSettlementMatrix: 'SETTLEMENT MATRIX',
        reportPaymentsTitle: 'SETTLEMENT PAYMENTS',
        reportHistoryTitle: 'ITEMIZED TRANSACTION HISTORY',
        reportPaidBy: 'Paid By',
        reportSplitWith: 'Split With',
        noPaymentsRecorded: 'No settlement payments recorded yet.',
        categories: {
            'Food & Dining': 'Food & Dining',
            'Groceries': 'Groceries',
            'Transport': 'Transport',
            'Accommodation': 'Accommodation',
            'Entertainment': 'Entertainment',
            'Utilities': 'Utilities',
            'Shopping': 'Shopping',
            'Settlement': 'Settlement',
            'Other': 'Other'
        },
        taglines: [
            { text: 'Split group expenses without awkward math.', dir: 'left' },
            { text: 'Clear balances. Fast settlements. Zero drama.', dir: 'right' },
            { text: 'Every shared bill in one synced ledger.', dir: 'top' },
            { text: 'Track trips, dinners, and house bills effortlessly.', dir: 'bottom' }
        ]
    },
    tr: {
        activeLedgerLabel: 'Aktif defter:',
        awaitingAuth: 'KİMLİK DOĞRULAMASI BEKLENİYOR...',
        settingsBtn: '⚙ Ayarlar',
        shareLinkBtn: 'Bağlantıyı Paylaş',
        deleteBtn: 'Sil',
        participantsTitle: 'Katılımcılar',
        participantsSub: 'Bu gruba kişi ekleyin veya çıkarın.',
        namePlaceholder: 'İsim...',
        addBtn: 'Ekle',
        saveMembersBtn: 'Katılımcıları Kaydet',
        newExpenseTitle: 'Yeni Harcama',
        newExpenseSub: 'Paylaşılacak bir işlem kaydedin.',
        editExpenseTitle: 'Harcamayı Düzenle',
        editExpenseSub: 'İşlem detaylarını güncelleyin veya silin.',
        dateLabel: 'Tarih',
        categoryLabel: 'Kategori',
        descLabel: 'Açıklama',
        descPlaceholder: 'Örn. Akşam Yemeği',
        amountLabel: 'Tutar',
        paidByLabel: 'Ödeyen',
        splitBetweenLabel: 'Paylaşanlar:',
        selectAllBtn: 'Tümünü Seç',
        recordExpenseBtn: 'Harcamayı Kaydet',
        updateExpenseBtn: 'Harcamayı Güncelle',
        deleteExpenseBtn: 'Harcamayı Sil',
        cancelEditBtn: 'İptal',
        settlementTitle: 'Borç / Alacak Matrisi',
        copySummaryBtn: 'Özeti Kopyala',
        historyTitle: 'Defter Geçmişi',
        generateReportBtn: 'Rapor Oluştur',
        printBtn: 'Yazdır',
        settlementModalTitle: 'Ödeme Kaydet',
        editSettlementModalTitle: 'Ödemeyi Düzenle',
        payerLabel: 'Ödeyen:',
        payToLabel: 'Alıcı',
        savePaymentBtn: 'Ödemeyi Kaydet',
        deletePaymentBtn: 'Ödemeyi Sil',
        closeBtn: 'Kapat',
        tabCreate: 'Yeni Oluştur',
        tabRecall: 'Mevcut Defteri Aç',
        ledgerNameLabel: 'Defter Adı',
        ledgerNamePh: 'örn. aksam-kulubu',
        setPinLabel: '4 Haneli PIN Belirle',
        initializeBtn: 'Defteri Başlat',
        selectArchiveLabel: 'Arşiv Seçin',
        enterPinLabel: '4 Haneli PIN Girin',
        accessLedgerBtn: 'Deftere Eriş',
        settingsModalTitle: 'Defter Ayarları',
        languageLabel: 'Dil',
        currencyLabel: 'Para Birimi',
        themeLabel: 'Görsel Tema',
        saveSettingsBtn: 'Ayarları Kaydet',
        shareLinkHeader: 'Defter Paylaşım Bağlantısı',
        shareLinkSub: 'Bu bağlantıya sahip kişiler deftere erişmek için yalnızca 4 haneli PIN girmelidir.',
        copyBtn: 'Kopyala',
        copiedToast: 'Panoya kopyalandı!',
        noParticipants: 'Henüz katılımcı yok.',
        noExpenses: 'Henüz harcama kaydedilmedi.',
        allSettled: 'Tüm bakiyeler kapandı!',
        owesText: 'borçlu:',
        toText: '->',
        clickToPay: 'Ödeme kaydetmek için tıklayın',
        clickToEditPayment: 'Ödemeyi düzenlemek için tıklayın',
        paymentBadge: 'ÖDEME',
        paymentDefaultDesc: 'Hesap Kapatma Ödemesi',
        savingStatus: 'Google E-Tablolar ile eşitleniyor...',
        savedStatus: 'Google E-Tablolar’a kaydedildi!',
        errorStatus: 'Senkronizasyon hatası. Bağlantıyı kontrol edin.',
        invalidPin: 'Lütfen geçerli 4 haneli bir PIN girin.',
        invalidLedgerName: 'Lütfen geçerli bir defter adı girin.',
        invalidAmount: 'Lütfen 0’dan büyük geçerli bir tutar girin.',
        selectSplitError: 'Paylaşım için en az bir katılımcı seçin.',
        confirmDeleteLedger: 'Bu defterin tamamı silinsin mi? Bu işlem geri alınamaz.',
        confirmDeleteExpense: 'Bu kayıt silinsin mi?',
        confirmDeletePayment: 'Bu ödeme kaydı silinsin mi?',
        reportTitle: 'SPENSE DEFTER RAPORU',
        reportNameLabel: 'Defter Adı',
        reportGeneratedOn: 'Oluşturulma Tarihi',
        reportParticipants: 'Katılımcılar',
        reportTotalSpend: 'Toplam Harcama',
        reportTotalSettled: 'Toplam Ödenen',
        reportSettlementMatrix: 'BORÇ / ALACAK MATRİSİ',
        reportPaymentsTitle: 'YAPILAN ÖDEMELER',
        reportHistoryTitle: 'DETAYLI İŞLEM GEÇMİŞİ',
        reportPaidBy: 'Ödeyen',
        reportSplitWith: 'Paylaşanlar',
        noPaymentsRecorded: 'Henüz ödeme kaydı bulunmuyor.',
        categories: {
            'Food & Dining': 'Yeme & İçme',
            'Groceries': 'Market',
            'Transport': 'Ulaşım',
            'Accommodation': 'Konaklama',
            'Entertainment': 'Eğlence',
            'Utilities': 'Faturalar',
            'Shopping': 'Alışveriş',
            'Settlement': 'Ödeme',
            'Other': 'Diğer'
        },
        taglines: [
            { text: 'Grup harcamalarını karmaşık hesap olmadan bölüşün.', dir: 'left' },
            { text: 'Net bakiyeler. Hızlı ödemeler. Sıfır pürüz.', dir: 'right' },
            { text: 'Tüm ortak harcamalar tek defterde senkronize.', dir: 'top' },
            { text: 'Gezileri, yemekleri ve ev giderlerini kolayca takip edin.', dir: 'bottom' }
        ]
    },
    de: {
        activeLedgerLabel: 'Aktives Hauptbuch:',
        awaitingAuth: 'WARTE AUF AUTHENTIFIZIERUNG...',
        settingsBtn: '⚙ Einstellungen',
        shareLinkBtn: 'Link teilen',
        deleteBtn: 'Löschen',
        participantsTitle: 'Teilnehmer',
        participantsSub: 'Personen zu dieser Gruppe hinzufügen oder entfernen.',
        namePlaceholder: 'Name...',
        addBtn: 'Hinzufügen',
        saveMembersBtn: 'Teilnehmer speichern',
        newExpenseTitle: 'Neue Ausgabe',
        newExpenseSub: 'Eine geteilte Transaktion erfassen.',
        editExpenseTitle: 'Ausgabe bearbeiten',
        editExpenseSub: 'Details aktualisieren oder Eintrag löschen.',
        dateLabel: 'Datum',
        categoryLabel: 'Kategorie',
        descLabel: 'Beschreibung',
        descPlaceholder: 'z. B. Abendessen',
        amountLabel: 'Betrag',
        paidByLabel: 'Bezahlt von',
        splitBetweenLabel: 'Aufteilen auf:',
        selectAllBtn: 'Alle auswählen',
        recordExpenseBtn: 'Ausgabe speichern',
        updateExpenseBtn: 'Ausgabe aktualisieren',
        deleteExpenseBtn: 'Ausgabe löschen',
        cancelEditBtn: 'Abbrechen',
        settlementTitle: 'Ausgleichsmatrix',
        copySummaryBtn: 'Zusammenfassung kopieren',
        historyTitle: 'Verlauf',
        generateReportBtn: 'Bericht erstellen',
        printBtn: 'Drucken / PDF',
        settlementModalTitle: 'Zahlung erfassen',
        editSettlementModalTitle: 'Zahlung bearbeiten',
        payerLabel: 'Zahler:',
        payToLabel: 'An',
        savePaymentBtn: 'Zahlung speichern',
        deletePaymentBtn: 'Zahlung löschen',
        closeBtn: 'Schließen',
        tabCreate: 'Neu erstellen',
        tabRecall: 'Bestehendes öffnen',
        ledgerNameLabel: 'Name des Hauptbuchs',
        ledgerNamePh: 'z. B. abend-club',
        setPinLabel: '4-stellige PIN festlegen',
        initializeBtn: 'Hauptbuch anlegen',
        selectArchiveLabel: 'Archiv wählen',
        enterPinLabel: '4-stellige PIN eingeben',
        accessLedgerBtn: 'Hauptbuch öffnen',
        settingsModalTitle: 'Hauptbuch-Einstellungen',
        languageLabel: 'Sprache',
        currencyLabel: 'Währung',
        themeLabel: 'Design-Vorlage',
        saveSettingsBtn: 'Einstellungen speichern',
        shareLinkHeader: 'Link zum Hauptbuch teilen',
        shareLinkSub: 'Jeder mit diesem Link benötigt nur die 4-stellige PIN für den Zugriff.',
        copyBtn: 'Kopieren',
        copiedToast: 'In die Zwischenablage kopiert!',
        noParticipants: 'Noch keine Teilnehmer.',
        noExpenses: 'Noch keine Ausgaben erfasst.',
        allSettled: 'Alle Salden sind ausgeglichen!',
        owesText: 'schuldet',
        toText: 'an',
        clickToPay: 'Klicken, um Zahlung zu erfassen',
        clickToEditPayment: 'Klicken, um Zahlung zu bearbeiten',
        paymentBadge: 'AUSGLEICH',
        paymentDefaultDesc: 'Ausgleichszahlung',
        savingStatus: 'Synchronisiere mit Google Sheets...',
        savedStatus: 'In Google Sheets gespeichert!',
        errorStatus: 'Synchronisierungsfehler. Verbindung prüfen.',
        invalidPin: 'Bitte eine gültige 4-stellige PIN eingeben.',
        invalidLedgerName: 'Bitte einen gültigen Hauptbuchnamen eingeben.',
        invalidAmount: 'Bitte einen Betrag größer als 0 eingeben.',
        selectSplitError: 'Mindestens eine Person zum Teilen auswählen.',
        confirmDeleteLedger: 'Dieses gesamte Hauptbuch löschen? Dies kann nicht rückgängig gemacht werden.',
        confirmDeleteExpense: 'Diesen Eintrag löschen?',
        confirmDeletePayment: 'Diese Ausgleichszahlung löschen?',
        reportTitle: 'SPENSE HAUPTBUCH-BERICHT',
        reportNameLabel: 'Hauptbuch',
        reportGeneratedOn: 'Erstellt am',
        reportParticipants: 'Teilnehmer',
        reportTotalSpend: 'Gesamtausgaben',
        reportTotalSettled: 'Gesamtausgleich',
        reportSettlementMatrix: 'AUSGLEICHSMATRIX',
        reportPaymentsTitle: 'AUSGLEICHSZAHLUNGEN',
        reportHistoryTitle: 'EINZELTRANSAKTIONEN',
        reportPaidBy: 'Bezahlt von',
        reportSplitWith: 'Geteilt mit',
        noPaymentsRecorded: 'Noch keine Ausgleichszahlungen erfasst.',
        categories: {
            'Food & Dining': 'Essen & Trinken',
            'Groceries': 'Einkäufe',
            'Transport': 'Transport',
            'Accommodation': 'Unterkunft',
            'Entertainment': 'Freizeit',
            'Utilities': 'Nebenkosten',
            'Shopping': 'Shopping',
            'Settlement': 'Ausgleich',
            'Other': 'Sonstiges'
        },
        taglines: [
            { text: 'Gruppenausgaben ohne umständliches Rechnen teilen.', dir: 'left' },
            { text: 'Klare Salden. Schnelle Zahlungen. Kein Stress.', dir: 'right' },
            { text: 'Alle gemeinsamen Kosten in einem synchronisierten Buch.', dir: 'top' },
            { text: 'Reisen, Essen und Haushaltskosten mühelos verwalten.', dir: 'bottom' }
        ]
    }
};

/* ---------- Application State ---------- */
let currentTab = '';
let currentPin = '';
let currentLang = localStorage.getItem('spense_lang') || 'en';
let currentCurrency = localStorage.getItem('spense_currency') || 'USD';
let currentTheme = localStorage.getItem('spense_theme') || 'Silk';

let pendingLang = currentLang;
let pendingCurrency = currentCurrency;
let pendingTheme = currentTheme;

let ledgerData = {
    members: [],
    expenses: [],
    settings: {
        cardOrder: [...DEFAULT_CARD_ORDER]
    }
};

let pendingMembers = [];
let hasUnsavedMembers = false;

let editingExpenseIndex = null;

let settlementModalState = {
    mode: 'create',
    payer: '',
    receiver: '',
    amount: 0,
    date: '',
    expenseIndex: null
};

let taglineInterval = null;
let taglineStep = 0;

/* ---------- Initialization & Config ---------- */
document.addEventListener('DOMContentLoaded', async () => {
    applyTheme(currentTheme);
    applyLanguage(currentLang);
    applyCurrency(currentCurrency);
    populateCategorySelect();
    setDefaultDateInputs();
    initDragAndDropCards();
    initTaglineCarousel();

    await loadConfig();
    await loadArchiveList();

    const params = new URLSearchParams(window.location.search);
    const sharedLedger = params.get('ledger') || params.get('tab');
    if (sharedLedger) {
        switchModalTab('recall');
        const selectEl = document.getElementById('archiveSelect');
        if (selectEl) {
            const exists = Array.from(selectEl.options).some(opt => opt.value === sharedLedger);
            if (!exists) {
                const opt = document.createElement('option');
                opt.value = sharedLedger;
                opt.textContent = sharedLedger;
                selectEl.appendChild(opt);
            }
            selectEl.value = sharedLedger;
        }
        const pinInput = document.getElementById('recallLedgerPin');
        if (pinInput) pinInput.focus();
    }
});

async function loadConfig() {
    try {
        const res = await fetch(`${CONFIG_URL}?t=${Date.now()}`);
        if (res.ok) {
            const cfg = await res.json();
            if (cfg.apiUrl) API_URL = cfg.apiUrl.trim();
            else if (cfg.scriptUrl) API_URL = cfg.scriptUrl.trim();
            else if (cfg.webAppUrl) API_URL = cfg.webAppUrl.trim();
            else if (cfg.sheetUrl) API_URL = cfg.sheetUrl.trim();
        }
    } catch (_) {
        // Fallback to empty API_URL; local state will still work gracefully
    }
    if (!API_URL && window.SPENSE_API_URL) {
        API_URL = window.SPENSE_API_URL;
    }
}

async function apiRequest(payload = {}, method = 'POST') {
    if (!API_URL) {
        return { status: 'local', message: 'Local mode (no API_URL configured)' };
    }

    if (method === 'GET') {
        const cleanParams = {};
        Object.entries(payload).forEach(([k, v]) => {
            if (v !== undefined && v !== null) cleanParams[k] = v;
        });
        const qs = new URLSearchParams(cleanParams).toString();
        const separator = API_URL.includes('?') ? '&' : '?';
        const url = qs ? `${API_URL}${separator}${qs}` : API_URL;
        const res = await fetch(url);
        return await res.json();
    }

    const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
    });
    return await res.json();
}

function generateEntryId() {
    return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/* ---------- Welcome Carousel & 4-Directional Animation ---------- */
function initTaglineCarousel() {
    const spot = document.getElementById('taglineSpot');
    if (!spot) return;
    if (taglineInterval) clearInterval(taglineInterval);

    const renderSlide = () => {
        const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
        const slides = t.taglines || TRANSLATIONS['en'].taglines;
        const totalSteps = slides.length * 2;
        const step = taglineStep % totalSteps;
        taglineStep++;

        const isLogoStep = step % 2 === 0;
        const taglineItem = slides[Math.floor(step / 2)];

        spot.innerHTML = '';
        const wrapper = document.createElement('div');
        wrapper.className = 'w-full h-full flex items-center justify-center overflow-hidden px-2';

        if (isLogoStep) {
            const dirClass = `motion-${taglineItem?.dir || 'left'}`;
            wrapper.classList.add(dirClass);
            wrapper.innerHTML = `
                <img src="logo.png" alt="SPENSE" class="h-32 sm:h-36 w-auto max-w-full object-contain mx-auto block" onerror="this.outerHTML='<span class=\\'theme-font-head text-2xl sm:text-3xl font-black tracking-tight\\'>SPENSE</span>'">
            `;
        } else {
            const dirClass = `motion-${taglineItem?.dir || 'left'}`;
            wrapper.classList.add(dirClass);
            wrapper.innerHTML = `
                <p class="text-xs sm:text-sm font-extrabold leading-snug max-w-sm mx-auto text-center">${escapeHTML(taglineItem?.text || '')}</p>
            `;
        }

        spot.appendChild(wrapper);
    };

    renderSlide();
    taglineInterval = setInterval(renderSlide, 3200);
}

/* ---------- Language, Currency & Theme ---------- */
window.switchLanguage = function (lang) {
    if (!TRANSLATIONS[lang]) return;
    currentLang = lang;
    localStorage.setItem('spense_lang', lang);
    applyLanguage(lang);
    initTaglineCarousel();
    renderAll();
};

function applyLanguage(lang) {
    const t = TRANSLATIONS[lang] || TRANSLATIONS['en'];
    document.documentElement.lang = lang;

    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (t[key] !== undefined) {
            el.textContent = t[key];
        }
    });

    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const key = el.getAttribute('data-i18n-ph');
        if (t[key] !== undefined) {
            el.placeholder = t[key];
        }
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (t[key] !== undefined) {
            el.title = t[key];
        }
    });

    const selectedCat = document.getElementById('expenseCategory')?.value || 'Food & Dining';
    populateCategorySelect(selectedCat);
    updateExpenseFormHeader();
}

function getLocalizedCategory(cat) {
    if (!cat) return '';
    if (cat.toString().toLowerCase() === 'settlement') {
        return (TRANSLATIONS[currentLang]?.categories?.[SETTLEMENT_CATEGORY]) || SETTLEMENT_CATEGORY;
    }
    const map = TRANSLATIONS[currentLang]?.categories || {};
    return map[cat] || cat;
}

function populateCategorySelect(preserveValue = '') {
    const select = document.getElementById('expenseCategory');
    if (!select) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const catMap = t.categories || {};

    select.innerHTML = '';
    DEFAULT_CATEGORIES.forEach(catKey => {
        const opt = document.createElement('option');
        opt.value = catKey;
        opt.textContent = catMap[catKey] || catKey;
        select.appendChild(opt);
    });

    if (preserveValue && DEFAULT_CATEGORIES.includes(preserveValue)) {
        select.value = preserveValue;
    }
}

function applyCurrency(curr) {
    currentCurrency = CURRENCY_SYMBOLS[curr] ? curr : 'USD';
    localStorage.setItem('spense_currency', currentCurrency);
    const sym = getCurrencySymbol();
    document.querySelectorAll('#currencySymbol, #settlementCurrencySymbol').forEach(el => {
        el.textContent = sym;
    });
}

function getCurrencySymbol() {
    return CURRENCY_SYMBOLS[currentCurrency] || '$';
}

function applyTheme(theme) {
    const normalized = ['Silk', 'Toon', 'Neon'].includes(theme) ? theme : 'Silk';
    currentTheme = normalized;
    localStorage.setItem('spense_theme', normalized);
    document.documentElement.setAttribute('data-theme', normalized.toLowerCase());
}

/* ---------- Status Banner ---------- */
function setSyncStatus(type, message) {
    const banner = document.getElementById('syncStatusBanner');
    if (!banner) return;
    banner.classList.remove('hidden', 'status-saving', 'status-success', 'status-error');
    if (type === 'saving') banner.classList.add('status-saving');
    else if (type === 'success') banner.classList.add('status-success');
    else if (type === 'error') banner.classList.add('status-error');
    banner.textContent = message;

    if (type === 'success') {
        setTimeout(() => {
            banner.classList.add('hidden');
        }, 2800);
    }
}

function clearSyncStatus() {
    const banner = document.getElementById('syncStatusBanner');
    if (banner) banner.classList.add('hidden');
}

/* ---------- Modal Controls (Welcome, Settings, Share, Settlement) ---------- */
window.switchModalTab = function (tab) {
    const createSec = document.getElementById('createSection');
    const recallSec = document.getElementById('recallSection');
    const tabCreate = document.getElementById('tabCreateBtn');
    const tabRecall = document.getElementById('tabRecallBtn');

    if (tab === 'recall') {
        createSec?.classList.add('hidden');
        recallSec?.classList.remove('hidden');
        tabRecall?.classList.add('bg-amber-300', 'text-slate-900');
        tabRecall?.classList.remove('bg-transparent', 'text-slate-500');
        tabCreate?.classList.remove('bg-amber-300', 'text-slate-900');
        tabCreate?.classList.add('bg-transparent', 'text-slate-500');
        loadArchiveList();
    } else {
        recallSec?.classList.add('hidden');
        createSec?.classList.remove('hidden');
        tabCreate?.classList.add('bg-amber-300', 'text-slate-900');
        tabCreate?.classList.remove('bg-transparent', 'text-slate-500');
        tabRecall?.classList.remove('bg-amber-300', 'text-slate-900');
        tabRecall?.classList.add('bg-transparent', 'text-slate-500');
    }
};

window.goHome = function () {
    const modal = document.getElementById('welcomeModal');
    if (modal) modal.classList.remove('hidden');
    loadArchiveList();
};

async function loadArchiveList() {
    const selectEl = document.getElementById('archiveSelect');
    if (!selectEl) return;

    if (!API_URL) {
        selectEl.innerHTML = '<option value="">-- Local Mode --</option>';
        return;
    }

    try {
        const res = await apiRequest({ action: 'listLedgers' }, 'GET');
        const list = Array.isArray(res?.archives)
            ? res.archives
            : (Array.isArray(res?.ledgers) ? res.ledgers : (Array.isArray(res?.data) ? res.data : []));
        const currentVal = selectEl.value;
        selectEl.innerHTML = '';
        if (list.length === 0) {
            const opt = document.createElement('option');
            opt.value = '';
            opt.textContent = '-- No Archives Found --';
            selectEl.appendChild(opt);
        } else {
            list.forEach(name => {
                const opt = document.createElement('option');
                opt.value = name;
                opt.textContent = name;
                selectEl.appendChild(opt);
            });
            if (currentVal && list.includes(currentVal)) {
                selectEl.value = currentVal;
            }
        }
    } catch (_) {
        // Keep existing options if list call fails
    }
}

window.createNewLedger = async function () {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const nameInput = document.getElementById('newLedgerName');
    const pinInput = document.getElementById('newLedgerPin');
    const ledgerName = (nameInput?.value || '').trim();
    const pin = (pinInput?.value || '').trim();

    if (!ledgerName) {
        alert(t.invalidLedgerName);
        nameInput?.focus();
        return;
    }
    if (!/^\d{4}$/.test(pin)) {
        alert(t.invalidPin);
        pinInput?.focus();
        return;
    }

    currentTab = ledgerName;
    currentPin = pin;
    ledgerData = {
        members: [],
        expenses: [],
        settings: {
            lang: currentLang,
            currency: currentCurrency,
            theme: currentTheme,
            cardOrder: [...DEFAULT_CARD_ORDER]
        }
    };
    pendingMembers = [];
    hasUnsavedMembers = false;
    editingExpenseIndex = null;

    setSyncStatus('saving', t.savingStatus);
    try {
        if (API_URL) {
            const resp = await apiRequest({
                action: 'createLedger',
                name: ledgerName,
                tab: ledgerName,
                pin: pin,
                theme: currentTheme,
                currency: currentCurrency,
                language: currentLang,
                cardOrder: ledgerData.settings.cardOrder
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                alert(resp.message || t.errorStatus);
                return;
            }
            if (resp?.createdTab) {
                currentTab = resp.createdTab;
            }
        }
        completeAuthentication();
        setSyncStatus('success', t.savedStatus);
    } catch (_) {
        completeAuthentication();
        setSyncStatus('error', t.errorStatus);
    }
};

window.recallLedger = async function () {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const selectEl = document.getElementById('archiveSelect');
    const pinInput = document.getElementById('recallLedgerPin');
    const ledgerName = (selectEl?.value || '').trim();
    const pin = (pinInput?.value || '').trim();

    if (!ledgerName) {
        alert(t.invalidLedgerName);
        return;
    }
    if (!/^\d{4}$/.test(pin)) {
        alert(t.invalidPin);
        pinInput?.focus();
        return;
    }

    currentTab = ledgerName;
    currentPin = pin;
    editingExpenseIndex = null;

    setSyncStatus('saving', t.savingStatus);
    try {
        if (API_URL) {
            const resp = await apiRequest({
                tab: ledgerName,
                pin: pin
            }, 'GET');
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                alert(resp.message || t.invalidPin);
                return;
            }
            const payload = resp?.data || resp || {};
            ledgerData.members = Array.isArray(payload.members) ? payload.members.filter(Boolean) : [];
            ledgerData.expenses = Array.isArray(payload.expenses) ? normalizeExpensesList(payload.expenses) : [];
            ledgerData.settings = {
                ...(payload.settings || {}),
                lang: payload.language || payload.settings?.lang || currentLang,
                currency: payload.currency || payload.settings?.currency || currentCurrency,
                theme: payload.theme || payload.settings?.theme || currentTheme,
                cardOrder: Array.isArray(payload.cardOrder)
                    ? payload.cardOrder
                    : (payload.settings?.cardOrder || [...DEFAULT_CARD_ORDER])
            };

            if (ledgerData.settings.lang && TRANSLATIONS[ledgerData.settings.lang]) {
                currentLang = ledgerData.settings.lang;
                localStorage.setItem('spense_lang', currentLang);
                applyLanguage(currentLang);
            }
            if (ledgerData.settings.currency && CURRENCY_SYMBOLS[ledgerData.settings.currency]) {
                applyCurrency(ledgerData.settings.currency);
            }
            if (ledgerData.settings.theme) {
                applyTheme(ledgerData.settings.theme);
            }
        }

        pendingMembers = [...ledgerData.members];
        hasUnsavedMembers = false;
        completeAuthentication();
        clearSyncStatus();
    } catch (_) {
        setSyncStatus('error', t.errorStatus);
    }
};

function completeAuthentication() {
    document.getElementById('welcomeModal')?.classList.add('hidden');
    const nameEl = document.getElementById('activeLedgerName');
    if (nameEl) {
        nameEl.textContent = currentTab;
        nameEl.removeAttribute('data-i18n');
    }
    document.getElementById('btnOpenSettings')?.classList.remove('hidden');
    document.getElementById('btnOpenShare')?.classList.remove('hidden');
    document.getElementById('btnDeleteLedger')?.classList.remove('hidden');

    if (Array.isArray(ledgerData.settings?.cardOrder) && ledgerData.settings.cardOrder.length > 0) {
        applyCardOrder(ledgerData.settings.cardOrder);
    }

    renderAll();
}

window.deleteActiveLedger = async function () {
    if (!currentTab) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    if (!confirm(t.confirmDeleteLedger)) return;

    setSyncStatus('saving', t.savingStatus);
    try {
        if (API_URL) {
            const resp = await apiRequest({
                action: 'deleteLedger',
                tab: currentTab,
                pin: currentPin
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                return;
            }
        }
        currentTab = '';
        currentPin = '';
        ledgerData = { members: [], expenses: [], settings: { cardOrder: [...DEFAULT_CARD_ORDER] } };
        pendingMembers = [];
        hasUnsavedMembers = false;
        editingExpenseIndex = null;

        const nameEl = document.getElementById('activeLedgerName');
        if (nameEl) {
            nameEl.setAttribute('data-i18n', 'awaitingAuth');
            nameEl.textContent = t.awaitingAuth;
        }
        document.getElementById('btnOpenSettings')?.classList.add('hidden');
        document.getElementById('btnOpenShare')?.classList.add('hidden');
        document.getElementById('btnDeleteLedger')?.classList.add('hidden');

        renderAll();
        setSyncStatus('success', t.savedStatus);
        window.goHome();
    } catch (_) {
        setSyncStatus('error', t.errorStatus);
    }
};

/* ---------- Settings Modal ---------- */
window.openSettingsModal = function () {
    pendingLang = currentLang;
    pendingCurrency = currentCurrency;
    pendingTheme = currentTheme;
    syncSettingsModalButtons();
    document.getElementById('settingsModal')?.classList.remove('hidden');
};

window.closeSettingsModal = function () {
    document.getElementById('settingsModal')?.classList.add('hidden');
};

window.selectSettingsLang = function (lang) {
    pendingLang = lang;
    syncSettingsModalButtons();
};

window.selectSettingsCurrency = function (curr) {
    pendingCurrency = curr;
    syncSettingsModalButtons();
};

window.selectSettingsTheme = function (theme) {
    pendingTheme = theme;
    syncSettingsModalButtons();
};

function syncSettingsModalButtons() {
    ['tr', 'en', 'de'].forEach(l => {
        const btn = document.getElementById(`setLang${l.toUpperCase()}`);
        if (!btn) return;
        btn.classList.toggle('option-btn-selected', pendingLang === l);
    });

    ['USD', 'EUR', 'TRY'].forEach(c => {
        const btn = document.getElementById(`setCurr${c}`);
        if (!btn) return;
        btn.classList.toggle('option-btn-selected', pendingCurrency === c);
    });

    ['Silk', 'Toon', 'Neon'].forEach(th => {
        const btn = document.getElementById(`setTheme${th}`);
        if (!btn) return;
        btn.classList.toggle('option-btn-selected', pendingTheme === th);
    });
}

window.saveSettings = async function () {
    const t = TRANSLATIONS[pendingLang] || TRANSLATIONS['en'];
    currentLang = pendingLang;
    localStorage.setItem('spense_lang', currentLang);
    applyLanguage(currentLang);
    applyCurrency(pendingCurrency);
    applyTheme(pendingTheme);
    initTaglineCarousel();

    ledgerData.settings = {
        ...(ledgerData.settings || {}),
        lang: currentLang,
        currency: currentCurrency,
        theme: currentTheme
    };

    window.closeSettingsModal();
    renderAll();

    if (currentTab && API_URL) {
        setSyncStatus('saving', t.savingStatus);
        try {
            const resp = await apiRequest({
                action: 'updateSettings',
                tab: currentTab,
                pin: currentPin,
                currency: currentCurrency,
                theme: currentTheme,
                language: currentLang,
                cardOrder: ledgerData.settings.cardOrder || DEFAULT_CARD_ORDER
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                return;
            }
            setSyncStatus('success', t.savedStatus);
        } catch (_) {
            setSyncStatus('error', t.errorStatus);
        }
    }
};

/* ---------- Share Modal ---------- */
window.openShareModal = function () {
    if (!currentTab) return;
    const url = new URL(window.location.href);
    url.searchParams.set('tab', currentTab);
    const input = document.getElementById('shareLinkInput');
    if (input) input.value = url.toString();
    document.getElementById('shareModal')?.classList.remove('hidden');
};

window.closeShareModal = function () {
    document.getElementById('shareModal')?.classList.add('hidden');
};

window.copyShareLink = function () {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const input = document.getElementById('shareLinkInput');
    if (!input) return;
    input.select();
    navigator.clipboard?.writeText(input.value).catch(() => {
        document.execCommand('copy');
    });
    setSyncStatus('success', t.copiedToast);
};

/* ---------- Participants Management ---------- */
window.addMemberDirect = function () {
    const input = document.getElementById('memberName');
    if (!input) return;
    const rawName = input.value.trim();
    if (!rawName) return;

    const exists = pendingMembers.some(m => m.toLowerCase() === rawName.toLowerCase());
    if (!exists) {
        pendingMembers.push(rawName);
        hasUnsavedMembers = true;
    }

    input.value = '';
    renderMembers();
    syncSplitAndPayerOptions();
};

window.removeMemberDirect = function (index) {
    if (index < 0 || index >= pendingMembers.length) return;
    pendingMembers.splice(index, 1);
    hasUnsavedMembers = true;
    renderMembers();
    syncSplitAndPayerOptions();
};

window.saveMembers = async function () {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const previousMembers = [...ledgerData.members];
    const nextMembers = [...pendingMembers];

    ledgerData.members = [...nextMembers];
    hasUnsavedMembers = false;
    renderMembers();
    syncSplitAndPayerOptions();
    renderAll();

    if (currentTab && API_URL) {
        setSyncStatus('saving', t.savingStatus);
        try {
            const removed = previousMembers.filter(
                prev => !nextMembers.some(curr => curr.toLowerCase() === prev.toLowerCase())
            );
            const added = nextMembers.filter(
                curr => !previousMembers.some(prev => prev.toLowerCase() === curr.toLowerCase())
            );

            for (const name of removed) {
                const delResp = await apiRequest({
                    action: 'removeMember',
                    tab: currentTab,
                    pin: currentPin,
                    name
                });
                if (delResp && delResp.status === 'error') {
                    setSyncStatus('error', delResp.message || t.errorStatus);
                    return;
                }
            }

            if (added.length > 0) {
                const addResp = await apiRequest({
                    action: 'addMembers',
                    tab: currentTab,
                    pin: currentPin,
                    names: added
                });
                if (addResp && addResp.status === 'error') {
                    setSyncStatus('error', addResp.message || t.errorStatus);
                    return;
                }
            }

            setSyncStatus('success', t.savedStatus);
        } catch (_) {
            setSyncStatus('error', t.errorStatus);
        }
    }
};

function renderMembers() {
    const listEl = document.getElementById('memberList');
    const badgeEl = document.getElementById('memberCountBadge');
    const saveBtn = document.getElementById('btnSaveMembers');
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    const sourceList = hasUnsavedMembers ? pendingMembers : ledgerData.members;
    if (badgeEl) badgeEl.textContent = String(sourceList.length);
    if (saveBtn) saveBtn.classList.toggle('hidden', !hasUnsavedMembers);

    if (!listEl) return;
    if (sourceList.length === 0) {
        listEl.innerHTML = `<span class="text-xs opacity-60">${escapeHTML(t.noParticipants)}</span>`;
        return;
    }

    listEl.innerHTML = sourceList.map((member, idx) => `
        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-current/20 bg-current/5 font-bold text-xs">
            <span>${escapeHTML(member)}</span>
            <button type="button" onclick="window.removeMemberDirect(${idx})" class="hover:text-rose-500 font-black cursor-pointer leading-none" title="Remove">×</button>
        </span>
    `).join('');
}

function findMemberCanonical(name) {
    if (!name) return '';
    const all = Array.from(new Set([...(ledgerData.members || []), ...(pendingMembers || [])]));
    const found = all.find(m => m.toLowerCase() === name.toString().trim().toLowerCase());
    return found || name.toString().trim();
}

function syncSplitAndPayerOptions(selectedPayer = '', selectedSplits = null) {
    const paidBySel = document.getElementById('expensePaidBy');
    const splitBox = document.getElementById('splitCheckboxes');
    const members = hasUnsavedMembers ? pendingMembers : ledgerData.members;

    if (paidBySel) {
        const prevVal = selectedPayer || paidBySel.value;
        paidBySel.innerHTML = '';
        members.forEach(m => {
            const opt = document.createElement('option');
            opt.value = m;
            opt.textContent = m;
            paidBySel.appendChild(opt);
        });
        if (prevVal && members.includes(prevVal)) {
            paidBySel.value = prevVal;
        }
    }

    if (splitBox) {
        const checkedSet = new Set(
            Array.isArray(selectedSplits)
                ? selectedSplits.map(s => findMemberCanonical(s))
                : members
        );
        splitBox.innerHTML = '';
        members.forEach((m, i) => {
            const id = `split_chk_${i}`;
            const isChecked = checkedSet.has(m);
            const label = document.createElement('label');
            label.setAttribute('for', id);
            label.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border border-current/20 bg-current/5 font-bold cursor-pointer select-none';
            label.innerHTML = `
                <input id="${id}" type="checkbox" value="${escapeHTML(m)}" ${isChecked ? 'checked' : ''} class="split-member-checkbox accent-emerald-500 cursor-pointer">
                <span>${escapeHTML(m)}</span>
            `;
            splitBox.appendChild(label);
        });
    }
}

window.selectAllSplits = function () {
    document.querySelectorAll('.split-member-checkbox').forEach(chk => {
        chk.checked = true;
    });
};

/* ---------- Expense & Settlement Normalization ---------- */
function normalizeCategoryValue(rawCategory) {
    if (!rawCategory) return 'Other';
    const clean = rawCategory.toString().trim();
    if (clean.toLowerCase() === 'settlement') {
        return SETTLEMENT_CATEGORY;
    }
    const matched = DEFAULT_CATEGORIES.find(c => c.toLowerCase() === clean.toLowerCase());
    return matched || clean;
}

function isSettlementItem(item) {
    if (!item) return false;
    const cat = (item.category || '').toString().trim().toLowerCase();
    return cat === 'settlement' || item.isSettlement === true;
}

function normalizeExpensesList(list) {
    return list.map(item => {
        const isSettle = isSettlementItem(item);
        const category = isSettle ? SETTLEMENT_CATEGORY : normalizeCategoryValue(item.category);
        const splitArr = Array.isArray(item.splitWith)
            ? item.splitWith
            : (Array.isArray(item.splitBetween) ? item.splitBetween : []);
        return {
            ...item,
            id: item.id ? String(item.id) : generateEntryId(),
            date: formatToISODate(item.date),
            category,
            isSettlement: isSettle,
            amount: parseFloat(item.amount) || 0,
            paidBy: findMemberCanonical(item.paidBy),
            splitWith: splitArr.map(s => findMemberCanonical(s))
        };
    });
}

/* ---------- Expense CRUD & Form Mode ---------- */
function updateExpenseFormHeader() {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const titleEl = document.getElementById('expenseFormTitle');
    const subEl = document.getElementById('expenseFormSub');
    const actionsEl = document.getElementById('expenseFormActions');

    if (editingExpenseIndex !== null && ledgerData.expenses[editingExpenseIndex]) {
        if (titleEl) titleEl.textContent = t.editExpenseTitle;
        if (subEl) subEl.textContent = t.editExpenseSub;
        if (actionsEl) {
            actionsEl.innerHTML = `
                <div class="flex flex-wrap gap-2">
                    <button id="btnUpdateExpense" type="button" onclick="window.updateExpense()" class="flex-1 theme-btn bg-emerald-400 hover:bg-emerald-500 text-slate-900 py-3 text-xs font-black uppercase rounded-xl cursor-pointer">${escapeHTML(t.updateExpenseBtn)}</button>
                    <button id="btnDeleteExpense" type="button" onclick="window.deleteExpense(${editingExpenseIndex})" class="theme-btn bg-rose-500 hover:bg-rose-600 text-white px-4 py-3 text-xs font-black uppercase rounded-xl cursor-pointer">${escapeHTML(t.deleteExpenseBtn)}</button>
                    <button id="btnCancelEditExpense" type="button" onclick="window.cancelEditExpense()" class="theme-btn bg-slate-200 hover:bg-slate-300 text-slate-800 px-4 py-3 text-xs font-black uppercase rounded-xl cursor-pointer">${escapeHTML(t.cancelEditBtn)}</button>
                </div>
            `;
        }
    } else {
        if (titleEl) titleEl.textContent = t.newExpenseTitle;
        if (subEl) subEl.textContent = t.newExpenseSub;
        if (actionsEl) {
            actionsEl.innerHTML = `
                <button id="btnRecordExpense" type="button" onclick="window.addExpense()" class="w-full theme-btn py-3 text-sm font-extrabold cursor-pointer rounded-xl">${escapeHTML(t.recordExpenseBtn)}</button>
            `;
        }
    }
}

function collectExpenseFormInput(existingId = '') {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const dateVal = formatToISODate(document.getElementById('expenseDate')?.value);
    const rawCat = document.getElementById('expenseCategory')?.value || 'Other';
    const category = normalizeCategoryValue(rawCat);
    const descVal = (document.getElementById('expenseDesc')?.value || '').trim();
    const amountVal = parseFloat(document.getElementById('expenseAmount')?.value);
    const paidByVal = findMemberCanonical(document.getElementById('expensePaidBy')?.value || '');
    const splitWith = Array.from(document.querySelectorAll('.split-member-checkbox:checked')).map(el => findMemberCanonical(el.value));

    if (!amountVal || isNaN(amountVal) || amountVal <= 0) {
        alert(t.invalidAmount);
        return null;
    }
    if (splitWith.length === 0) {
        alert(t.selectSplitError);
        return null;
    }

    return {
        id: existingId || generateEntryId(),
        date: dateVal,
        category,
        isSettlement: category === SETTLEMENT_CATEGORY,
        desc: descVal || (category === SETTLEMENT_CATEGORY ? t.paymentDefaultDesc : category),
        amount: Number(amountVal.toFixed(2)),
        paidBy: paidByVal,
        splitWith
    };
}

window.addExpense = async function () {
    const entry = collectExpenseFormInput();
    if (!entry) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    ledgerData.expenses.unshift(entry);
    resetExpenseForm();
    renderAll();

    if (currentTab && API_URL) {
        setSyncStatus('saving', t.savingStatus);
        try {
            const resp = await apiRequest({
                action: 'addExpense',
                tab: currentTab,
                pin: currentPin,
                id: entry.id,
                date: entry.date,
                category: entry.category,
                desc: entry.desc,
                amount: entry.amount,
                paidBy: entry.paidBy,
                splitWith: entry.splitWith
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                return;
            }
            setSyncStatus('success', t.savedStatus);
        } catch (_) {
            setSyncStatus('error', t.errorStatus);
        }
    }
};

window.startEditExpense = function (index) {
    const item = ledgerData.expenses[index];
    if (!item) return;

    if (isSettlementItem(item)) {
        openEditSettlementModal(index);
        return;
    }

    editingExpenseIndex = index;
    updateExpenseFormHeader();

    const dateEl = document.getElementById('expenseDate');
    const catEl = document.getElementById('expenseCategory');
    const descEl = document.getElementById('expenseDesc');
    const amtEl = document.getElementById('expenseAmount');

    if (dateEl) dateEl.value = formatToISODate(item.date);
    if (catEl) {
        const normCat = normalizeCategoryValue(item.category);
        if (!Array.from(catEl.options).some(o => o.value === normCat)) {
            const opt = document.createElement('option');
            opt.value = normCat;
            opt.textContent = getLocalizedCategory(normCat);
            catEl.appendChild(opt);
        }
        catEl.value = normCat;
    }
    if (descEl) descEl.value = item.desc || '';
    if (amtEl) amtEl.value = item.amount || '';

    const splitArr = Array.isArray(item.splitWith) ? item.splitWith : (item.splitBetween || []);
    syncSplitAndPayerOptions(item.paidBy, splitArr);

    document.getElementById('expenseFormSection')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
};

window.cancelEditExpense = function () {
    editingExpenseIndex = null;
    resetExpenseForm();
    updateExpenseFormHeader();
};

window.updateExpense = async function () {
    if (editingExpenseIndex === null || !ledgerData.expenses[editingExpenseIndex]) return;
    const currentItem = ledgerData.expenses[editingExpenseIndex];
    const updated = collectExpenseFormInput(currentItem.id);
    if (!updated) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    const targetIndex = editingExpenseIndex;
    ledgerData.expenses[targetIndex] = updated;
    editingExpenseIndex = null;
    resetExpenseForm();
    updateExpenseFormHeader();
    renderAll();

    if (currentTab && API_URL) {
        setSyncStatus('saving', t.savingStatus);
        try {
            const resp = await apiRequest({
                action: 'updateExpense',
                tab: currentTab,
                pin: currentPin,
                id: updated.id,
                date: updated.date,
                category: updated.category,
                desc: updated.desc,
                amount: updated.amount,
                paidBy: updated.paidBy,
                splitWith: updated.splitWith
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                return;
            }
            setSyncStatus('success', t.savedStatus);
        } catch (_) {
            setSyncStatus('error', t.errorStatus);
        }
    }
};

window.deleteExpense = async function (index) {
    if (index < 0 || index >= ledgerData.expenses.length) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    if (!confirm(t.confirmDeleteExpense)) return;

    const targetItem = ledgerData.expenses[index];
    ledgerData.expenses.splice(index, 1);
    if (editingExpenseIndex === index) {
        editingExpenseIndex = null;
        resetExpenseForm();
        updateExpenseFormHeader();
    }
    renderAll();

    if (currentTab && API_URL && targetItem?.id) {
        setSyncStatus('saving', t.savingStatus);
        try {
            const resp = await apiRequest({
                action: 'deleteExpense',
                tab: currentTab,
                pin: currentPin,
                id: targetItem.id
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                return;
            }
            setSyncStatus('success', t.savedStatus);
        } catch (_) {
            setSyncStatus('error', t.errorStatus);
        }
    }
};

function resetExpenseForm() {
    setDefaultDateInputs();
    const catEl = document.getElementById('expenseCategory');
    const descEl = document.getElementById('expenseDesc');
    const amtEl = document.getElementById('expenseAmount');
    if (catEl) catEl.value = DEFAULT_CATEGORIES[0];
    if (descEl) descEl.value = '';
    if (amtEl) amtEl.value = '';
    syncSplitAndPayerOptions();
}

/* ---------- Settlement Calculation & Modal (Create / Edit / Delete) ---------- */
function computeNetBalances() {
    const members = Array.from(new Set([...(ledgerData.members || [])]));
    const balances = {};
    members.forEach(m => { balances[m] = 0; });

    ledgerData.expenses.forEach(item => {
        const amt = parseFloat(item.amount) || 0;
        if (amt <= 0) return;

        const payer = findMemberCanonical(item.paidBy);
        if (payer && balances[payer] === undefined) balances[payer] = 0;

        if (isSettlementItem(item)) {
            const splitArr = Array.isArray(item.splitWith) ? item.splitWith : (item.splitBetween || []);
            const receiver = splitArr.length > 0 ? findMemberCanonical(splitArr[0]) : '';
            if (payer) balances[payer] += amt;
            if (receiver) {
                if (balances[receiver] === undefined) balances[receiver] = 0;
                balances[receiver] -= amt;
            }
        } else {
            const splitArr = Array.isArray(item.splitWith) ? item.splitWith : (item.splitBetween || []);
            if (splitArr.length === 0) return;
            const share = amt / splitArr.length;
            if (payer) balances[payer] += amt;
            splitArr.forEach(person => {
                const canonical = findMemberCanonical(person);
                if (balances[canonical] === undefined) balances[canonical] = 0;
                balances[canonical] -= share;
            });
        }
    });

    return balances;
}

function computeSettlementTransfers() {
    const balances = computeNetBalances();
    const debtors = [];
    const creditors = [];

    Object.entries(balances).forEach(([person, net]) => {
        const rounded = Math.round(net * 100) / 100;
        if (rounded < -0.009) {
            debtors.push({ person, amount: Math.abs(rounded) });
        } else if (rounded > 0.009) {
            creditors.push({ person, amount: rounded });
        }
    });

    const transfers = [];
    let i = 0;
    let j = 0;

    while (i < debtors.length && j < creditors.length) {
        const payAmt = Math.min(debtors[i].amount, creditors[j].amount);
        const cleanAmt = Math.round(payAmt * 100) / 100;
        if (cleanAmt > 0) {
            transfers.push({
                from: debtors[i].person,
                to: creditors[j].person,
                amount: cleanAmt
            });
        }
        debtors[i].amount = Math.round((debtors[i].amount - cleanAmt) * 100) / 100;
        creditors[j].amount = Math.round((creditors[j].amount - cleanAmt) * 100) / 100;

        if (debtors[i].amount <= 0.009) i++;
        if (creditors[j].amount <= 0.009) j++;
    }

    return transfers;
}

function calculateSettlement() {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const sym = getCurrencySymbol();
    return computeSettlementTransfers().map(tr =>
        `${tr.from} ${t.owesText} ${sym}${tr.amount.toFixed(2)} ${t.toText} ${tr.to}`
    );
}

window.openSettlementModal = function (payer, receiver, suggestedAmount = 0) {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    settlementModalState = {
        mode: 'create',
        payer: findMemberCanonical(payer),
        receiver: findMemberCanonical(receiver),
        amount: Number(parseFloat(suggestedAmount || 0).toFixed(2)),
        date: formatToISODate(new Date()),
        expenseIndex: null
    };

    const titleEl = document.getElementById('settlementModalTitle');
    if (titleEl) titleEl.textContent = t.settlementModalTitle;

    const payerEl = document.getElementById('settlementPayerDisplay');
    if (payerEl) payerEl.textContent = settlementModalState.payer;

    const dateEl = document.getElementById('settlementDate');
    if (dateEl) dateEl.value = settlementModalState.date;

    const toEl = document.getElementById('settlementToInput');
    if (toEl) toEl.value = settlementModalState.receiver;

    const amtEl = document.getElementById('settlementAmountInput');
    if (amtEl) amtEl.value = settlementModalState.amount > 0 ? settlementModalState.amount.toFixed(2) : '';

    const delBtn = document.getElementById('btnDeleteSettlement');
    if (delBtn) delBtn.classList.add('hidden');

    document.getElementById('settlementModal')?.classList.remove('hidden');
};

function openEditSettlementModal(expenseIndex) {
    const item = ledgerData.expenses[expenseIndex];
    if (!item) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    const splitArr = Array.isArray(item.splitWith) ? item.splitWith : (item.splitBetween || []);
    const receiver = splitArr.length > 0 ? findMemberCanonical(splitArr[0]) : '';

    settlementModalState = {
        mode: 'edit',
        payer: findMemberCanonical(item.paidBy),
        receiver,
        amount: parseFloat(item.amount) || 0,
        date: formatToISODate(item.date),
        expenseIndex
    };

    const titleEl = document.getElementById('settlementModalTitle');
    if (titleEl) titleEl.textContent = t.editSettlementModalTitle;

    const payerEl = document.getElementById('settlementPayerDisplay');
    if (payerEl) payerEl.textContent = settlementModalState.payer;

    const dateEl = document.getElementById('settlementDate');
    if (dateEl) dateEl.value = settlementModalState.date;

    const toEl = document.getElementById('settlementToInput');
    if (toEl) toEl.value = settlementModalState.receiver;

    const amtEl = document.getElementById('settlementAmountInput');
    if (amtEl) amtEl.value = settlementModalState.amount > 0 ? settlementModalState.amount.toFixed(2) : '';

    const delBtn = document.getElementById('btnDeleteSettlement');
    if (delBtn) delBtn.classList.remove('hidden');

    document.getElementById('settlementModal')?.classList.remove('hidden');
}

window.closeSettlementModal = function () {
    document.getElementById('settlementModal')?.classList.add('hidden');
    settlementModalState.expenseIndex = null;
    const delBtn = document.getElementById('btnDeleteSettlement');
    if (delBtn) delBtn.classList.add('hidden');
};

window.submitSettlementPayment = async function () {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const dateVal = formatToISODate(document.getElementById('settlementDate')?.value);
    const receiverVal = findMemberCanonical(document.getElementById('settlementToInput')?.value || settlementModalState.receiver);
    const payerVal = findMemberCanonical(settlementModalState.payer);
    const amtVal = parseFloat(document.getElementById('settlementAmountInput')?.value);

    if (!amtVal || isNaN(amtVal) || amtVal <= 0) {
        alert(t.invalidAmount);
        return;
    }

    const isEdit = settlementModalState.mode === 'edit' && settlementModalState.expenseIndex !== null;
    const targetIdx = settlementModalState.expenseIndex;
    const existingRecord = isEdit ? ledgerData.expenses[targetIdx] : null;

    const paymentRecord = {
        id: existingRecord?.id || generateEntryId(),
        date: dateVal,
        category: SETTLEMENT_CATEGORY,
        isSettlement: true,
        desc: `${payerVal} ${t.toText} ${receiverVal}`,
        amount: Number(amtVal.toFixed(2)),
        paidBy: payerVal,
        splitWith: receiverVal ? [receiverVal] : []
    };

    if (isEdit && ledgerData.expenses[targetIdx]) {
        ledgerData.expenses[targetIdx] = paymentRecord;
    } else {
        ledgerData.expenses.unshift(paymentRecord);
    }

    window.closeSettlementModal();
    renderAll();

    if (currentTab && API_URL) {
        setSyncStatus('saving', t.savingStatus);
        try {
            const resp = await apiRequest({
                action: isEdit ? 'updateExpense' : 'addExpense',
                tab: currentTab,
                pin: currentPin,
                id: paymentRecord.id,
                date: paymentRecord.date,
                category: SETTLEMENT_CATEGORY,
                desc: paymentRecord.desc,
                amount: paymentRecord.amount,
                paidBy: paymentRecord.paidBy,
                splitWith: paymentRecord.splitWith
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                return;
            }
            setSyncStatus('success', t.savedStatus);
        } catch (_) {
            setSyncStatus('error', t.errorStatus);
        }
    }
};

window.deleteSettlementPayment = async function () {
    if (settlementModalState.mode !== 'edit' || settlementModalState.expenseIndex === null) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    if (!confirm(t.confirmDeletePayment)) return;

    const targetIdx = settlementModalState.expenseIndex;
    if (targetIdx < 0 || targetIdx >= ledgerData.expenses.length) return;

    const targetItem = ledgerData.expenses[targetIdx];
    ledgerData.expenses.splice(targetIdx, 1);
    if (editingExpenseIndex === targetIdx) {
        editingExpenseIndex = null;
        resetExpenseForm();
        updateExpenseFormHeader();
    }

    window.closeSettlementModal();
    renderAll();

    if (currentTab && API_URL && targetItem?.id) {
        setSyncStatus('saving', t.savingStatus);
        try {
            const resp = await apiRequest({
                action: 'deleteExpense',
                tab: currentTab,
                pin: currentPin,
                id: targetItem.id
            });
            if (resp && resp.status === 'error') {
                setSyncStatus('error', resp.message || t.errorStatus);
                return;
            }
            setSyncStatus('success', t.savedStatus);
        } catch (_) {
            setSyncStatus('error', t.errorStatus);
        }
    }
};

/* ---------- Rendering Settlement & History ---------- */
function renderSettlement() {
    const container = document.getElementById('settlementList');
    if (!container) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const sym = getCurrencySymbol();
    const transfers = computeSettlementTransfers();

    if (transfers.length === 0) {
        container.innerHTML = `<p class="text-xs opacity-70 py-2">${escapeHTML(t.allSettled)}</p>`;
        return;
    }

    container.innerHTML = transfers.map(tr => `
        <div
            role="button"
            tabindex="0"
            onclick="window.openSettlementModal('${escapeAttr(tr.from)}', '${escapeAttr(tr.to)}', ${tr.amount})"
            onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();window.openSettlementModal('${escapeAttr(tr.from)}', '${escapeAttr(tr.to)}', ${tr.amount});}"
            class="settlement-row flex items-center justify-between gap-2 p-3 rounded-xl border border-current/15 bg-current/5">
            <div class="font-bold">
                <span class="font-black">${escapeHTML(tr.from)}</span>
                <span class="opacity-70 mx-1">${escapeHTML(t.owesText)}</span>
                <span class="font-black text-emerald-500">${sym}${tr.amount.toFixed(2)}</span>
                <span class="opacity-70 mx-1">${escapeHTML(t.toText)}</span>
                <span class="font-black">${escapeHTML(tr.to)}</span>
            </div>
            <span class="text-[11px] font-extrabold opacity-75 whitespace-nowrap">${escapeHTML(t.clickToPay)}</span>
        </div>
    `).join('');
}

function renderHistory() {
    const listEl = document.getElementById('expenseHistory');
    const badgeEl = document.getElementById('expenseCountBadge');
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const sym = getCurrencySymbol();

    if (badgeEl) badgeEl.textContent = String(ledgerData.expenses.length);
    if (!listEl) return;

    if (ledgerData.expenses.length === 0) {
        listEl.innerHTML = `<li class="text-xs opacity-60 py-2">${escapeHTML(t.noExpenses)}</li>`;
        return;
    }

    listEl.innerHTML = ledgerData.expenses.map((item, idx) => {
        const isPay = isSettlementItem(item);
        const splitArr = Array.isArray(item.splitWith) ? item.splitWith : (item.splitBetween || []);
        const splitText = splitArr.map(s => findMemberCanonical(s)).join(', ');
        const catLabel = isPay ? t.paymentBadge : getLocalizedCategory(item.category);
        const hintText = isPay ? t.clickToEditPayment : '';

        return `
            <li
                onclick="window.startEditExpense(${idx})"
                class="flex items-center justify-between gap-3 p-3 rounded-xl border border-current/15 bg-current/5 hover:bg-current/10 transition cursor-pointer ${isPay ? 'settlement-row' : ''}">
                <div class="min-w-0 flex-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                        <span class="font-mono text-[11px] opacity-70">${escapeHTML(formatToISODate(item.date))}</span>
                        <span class="px-2 py-0.5 rounded-md text-[10px] font-black uppercase ${isPay ? 'bg-emerald-500/20 text-emerald-400' : 'bg-current/10'}">${escapeHTML(catLabel)}</span>
                        <span class="font-extrabold truncate">${escapeHTML(item.desc || '')}</span>
                    </div>
                    <div class="text-[11px] opacity-75 mt-1 truncate">
                        <span>${escapeHTML(t.reportPaidBy)}: <strong>${escapeHTML(findMemberCanonical(item.paidBy))}</strong></span>
                        ${splitText ? `<span class="mx-1.5">•</span><span>${escapeHTML(t.reportSplitWith)}: ${escapeHTML(splitText)}</span>` : ''}
                        ${hintText ? `<span class="mx-1.5">•</span><span class="italic">${escapeHTML(hintText)}</span>` : ''}
                    </div>
                </div>
                <div class="text-right font-black text-sm whitespace-nowrap ${isPay ? 'text-emerald-500' : ''}">
                    ${sym}${(parseFloat(item.amount) || 0).toFixed(2)}
                </div>
            </li>
        `;
    }).join('');
}

function renderAll() {
    renderMembers();
    syncSplitAndPayerOptions();
    renderSettlement();
    renderHistory();
}

/* ---------- Summary Copy & A4 Printable Report Generation ---------- */
window.copySettlementSummary = function () {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const lines = calculateSettlement();
    const text = lines.length > 0 ? lines.join('\n') : t.allSettled;
    navigator.clipboard?.writeText(text).catch(() => {});
    setSyncStatus('success', t.copiedToast);
};

function formatCompactDate(rawDate = new Date()) {
    const iso = formatToISODate(rawDate);
    return iso.replace(/-/g, '');
}

window.generateLedgerReport = function () {
    if (!currentTab) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const sym = getCurrencySymbol();

    const safeLedgerName = currentTab.toString().trim();
    const reportTabTitle = `${formatCompactDate(new Date())}-${safeLedgerName}`;
    const printLabel = t.printBtn || 'Yazdır';

    const expensesOnly = ledgerData.expenses.filter(e => !isSettlementItem(e));
    const paymentsOnly = ledgerData.expenses.filter(e => isSettlementItem(e));

    let totalSpent = 0;
    expensesOnly.forEach(e => { totalSpent += (parseFloat(e.amount) || 0); });

    let totalSettled = 0;
    paymentsOnly.forEach(p => { totalSettled += (parseFloat(p.amount) || 0); });

    const settlement = calculateSettlement();
    const settlementItemsHtml = settlement.length > 0
        ? `<ul>${settlement.map(s => `<li>${escapeHTML(s)}</li>`).join('')}</ul>`
        : `<p>${escapeHTML(t.allSettled)}</p>`;

    const paymentsHtml = paymentsOnly.length > 0
        ? `<table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>${escapeHTML(t.dateLabel)}</th>
                    <th>${escapeHTML(t.payerLabel.replace(':', ''))}</th>
                    <th>${escapeHTML(t.payToLabel)}</th>
                    <th>${escapeHTML(t.amountLabel)}</th>
                </tr>
            </thead>
            <tbody>
                ${paymentsOnly.map((p, idx) => {
                    const payer = findMemberCanonical(p.paidBy);
                    const splitArr = Array.isArray(p.splitWith) ? p.splitWith : (p.splitBetween || []);
                    const receiver = splitArr.length > 0 ? findMemberCanonical(splitArr[0]) : '';
                    return `<tr>
                        <td>${idx + 1}</td>
                        <td>${escapeHTML(formatToISODate(p.date))}</td>
                        <td>${escapeHTML(payer)}</td>
                        <td>${escapeHTML(receiver)}</td>
                        <td>${escapeHTML(sym)}${(parseFloat(p.amount) || 0).toFixed(2)}</td>
                    </tr>`;
                }).join('')}
            </tbody>
        </table>`
        : `<p>${escapeHTML(t.noPaymentsRecorded)}</p>`;

    const historyHtml = expensesOnly.length > 0
        ? `<table>
            <thead>
                <tr>
                    <th>#</th>
                    <th>${escapeHTML(t.dateLabel)}</th>
                    <th>${escapeHTML(t.categoryLabel)}</th>
                    <th>${escapeHTML(t.descLabel)}</th>
                    <th>${escapeHTML(t.reportPaidBy)}</th>
                    <th>${escapeHTML(t.reportSplitWith)}</th>
                    <th>${escapeHTML(t.amountLabel)}</th>
                </tr>
            </thead>
            <tbody>
                ${expensesOnly.map((e, idx) => {
                    const splitArr = Array.isArray(e.splitWith) ? e.splitWith : (e.splitBetween || []);
                    const splitStr = splitArr.map(s => findMemberCanonical(s)).join(', ');
                    return `<tr>
                        <td>${idx + 1}</td>
                        <td>${escapeHTML(formatToISODate(e.date))}</td>
                        <td>${escapeHTML(getLocalizedCategory(e.category))}</td>
                        <td>${escapeHTML(e.desc || '')}</td>
                        <td>${escapeHTML(findMemberCanonical(e.paidBy))}</td>
                        <td>${escapeHTML(splitStr)}</td>
                        <td>${escapeHTML(sym)}${(parseFloat(e.amount) || 0).toFixed(2)}</td>
                    </tr>`;
                }).join('')}
            </tbody>
        </table>`
        : `<p>${escapeHTML(t.noExpenses)}</p>`;

    const htmlDoc = `<!DOCTYPE html>
<html lang="${escapeHTML(currentLang)}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHTML(reportTabTitle)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm;
    }
    * {
      box-sizing: border-box;
      color: #000000 !important;
      background-color: transparent !important;
      box-shadow: none !important;
      text-shadow: none !important;
    }
    html, body {
      margin: 0;
      padding: 0;
      background: #ffffff !important;
      color: #000000 !important;
      font-family: Arial, Helvetica, sans-serif;
      font-size: 11pt;
      line-height: 1.45;
    }
    .print-bar {
      position: sticky;
      top: 0;
      z-index: 10;
      display: flex;
      justify-content: flex-end;
      padding: 10px 16px;
      background: #ffffff !important;
      border-bottom: 1px solid #000000;
    }
    .print-btn {
      background: #ffffff !important;
      color: #000000 !important;
      border: 1.5px solid #000000 !important;
      padding: 6px 16px;
      font-size: 11pt;
      font-weight: 700;
      cursor: pointer;
      border-radius: 4px;
    }
    .print-btn:hover {
      background: #f0f0f0 !important;
    }
    .a4-container {
      width: 100%;
      max-width: 210mm;
      margin: 0 auto;
      padding: 16px 20px 32px;
      background: #ffffff !important;
      color: #000000 !important;
    }
    h1 {
      margin: 0 0 12px;
      font-size: 16pt;
      border-bottom: 2px solid #000000;
      padding-bottom: 6px;
    }
    h2 {
      margin: 18px 0 8px;
      font-size: 12pt;
      border-bottom: 1px solid #000000;
      padding-bottom: 4px;
    }
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 6px 16px;
      margin-bottom: 12px;
      font-size: 10.5pt;
    }
    ul {
      margin: 6px 0;
      padding-left: 20px;
    }
    li {
      margin-bottom: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 6px;
      font-size: 10pt;
    }
    th, td {
      border: 1px solid #000000;
      padding: 5px 7px;
      text-align: left;
      vertical-align: top;
    }
    th {
      font-weight: 700;
    }
    @media print {
      .no-print {
        display: none !important;
      }
      .a4-container {
        max-width: none;
        width: 100%;
        padding: 0;
      }
    }
  </style>
</head>
<body>
  <div class="print-bar no-print">
    <button type="button" class="print-btn" onclick="window.print()">${escapeHTML(printLabel)}</button>
  </div>
  <main class="a4-container">
    <h1>${escapeHTML(t.reportTitle)}</h1>
    <div class="meta-grid">
      <div><strong>${escapeHTML(t.reportNameLabel)}:</strong> ${escapeHTML(safeLedgerName)}</div>
      <div><strong>${escapeHTML(t.reportGeneratedOn)}:</strong> ${escapeHTML(new Date().toLocaleString())}</div>
      <div><strong>${escapeHTML(t.reportParticipants)}:</strong> ${escapeHTML(ledgerData.members.join(', ') || '-')}</div>
      <div><strong>${escapeHTML(t.reportTotalSpend)}:</strong> ${escapeHTML(sym)}${totalSpent.toFixed(2)}</div>
      <div><strong>${escapeHTML(t.reportTotalSettled)}:</strong> ${escapeHTML(sym)}${totalSettled.toFixed(2)}</div>
    </div>

    <h2>${escapeHTML(t.reportSettlementMatrix)}</h2>
    ${settlementItemsHtml}

    <h2>${escapeHTML(t.reportPaymentsTitle)}</h2>
    ${paymentsHtml}

    <h2>${escapeHTML(t.reportHistoryTitle)}</h2>
    ${historyHtml}
  </main>
</body>
</html>`;

    const blob = new Blob([htmlDoc], { type: 'text/html;charset=utf-8' });
    const reportUrl = URL.createObjectURL(blob);
    const reportWin = window.open(reportUrl, '_blank');
    if (reportWin) {
        reportWin.document.title = reportTabTitle;
    }
};

/* ---------- Card Drag-and-Drop Reordering ---------- */
function initDragAndDropCards() {
    const container = document.getElementById('appContainer');
    if (!container) return;

    let draggedCard = null;

    container.querySelectorAll('.card-drag-handle').forEach(handle => {
        handle.addEventListener('dragstart', e => {
            const card = handle.closest('[data-card-id]');
            if (!card) return;
            draggedCard = card;
            card.style.opacity = '0.5';
            if (e.dataTransfer) {
                e.dataTransfer.effectAllowed = 'move';
                e.dataTransfer.setData('text/plain', card.getAttribute('data-card-id') || '');
            }
        });

        handle.addEventListener('dragend', () => {
            if (draggedCard) {
                draggedCard.style.opacity = '';
                draggedCard = null;
            }
        });
    });

    container.addEventListener('dragover', e => {
        e.preventDefault();
        if (!draggedCard) return;
        const targetCard = e.target.closest('[data-card-id]');
        if (!targetCard || targetCard === draggedCard) return;

        const rect = targetCard.getBoundingClientRect();
        const after = (e.clientY - rect.top) > rect.height / 2;
        if (after) {
            targetCard.after(draggedCard);
        } else {
            targetCard.before(draggedCard);
        }
    });

    container.addEventListener('drop', async e => {
        e.preventDefault();
        if (!draggedCard) return;
        draggedCard.style.opacity = '';
        draggedCard = null;

        const order = Array.from(container.querySelectorAll('[data-card-id]'))
            .map(el => el.getAttribute('data-card-id'))
            .filter(Boolean);

        ledgerData.settings = {
            ...(ledgerData.settings || {}),
            cardOrder: order
        };

        if (currentTab && API_URL) {
            try {
                await apiRequest({
                    action: 'updateSettings',
                    tab: currentTab,
                    pin: currentPin,
                    currency: ledgerData.settings.currency || currentCurrency,
                    theme: ledgerData.settings.theme || currentTheme,
                    language: ledgerData.settings.lang || currentLang,
                    cardOrder: order
                });
            } catch (_) {
                // Ignore background layout sync error
            }
        }
    });
}

function applyCardOrder(order) {
    const container = document.getElementById('appContainer');
    if (!container || !Array.isArray(order)) return;

    const cardMap = {};
    container.querySelectorAll('[data-card-id]').forEach(el => {
        cardMap[el.getAttribute('data-card-id')] = el;
    });

    order.forEach(id => {
        if (cardMap[id]) {
            container.appendChild(cardMap[id]);
        }
    });
}

/* ---------- Date & HTML Helpers ---------- */
function setDefaultDateInputs() {
    const todayISO = formatToISODate(new Date());
    const expDate = document.getElementById('expenseDate');
    const setDate = document.getElementById('settlementDate');
    if (expDate && !expDate.value) expDate.value = todayISO;
    if (setDate && !setDate.value) setDate.value = todayISO;
}

function formatToISODate(raw) {
    if (!raw) {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    }
    const str = raw.toString().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

    const d = new Date(str);
    if (!isNaN(d.getTime())) {
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }
    return str;
}

function escapeHTML(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function escapeAttr(str) {
    return String(str ?? '')
        .replace(/\\/g, '\\\\')
        .replace(/'/g, "\\'")
        .replace(/"/g, '&quot;');
}
```[cite: 3]

### Doğrulama
* **Rapor ekranı:** Defter açıkken **Rapor Oluştur** butonuna basın; yeni sekme beyaz arka plan ve siyah yazılarla açılır, en üst sağda **Yazdır** butonu görünür[cite: 3].
* **A4 PDF:** **Yazdır** butonuna tıklandığında sayfa boyutu A4 olarak ayarlanır, yazdır butonunun kendisi PDF/çıktıdan gizlenir ve **PDF olarak kaydet** seçeneğiyle `.pdf` oluşturabilirsiniz[cite: 1, 3].

<ElicitationsGroup message="Rapor veya diğer ekranlarla ilgili başka bir düzenleme gerekiyor mu?">
  <Elicitation label="A4 yerleşimini test ettim" query="Rapor ekranı beyaz zemin ve siyah yazıyla açılıyor, Yazdır butonuyla A4 PDF alabiliyorum."/>
  <Elicitation label="iOS'ta hâlâ sorun var" query="iOS'ta welcomeModal veya başka bir ekranda hâlâ kaydırma/görünüm sorunu yaşıyorum."/>
  <Elicitation label="Tablolar sığmıyor" query="A4 PDF çıktısında tablo sütunları dar geldi, yazdırma düzenini sıkılaştıralım."/>
</ElicitationsGroup>
