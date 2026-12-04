/**
 * ==========================================================================
 * SPENSE - Group Expense Tracker Main Controller
 * CS Senior Architecture: Monolithic State Machine & Localized Controller
 * ==========================================================================
 */

console.log("%c[SPENSE] Engine & Controller Loaded Successfully.", "color: #059669; font-weight: bold;");

// --- Global Application State ---
let currentTab = null;
let currentPin = null;
let currentLang = 'en';
let currentCurrency = 'USD';
let currentTheme = 'Silk';
let ledgerData = { members: [], expenses: [] };

// Staging & Edit State Variables
let unsavedMembers = [];
let editingExpenseId = null;

// Settlement Payment Modal State
let activeSettlementPayment = null;

// Settings Staging State Variables
let stagedLang = 'en';
let stagedCurrency = 'USD';
let stagedTheme = 'Silk';

let statusHideTimer = null;

// --- Centralized Multilingual Dictionary ---
const TRANSLATIONS = {
    en: {
        settingsBtn: "⚙ Settings", shareLinkBtn: "Share Link", deleteBtn: "Delete",
        settingsModalTitle: "Ledger Settings", languageLabel: "Language", currencyLabel: "Currency",
        themeLabel: "Visual Template", saveSettingsBtn: "Save Settings", closeBtn: "Close",
        participantsTitle: "Participants", participantsSub: "Add or remove people from this group.",
        namePlaceholder: "Name...", addBtn: "Add", saveMembersBtn: "Save Participants",
        newExpenseTitle: "New Expense", editExpenseTitle: "Edit Expense",
        newExpenseSub: "Log a transaction to split.", editExpenseSub: "Modify or delete this expense.",
        dateLabel: "Date", categoryLabel: "Category", descLabel: "Description", descPlaceholder: "e.g. Dinner",
        amountLabel: "Amount", paidByLabel: "Paid By", splitBetweenLabel: "Split Between:", selectAllBtn: "Select All", 
        recordExpenseBtn: "Record Expense", updateExpenseBtn: "Update Expense", cancelEditBtn: "Cancel", deleteExpenseBtn: "Delete Expense",
        settlementTitle: "Settlement Matrix", copySummaryBtn: "Copy Summary",
        historyTitle: "Ledger History", clickToEditSub: "(Click item to edit)", generateReportBtn: "Generate Report",
        modalSub: "Create or open a confidential group ledger.", tabCreate: "Create New", tabRecall: "Recall Existing",
        ledgerNameLabel: "Ledger Name", ledgerNamePh: "e.g. dinner-club", setPinLabel: "Set 4-Digit PIN", initializeBtn: "Initialize Ledger",
        selectArchiveLabel: "Select Archive", enterPinLabel: "Enter 4-Digit PIN", accessLedgerBtn: "Access Ledger",
        shareLinkHeader: "Share Ledger Link", shareLinkSub: "Anyone with this link will only need to enter PIN.", copyBtn: "Copy",
        activeLedgerLabel: "Active ledger:", awaitingAuth: "AWAITING AUTHENTICATION...",
        noParticipants: "No participants yet.", noExpenses: "No expenses recorded yet.",
        settlementPlaceholder: "Settlement matrix will appear once expenses are added.",
        allSettled: "All balances are currently settled!", owesText: "owes", paidByText: "Paid by", splitText: "Split", editItemBtn: "Edit",
        noParticipantsOption: "No participants", addParticipantsFirst: "Add participants first.",
        reportTitle: "SPENSE LEDGER REPORT", reportNameLabel: "Ledger Name", reportGeneratedOn: "Generated On",
        reportParticipants: "Participants", reportTotalSpend: "Total Spend", reportTotalSettled: "Total Settled",
        reportSettlementMatrix: "SETTLEMENT MATRIX", reportPaymentsTitle: "SETTLEMENT PAYMENTS",
        reportHistoryTitle: "ITEMIZED TRANSACTION HISTORY", reportPaidBy: "Paid By", reportSplitWith: "Split With",
        savingText: "Saving...", successText: "Saved to Google Sheets.", errorPrefix: "ERROR:",
        saveFailedMsg: "Failed to save to Google Sheets. Please check your connection and try again.",
        settlementModalTitle: "Record Payment", editSettlementModalTitle: "Update Payment", payerLabel: "Payer:", payToLabel: "To",
        savePaymentBtn: "Save Payment", deletePaymentBtn: "Delete Payment", deletePaymentConfirm: "Delete this payment?",
        recordPaymentAction: "Record Payment", paymentDescPrefix: "Payment to", noPaymentsRecorded: "No settlement payments recorded yet.",
        invalidAmountMsg: "Please enter a valid payment amount greater than zero.",
        categories: { "Food & Drink": "Food & Drink", "Transport": "Transport", "Accommodation": "Accommodation", "Shopping": "Shopping", "Entertainment": "Entertainment", "Settlement": "Settlement", "Other": "Other" },
        taglines: [
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Spend simply.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Enjoy the moment. Leave tracking to SPENSE.</span>`,
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Just add what you spent.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Who paid? Who shares? SPENSE does the math.</span>`,
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Settle easily.</strong><span class="block text-slate-600 text-xs font-medium mt-1">See who owes whom — and how much.</span>`
        ]
    },
    tr: {
        settingsBtn: "⚙ Ayarlar", shareLinkBtn: "Bağlantıyı Paylaş", deleteBtn: "Sil",
        settingsModalTitle: "Defter Ayarları", languageLabel: "Dil", currencyLabel: "Para Birimi",
        themeLabel: "Görsel Tema", saveSettingsBtn: "Ayarları Kaydet", closeBtn: "Kapat",
        participantsTitle: "Katılımcılar", participantsSub: "Bu gruba kişi ekleyin veya çıkarın.",
        namePlaceholder: "İsim...", addBtn: "Ekle", saveMembersBtn: "Katılımcıları Kaydet",
        newExpenseTitle: "Yeni Harcama", editExpenseTitle: "Harcamayı Düzenle",
        newExpenseSub: "Bölüştürmek için işlem kaydedin.", editExpenseSub: "Bu harcamayı güncelleyin veya silin.",
        dateLabel: "Tarih", categoryLabel: "Kategori", descLabel: "Açıklama", descPlaceholder: "ör. Akşam Yemeği",
        amountLabel: "Tutar", paidByLabel: "Ödeyen", splitBetweenLabel: "Paylaşanlar:", selectAllBtn: "Tümünü Seç", 
        recordExpenseBtn: "Harcamayı Kaydet", updateExpenseBtn: "Harcamayı Güncelle", cancelEditBtn: "İptal", deleteExpenseBtn: "Harcamayı Sil",
        settlementTitle: "Ödeme Matrisi", copySummaryBtn: "Özeti Kopyala",
        historyTitle: "Geçmiş Kayıtlar", clickToEditSub: "(Düzenlemek için tıkla)", generateReportBtn: "Rapor Oluştur",
        modalSub: "Gizli bir grup defteri oluşturun veya açın.", tabCreate: "Yeni Oluştur", tabRecall: "Var Olanı Aç",
        ledgerNameLabel: "Defter Adı", ledgerNamePh: "ör. aksam-yemegi", setPinLabel: "4 Haneli PIN Belirleyin", initializeBtn: "Defteri Başlat",
        selectArchiveLabel: "Arşiv Seç", enterPinLabel: "4 Haneli PIN Girin", accessLedgerBtn: "Deftere Eriş",
        shareLinkHeader: "Defter Bağlantısını Paylaş", shareLinkSub: "Bu bağlantıya sahip herkes PIN girmelidir.", copyBtn: "Kopyala",
        activeLedgerLabel: "Aktif defter:", awaitingAuth: "KİMLİK DOĞRULAMA BEKLENİYOR...",
        noParticipants: "Henüz katılımcı yok.", noExpenses: "Henüz harcama kaydedilmedi.",
        settlementPlaceholder: "Harcama eklendiğinde ödeme matrisi görünecektir.",
        allSettled: "Tüm hesaplar kapatıldı!", owesText: "borçlu:", paidByText: "Ödeyen:", splitText: "Paylaşanlar", editItemBtn: "Düzenle",
        noParticipantsOption: "Katılımcı yok", addParticipantsFirst: "Önce katılımcı ekleyin.",
        reportTitle: "SPENSE DEFTER RAPORU", reportNameLabel: "Defter Adı", reportGeneratedOn: "Oluşturulma Tarihi",
        reportParticipants: "Katılımcılar", reportTotalSpend: "Toplam Harcama", reportTotalSettled: "Toplam Ödenen Borç",
        reportSettlementMatrix: "ÖDEME MATRİSİ", reportPaymentsTitle: "YAPILAN BORÇ ÖDEMELERİ",
        reportHistoryTitle: "DETAYLI İŞLEM GEÇMİŞİ", reportPaidBy: "Ödeyen", reportSplitWith: "Paylaşanlar",
        savingText: "Kaydediliyor...", successText: "Başarılı: Google Sheets'e kaydedildi.", errorPrefix: "HATA:",
        saveFailedMsg: "Google Sheets'e kaydedilemedi. Bağlantınızı kontrol edip tekrar deneyin.",
        settlementModalTitle: "Ödeme Kaydet", editSettlementModalTitle: "Ödemeyi Güncelle", payerLabel: "Ödeyen:", payToLabel: "Kime",
        savePaymentBtn: "Ödemeyi Kaydet", deletePaymentBtn: "Ödemeyi Sil", deletePaymentConfirm: "Bu ödemeyi silmek istiyor musunuz?",
        recordPaymentAction: "Ödeme Gir", paymentDescPrefix: "Ödeme:", noPaymentsRecorded: "Henüz borç ödemesi kaydedilmedi.",
        invalidAmountMsg: "Lütfen sıfırdan büyük geçerli bir tutar girin.",
        categories: { "Food & Drink": "Yiyecek & İçecek", "Transport": "Ulaşım", "Accommodation": "Konaklama", "Shopping": "Alışveriş", "Entertainment": "Eğlence", "Settlement": "Ödeme", "Other": "Diğer" },
        taglines: [
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Kolayca harca.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Anın tadını çıkar. Takibi SPENSE'e bırak.</span>`,
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Sadece harcamanı ekle.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Kim ödedi? Kimler paylaşıyor? SPENSE yapar.</span>`,
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Rahatça hesabı kapat.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Kimin kime borcu var — anında gör.</span>`
        ]
    },
    de: {
        settingsBtn: "⚙ Einstellungen", shareLinkBtn: "Link Teilen", deleteBtn: "Löschen",
        settingsModalTitle: "Bucheinstellungen", languageLabel: "Sprache", currencyLabel: "Währung",
        themeLabel: "Visuelles Design", saveSettingsBtn: "Einstellungen Speichern", closeBtn: "Schließen",
        participantsTitle: "Teilnehmer", participantsSub: "Personen hinzufügen oder entfernen.",
        namePlaceholder: "Name...", addBtn: "Hinzufügen", saveMembersBtn: "Teilnehmer Speichern",
        newExpenseTitle: "Neue Ausgabe", editExpenseTitle: "Ausgabe Bearbeiten",
        newExpenseSub: "Transaktion eintragen.", editExpenseSub: "Ändern oder löschen Sie diese Ausgabe.",
        dateLabel: "Datum", categoryLabel: "Kategorie", descLabel: "Beschreibung", descPlaceholder: "z.B. Abendessen",
        amountLabel: "Betrag", paidByLabel: "Bezahlt von", splitBetweenLabel: "Aufteilen:", selectAllBtn: "Alle", 
        recordExpenseBtn: "Speichern", updateExpenseBtn: "Aktualisieren", cancelEditBtn: "Abbrechen", deleteExpenseBtn: "Löschen",
        settlementTitle: "Abrechnungsmatrix", copySummaryBtn: "Kopieren",
        historyTitle: "Verlauf", clickToEditSub: "(Zum Bearbeiten anklicken)", generateReportBtn: "Bericht Erstellen",
        modalSub: "Gruppenbuch öffnen.", tabCreate: "Neu", tabRecall: "Öffnen",
        ledgerNameLabel: "Name", ledgerNamePh: "z.B. club", setPinLabel: "PIN", initializeBtn: "Starten",
        selectArchiveLabel: "Archiv Wählen", enterPinLabel: "PIN Eingeben", accessLedgerBtn: "Zugreifen",
        shareLinkHeader: "Teilen", shareLinkSub: "PIN erforderlich.", copyBtn: "Kopieren",
        activeLedgerLabel: "Aktives Buch:", awaitingAuth: "WARTE AUF AUTHENTIFIZIERUNG...",
        noParticipants: "Noch keine Teilnehmer.", noExpenses: "Noch keine Ausgaben erfasst.",
        settlementPlaceholder: "Die Abrechnungsmatrix erscheint, sobald Ausgaben hinzugefügt wurden.",
        allSettled: "Alle Salden sind ausgeglichen!", owesText: "schuldet", paidByText: "Bezahlt von", splitText: "Aufgeteilt mit", editItemBtn: "Bearbeiten",
        noParticipantsOption: "Keine Teilnehmer", addParticipantsFirst: "Zuerst Teilnehmer hinzufügen.",
        reportTitle: "SPENSE BERICHT", reportNameLabel: "Name des Buches", reportGeneratedOn: "Erstellt am",
        reportParticipants: "Teilnehmer", reportTotalSpend: "Gesamtausgaben", reportTotalSettled: "Beglichene Zahlungen",
        reportSettlementMatrix: "ABRECHNUNGSMATRIX", reportPaymentsTitle: "AUSGLEICHSZAHLUNGEN",
        reportHistoryTitle: "TRANSAKTIONSVERLAUF", reportPaidBy: "Bezahlt von", reportSplitWith: "Aufgeteilt mit",
        savingText: "Wird gespeichert...", successText: "Erfolgreich in Google Sheets gespeichert.", errorPrefix: "FEHLER:",
        saveFailedMsg: "Speichern in Google Sheets fehlgeschlagen. Bitte Verbindung prüfen.",
        settlementModalTitle: "Zahlung Erfassen", editSettlementModalTitle: "Zahlung Aktualisieren", payerLabel: "Zahler:", payToLabel: "An",
        savePaymentBtn: "Zahlung Speichern", deletePaymentBtn: "Zahlung Löschen", deletePaymentConfirm: "Diese Zahlung löschen?",
        recordPaymentAction: "Zahlung Erfassen", paymentDescPrefix: "Zahlung an", noPaymentsRecorded: "Noch keine Ausgleichszahlungen erfasst.",
        invalidAmountMsg: "Bitte geben Sie einen gültigen Betrag größer als null ein.",
        categories: { "Food & Drink": "Essen & Trinken", "Transport": "Transport", "Accommodation": "Unterkunft", "Shopping": "Einkaufen", "Entertainment": "Unterhaltung", "Settlement": "Ausgleich", "Other": "Sonstiges" },
        taglines: [
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Einfach ausgeben.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Genieße den Moment. Überlasse das SPENSE.</span>`,
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Einfach eintragen.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Wer hat bezahlt? SPENSE macht die Rechnung.</span>`,
            `<strong class="block font-black text-slate-900 text-base sm:text-lg leading-tight">Einfach abrechnen.</strong><span class="block text-slate-600 text-xs font-medium mt-1">Sehen Sie wer wem schuldet — und wie viel.</span>`
        ]
    }
};

function normalizeCurrency(rawCurr) {
    const val = (rawCurr || '').toString().trim().toUpperCase();
    if (val === 'TRY' || val === 'TL' || val === '₺') return 'TRY';
    if (val === 'EUR' || val === 'EURO' || val === '€') return 'EUR';
    return 'USD';
}

function normalizeLanguage(rawLang) {
    const val = (rawLang || '').toString().trim().toLowerCase();
    if (val.startsWith('tr')) return 'tr';
    if (val.startsWith('de')) return 'de';
    return 'en';
}

function normalizeTheme(rawTheme) {
    const val = (rawTheme || '').toString().trim().toLowerCase();
    if (val === 'toon') return 'Toon';
    if (val === 'neon') return 'Neon';
    return 'Silk';
}

function extractLedgerSettings(data) {
    const nested = (data && typeof data.settings === 'object' && data.settings !== null) ? data.settings : {};
    const rawLang = data?.language ?? nested?.language ?? 'en';
    const rawCurr = data?.currency ?? nested?.currency ?? 'USD';
    const rawTheme = data?.theme ?? nested?.theme ?? 'Silk';
    const rawOrder = data?.cardOrder ?? nested?.cardOrder ?? null;
    return {
        language: normalizeLanguage(rawLang),
        currency: normalizeCurrency(rawCurr),
        theme: normalizeTheme(rawTheme),
        cardOrder: rawOrder
    };
}

function isSettlementItem(item) {
    if (!item || !item.category) return false;
    const cat = item.category.toString().trim().toLowerCase();
    return cat === 'settlement' || cat === 'ödeme' || cat === 'odeme' || cat === 'ausgleich';
}

function setSyncStatus(type, message) {
    const banner = document.getElementById('syncStatusBanner');
    if (!banner) return;

    if (statusHideTimer) {
        clearTimeout(statusHideTimer);
        statusHideTimer = null;
    }

    if (!type || !message) {
        banner.className = 'hidden mt-3 w-full text-xs font-extrabold px-3 py-2 rounded-xl text-center';
        banner.innerText = '';
        return;
    }

    const stateClass = type === 'saving'
        ? 'status-saving'
        : type === 'success'
            ? 'status-success'
            : 'status-error';

    banner.className = `mt-3 w-full text-xs font-extrabold px-3 py-2 rounded-xl text-center block ${stateClass}`;
    banner.innerText = message;

    if (type === 'success') {
        statusHideTimer = setTimeout(() => {
            setSyncStatus(null, '');
        }, 3500);
    }
}

function setBusyState(buttonIds, isBusy) {
    buttonIds.forEach(id => {
        const btn = document.getElementById(id);
        if (btn) btn.disabled = Boolean(isBusy);
    });
}

function formatToISODate(rawDate) {
    if (!rawDate) {
        const today = new Date();
        return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    }
    if (rawDate instanceof Date) {
        if (isNaN(rawDate.getTime())) rawDate = new Date();
        return `${rawDate.getFullYear()}-${String(rawDate.getMonth() + 1).padStart(2, '0')}-${String(rawDate.getDate()).padStart(2, '0')}`;
    }
    const str = rawDate.toString().trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;

    const dmyMatch = str.match(/^(\d{1,2})[\.\/-](\d{1,2})[\.\/-](\d{4})$/);
    if (dmyMatch) return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;

    const parsed = new Date(str);
    if (!isNaN(parsed.getTime())) {
        return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    }

    const fallback = new Date();
    return `${fallback.getFullYear()}-${String(fallback.getMonth() + 1).padStart(2, '0')}-${String(fallback.getDate()).padStart(2, '0')}`;
}

function findMemberCanonical(targetName) {
    if (!targetName) return targetName;
    const match = ledgerData.members.find(m => m.toLowerCase() === targetName.toLowerCase());
    return match || targetName;
}

function getLocalizedCategory(catKey) {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    return (t.categories && t.categories[catKey]) ? t.categories[catKey] : catKey;
}

// --- SETTLEMENT PAYMENT MODAL ENGINE ---
function openSettlementModal(debtor, creditor, amount, existingPayment = null) {
    if (!currentTab) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const isEditing = Boolean(existingPayment && existingPayment.id !== undefined && existingPayment.id !== null);

    const canonicalDebtor = findMemberCanonical(isEditing ? existingPayment.paidBy : debtor);
    const splitArr = isEditing
        ? (Array.isArray(existingPayment.splitWith) ? existingPayment.splitWith : (existingPayment.splitBetween || []))
        : [];
    const canonicalCreditor = findMemberCanonical(isEditing ? (splitArr[0] || creditor) : creditor);
    const numAmount = Math.max(0.01, parseFloat(isEditing ? existingPayment.amount : amount) || 0);

    activeSettlementPayment = {
        mode: isEditing ? 'edit' : 'create',
        id: isEditing ? existingPayment.id.toString() : null,
        date: isEditing ? formatToISODate(existingPayment.date) : formatToISODate(new Date()),
        from: canonicalDebtor,
        to: canonicalCreditor,
        desc: isEditing ? (existingPayment.desc || `${t.paymentDescPrefix} ${canonicalCreditor}`) : null,
        category: "Settlement",
        suggestedAmount: numAmount
    };

    const titleEl = document.getElementById('settlementModalTitle');
    const payerEl = document.getElementById('settlementPayerDisplay');
    const dateEl = document.getElementById('settlementDate');
    const toEl = document.getElementById('settlementToInput');
    const amtEl = document.getElementById('settlementAmountInput');
    const symEl = document.getElementById('settlementCurrencySymbol');
    const deleteBtn = document.getElementById('btnDeleteSettlement');

    if (titleEl) titleEl.innerText = isEditing ? (t.editSettlementModalTitle || t.settlementModalTitle) : t.settlementModalTitle;
    if (payerEl) payerEl.innerText = canonicalDebtor;
    if (dateEl) dateEl.value = activeSettlementPayment.date;
    if (toEl) toEl.value = canonicalCreditor;
    if (amtEl) amtEl.value = numAmount.toFixed(2);
    if (symEl) symEl.innerText = getCurrencySymbol();
    if (deleteBtn) {
        deleteBtn.classList.toggle('hidden', !isEditing);
        deleteBtn.innerText = t.deletePaymentBtn || 'Delete Payment';
    }

    document.getElementById('settlementModal')?.classList.remove('hidden');
    amtEl?.focus();
}

function openEditSettlementModal(id) {
    const item = ledgerData.expenses.find(e => e.id.toString() === id.toString());
    if (!item) return;
    const splitArr = Array.isArray(item.splitWith) ? item.splitWith : (item.splitBetween || []);
    openSettlementModal(item.paidBy, splitArr[0] || '', item.amount, item);
}

function closeSettlementModal() {
    activeSettlementPayment = null;
    document.getElementById('btnDeleteSettlement')?.classList.add('hidden');
    document.getElementById('settlementModal')?.classList.add('hidden');
}

async function submitSettlementPayment() {
    if (!activeSettlementPayment || !currentTab) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    const isEditing = activeSettlementPayment.mode === 'edit' && activeSettlementPayment.id;
    const date = formatToISODate(document.getElementById('settlementDate')?.value);
    const toMember = findMemberCanonical(document.getElementById('settlementToInput')?.value || activeSettlementPayment.to);
    const fromMember = findMemberCanonical(activeSettlementPayment.from);
    const amount = parseFloat(document.getElementById('settlementAmountInput')?.value);

    if (!date || !fromMember || !toMember || isNaN(amount) || amount <= 0) {
        alert(t.invalidAmountMsg);
        return;
    }

    const id = isEditing ? activeSettlementPayment.id.toString() : Date.now().toString();
    const desc = isEditing
        ? (activeSettlementPayment.desc || `${t.paymentDescPrefix} ${toMember}`)
        : `${t.paymentDescPrefix} ${toMember}`;

    const paymentRecord = {
        id,
        date,
        category: "Settlement",
        desc,
        amount,
        paidBy: fromMember,
        splitWith: [toMember]
    };

    const prevExpenses = [...ledgerData.expenses];

    if (isEditing) {
        const idx = ledgerData.expenses.findIndex(e => e.id.toString() === id);
        if (idx !== -1) ledgerData.expenses[idx] = paymentRecord;
        else ledgerData.expenses.push(paymentRecord);
    } else {
        ledgerData.expenses.push(paymentRecord);
    }

    closeSettlementModal();
    render();

    setBusyState(['btnRecordExpense', 'btnConfirmSettlement', 'btnDeleteSettlement'], true);
    setSyncStatus('saving', t.savingText);

    const actionName = isEditing ? 'updateExpense' : 'addExpense';
    const res = await callBackend(actionName, paymentRecord);

    setBusyState(['btnRecordExpense', 'btnConfirmSettlement', 'btnDeleteSettlement'], false);

    if (res && res.status === "success") {
        setSyncStatus('success', t.successText);
    } else {
        ledgerData.expenses = prevExpenses;
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${t.saveFailedMsg}`);
    }
}

async function deleteSettlementPayment() {
    if (!activeSettlementPayment || activeSettlementPayment.mode !== 'edit' || !activeSettlementPayment.id || !currentTab) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    if (!confirm(t.deletePaymentConfirm || "Delete this payment?")) return;

    const targetId = activeSettlementPayment.id.toString();
    const prevExpenses = [...ledgerData.expenses];

    ledgerData.expenses = ledgerData.expenses.filter(e => e.id.toString() !== targetId);
    closeSettlementModal();
    render();

    setBusyState(['btnRecordExpense', 'btnConfirmSettlement', 'btnDeleteSettlement'], true);
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('deleteExpense', { id: targetId });

    setBusyState(['btnRecordExpense', 'btnConfirmSettlement', 'btnDeleteSettlement'], false);

    if (res && res.status === "success") {
        setSyncStatus('success', t.successText);
    } else {
        ledgerData.expenses = prevExpenses;
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${t.saveFailedMsg}`);
    }
}

// --- SETTINGS SELECTION ENGINE ---
function openSettingsModal() { 
    stagedLang = normalizeLanguage(currentLang);
    stagedCurrency = normalizeCurrency(currentCurrency);
    stagedTheme = normalizeTheme(currentTheme);

    updateSettingsModalUI();
    document.getElementById('settingsModal')?.classList.remove('hidden'); 
}

function closeSettingsModal() { 
    document.getElementById('settingsModal')?.classList.add('hidden'); 
}

function selectSettingsLang(lang) {
    stagedLang = normalizeLanguage(lang);
    updateSettingsModalUI();
}

function selectSettingsCurrency(curr) {
    stagedCurrency = normalizeCurrency(curr);
    updateSettingsModalUI();
}

function selectSettingsTheme(theme) {
    stagedTheme = normalizeTheme(theme);
    updateSettingsModalUI();
}

function updateSettingsModalUI() {
    const languages = ['tr', 'en', 'de'];
    languages.forEach(l => {
        const btn = document.getElementById(`setLang${l.toUpperCase()}`);
        if (btn) btn.classList.toggle('option-btn-selected', stagedLang === l);
    });

    const currencies = ['USD', 'EUR', 'TRY'];
    currencies.forEach(c => {
        const btn = document.getElementById(`setCurr${c}`);
        if (btn) btn.classList.toggle('option-btn-selected', stagedCurrency === c);
    });

    const themes = ['Silk', 'Toon', 'Neon'];
    themes.forEach(t => {
        const btn = document.getElementById(`setTheme${t}`);
        if (btn) btn.classList.toggle('option-btn-selected', stagedTheme === t);
    });
}

async function saveSettings() {
    const nextLang = normalizeLanguage(stagedLang);
    const nextCurrency = normalizeCurrency(stagedCurrency);
    const nextTheme = normalizeTheme(stagedTheme);
    const t = TRANSLATIONS[nextLang] || TRANSLATIONS['en'];

    const prevLang = currentLang;
    const prevCurrency = currentCurrency;
    const prevTheme = currentTheme;

    currentLang = nextLang;
    currentCurrency = nextCurrency;
    applyTheme(nextTheme);

    closeSettingsModal();
    render();
    initTaglineCarousel();

    if (currentTab) {
        setBusyState(['btnSaveSettings'], true);
        setSyncStatus('saving', t.savingText);
        const res = await callBackend('updateSettings', {
            language: currentLang,
            currency: currentCurrency,
            theme: currentTheme
        });
        setBusyState(['btnSaveSettings'], false);

        if (res && res.status === "success") {
            setSyncStatus('success', t.successText);
        } else {
            currentLang = prevLang;
            currentCurrency = prevCurrency;
            applyTheme(prevTheme);
            render();
            initTaglineCarousel();
            const errT = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
            setSyncStatus('error', `${errT.errorPrefix} ${res?.message || errT.saveFailedMsg}`);
            alert(`${errT.errorPrefix} ${errT.saveFailedMsg}`);
        }
    }
}

let taglineTimer = null;
let carouselStepIndex = 0;

function initTaglineCarousel() {
    const spot = document.getElementById('taglineSpot');
    if (!spot) return;
    if (taglineTimer) clearInterval(taglineTimer);
    
    const motionClasses = ['motion-left', 'motion-right', 'motion-top', 'motion-bottom'];

    function cycleTagline() {
        const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
        const taglines = t.taglines || [];
        if (taglines.length === 0) return;

        spot.className = "w-full h-full text-center flex flex-col items-center justify-center";
        void spot.offsetWidth;

        const isLogoStep = (carouselStepIndex % 2 !== 0);

        if (isLogoStep) {
            spot.innerHTML = `
                <div class="w-full h-full flex items-center justify-center py-1">
                    <img src="logo.png" alt="SPENSE Logo" class="h-auto max-h-20 sm:max-h-24 w-auto max-w-[280px] sm:max-w-[340px] object-contain drop-shadow-md mx-auto block" onerror="this.src='https://placehold.co/320x100?text=SPENSE'">
                </div>
            `;
        } else {
            const textIndex = Math.floor(carouselStepIndex / 2) % taglines.length;
            spot.innerHTML = taglines[textIndex];
        }

        const selectedMotion = motionClasses[Math.floor(Math.random() * motionClasses.length)];
        spot.className = `w-full h-full text-center flex flex-col items-center justify-center ${selectedMotion}`;
        
        carouselStepIndex++;
    }

    cycleTagline();
    taglineTimer = setInterval(cycleTagline, 3200);
}

function initCardDragging() {
    const container = document.getElementById('appContainer');
    if (!container) return;
    
    container.querySelectorAll('.card-drag-handle').forEach(handle => {
        const card = handle.closest('.theme-card');
        if (!card) return;

        handle.addEventListener('dragstart', (e) => { 
            e.dataTransfer.setData('text/plain', ''); 
            card.classList.add('opacity-40', 'scale-95'); 
            window._draggedCard = card; 
        });

        handle.addEventListener('dragend', () => { 
            card.classList.remove('opacity-40', 'scale-95'); 
            container.querySelectorAll('.theme-card').forEach(c => 
                c.classList.remove('border-amber-400', 'border-4', 'border-dashed')
            ); 
            window._draggedCard = null; 
        });

        card.addEventListener('dragover', (e) => e.preventDefault());

        card.addEventListener('dragenter', (e) => { 
            e.preventDefault(); 
            if (window._draggedCard && window._draggedCard !== card) {
                card.classList.add('border-amber-400', 'border-4', 'border-dashed'); 
            }
        });

        card.addEventListener('dragleave', () => 
            card.classList.remove('border-amber-400', 'border-4', 'border-dashed')
        );

        card.addEventListener('drop', async (e) => {
            e.preventDefault(); 
            card.classList.remove('border-amber-400', 'border-4', 'border-dashed');
            
            if (window._draggedCard && window._draggedCard !== card) {
                const dragged = window._draggedCard;
                const parent = card.parentNode;
                const tempNode = document.createTextNode('');

                parent.replaceChild(tempNode, dragged); 
                parent.replaceChild(dragged, card); 
                parent.replaceChild(card, tempNode);

                if (currentTab) {
                    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
                    setSyncStatus('saving', t.savingText);
                    const newOrder = getCurrentCardOrder();
                    const res = await callBackend('updateSettings', { cardOrder: newOrder });
                    if (res && res.status === "success") {
                        setSyncStatus('success', t.successText);
                    } else {
                        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
                    }
                }
            }
        });
    });
}

function getCurrentCardOrder() {
    const container = document.getElementById('appContainer');
    return container ? Array.from(container.querySelectorAll('.theme-card')).map(card => card.getAttribute('data-card-id')).filter(Boolean) : [];
}

function applyCardOrder(orderArray) {
    if (!Array.isArray(orderArray) || orderArray.length === 0) return;
    const container = document.getElementById('appContainer');
    if (container) orderArray.forEach(id => { const card = container.querySelector(`[data-card-id="${id}"]`); if (card) container.appendChild(card); });
}

async function saveCardLayout() {
    if (!currentTab) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    setSyncStatus('saving', t.savingText);
    const res = await callBackend('updateSettings', { cardOrder: getCurrentCardOrder() });
    if (res && res.status === "success") {
        setSyncStatus('success', t.successText);
        document.getElementById('layoutActionBar')?.classList.add('hidden');
        alert("Layout saved successfully!");
    } else {
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert("Failed to save layout.");
    }
}

async function getConfig() {
    try {
        const configRes = await fetch('config.json', { cache: 'no-store' });
        if (!configRes.ok) throw new Error();
        const config = await configRes.json();
        return config.sheetUrl || config.googleSheetApiUrl || config.apiUrl;
    } catch (err) { return null; }
}

async function callBackend(action, payload = {}) {
    try {
        const sheetUrl = await getConfig();
        if (!sheetUrl) return { status: "error", message: "Missing config.json sheetUrl" };
        const response = await fetch(sheetUrl, {
            method: 'POST',
            redirect: 'follow',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify({ action, tab: currentTab, pin: currentPin, ...payload })
        });
        if (!response.ok) {
            return { status: "error", message: `HTTP ${response.status}` };
        }
        const text = await response.text();
        try {
            return JSON.parse(text);
        } catch (_) {
            return { status: "error", message: "Invalid JSON response from backend" };
        }
    } catch (err) { return { status: "error", message: err.toString() }; }
}

async function loadGoogleSheetsArchive() {
    const select = document.getElementById('archiveSelect');
    if (!select) return;
    if (select.options.length <= 1) select.innerHTML = `<option value="">-- Reading Google Sheets... --</option>`;
    try {
        const sheetUrl = await getConfig();
        if (!sheetUrl) return;
        const res = await fetch(sheetUrl, { cache: 'no-store' });
        const rawData = await res.json();
        let ledgers = Array.isArray(rawData) ? rawData : (rawData.archives || rawData.sheets || rawData.ledgers || Object.keys(rawData));
        ledgers = ledgers.filter(Boolean).filter(name => name.toString().trim().toLowerCase() !== 'metadata');
        if (ledgers.length === 0) { select.innerHTML = `<option value="">-- No archives found --</option>`; return; }
        select.innerHTML = `<option value="">-- Select a Ledger Tab --</option>` + ledgers.map(name => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join('');
    } catch (error) { select.innerHTML = `<option value="">-- Error loading archives --</option>`; }
}

function switchModalTab(tabMode) {
    const createSec = document.getElementById('createSection'), recallSec = document.getElementById('recallSection');
    const tabCreateBtn = document.getElementById('tabCreateBtn'), tabRecallBtn = document.getElementById('tabRecallBtn');
    if (!createSec || !recallSec) return;
    if (tabMode === 'create') {
        createSec.classList.remove('hidden'); recallSec.classList.add('hidden');
        if (tabCreateBtn) tabCreateBtn.className = "flex-1 theme-btn py-2 text-xs font-black uppercase tracking-wider bg-amber-300 text-slate-900 rounded-xl cursor-pointer";
        if (tabRecallBtn) tabRecallBtn.className = "flex-1 theme-btn py-2 text-xs font-black uppercase tracking-wider bg-transparent text-slate-500 rounded-xl cursor-pointer";
    } else {
        createSec.classList.add('hidden'); recallSec.classList.remove('hidden');
        if (tabRecallBtn) tabRecallBtn.className = "flex-1 theme-btn py-2 text-xs font-black uppercase tracking-wider bg-amber-300 text-slate-900 rounded-xl cursor-pointer";
        if (tabCreateBtn) tabCreateBtn.className = "flex-1 theme-btn py-2 text-xs font-black uppercase tracking-wider bg-transparent text-slate-500 rounded-xl cursor-pointer";
        const select = document.getElementById('archiveSelect');
        if (select && (select.options.length <= 1 || select.value === "")) loadGoogleSheetsArchive();
    }
}

async function createNewLedger() {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const nameVal = document.getElementById('newLedgerName')?.value.trim().toLowerCase().replace(/\s+/g, '-');
    const pinVal = document.getElementById('newLedgerPin')?.value.trim();
    if (!nameVal || pinVal.length !== 4) { alert("Please enter a valid ledger name and a 4-digit PIN."); return; }

    const normLang = normalizeLanguage(currentLang);
    const normCurr = normalizeCurrency(currentCurrency);
    const normTheme = normalizeTheme(currentTheme);

    setBusyState(['btnInitializeLedger'], true);
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('createLedger', {
        name: nameVal,
        pin: pinVal,
        theme: normTheme,
        currency: normCurr,
        language: normLang,
        cardOrder: getCurrentCardOrder()
    });
    setBusyState(['btnInitializeLedger'], false);

    if (res && res.status === "success") {
        currentTab = res.createdTab;
        currentPin = pinVal;
        currentLang = normLang;
        currentCurrency = normCurr;
        applyTheme(normTheme);
        stagedLang = currentLang;
        stagedCurrency = currentCurrency;
        stagedTheme = currentTheme;
        ledgerData = { members: [], expenses: [] };
        unsavedMembers = [];
        document.getElementById('welcomeModal')?.classList.add('hidden');
        render();
        initTaglineCarousel();
        setSyncStatus('success', t.successText);
    } else {
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert("Failed to create ledger.");
    }
}

async function recallLedger(forcedTab = null) {
    const targetLedger = forcedTab || document.getElementById('archiveSelect')?.value;
    const pinInput = document.getElementById('recallLedgerPin');
    const pinVal = forcedTab ? (pinInput?.value.trim() || currentPin) : pinInput?.value.trim();
    
    if (!targetLedger || !pinVal || pinVal.length !== 4) { alert("Please select a ledger and enter your 4-digit PIN."); return; }
    try {
        const sheetUrl = await getConfig();
        const res = await fetch(`${sheetUrl}?tab=${encodeURIComponent(targetLedger)}&pin=${encodeURIComponent(pinVal)}`, { cache: 'no-store' });
        const data = await res.json();
        if (data.status === "success") {
            const settings = extractLedgerSettings(data);
            currentTab = targetLedger; 
            currentPin = pinVal; 
            currentTheme = settings.theme; 
            currentCurrency = settings.currency; 
            currentLang = settings.language;
            stagedLang = currentLang;
            stagedCurrency = currentCurrency;
            stagedTheme = currentTheme;
            
            applyTheme(currentTheme);
            
            const rawMembers = Array.isArray(data.members) ? data.members : [];
            const cleanServerMembers = rawMembers.map(m => (m || '').toString().trim()).filter(m => m.length > 0 && m.toLowerCase() !== 'members');
            const memberMap = new Map();
            [...cleanServerMembers, ...unsavedMembers].forEach(m => { if (!memberMap.has(m.toLowerCase())) memberMap.set(m.toLowerCase(), m); });
            ledgerData.members = Array.from(memberMap.values());
            ledgerData.expenses = Array.isArray(data.expenses) ? data.expenses : [];
            
            document.getElementById('welcomeModal')?.classList.add('hidden'); 
            
            render();
            initTaglineCarousel();
            if (settings.cardOrder) {
                applyCardOrder(settings.cardOrder);
            }
        } else alert("Authentication failed: " + (data.message || "Invalid PIN"));
    } catch (err) { alert("Failed to connect to backend ledger archive."); }
}

function openShareModal() {
    document.getElementById('shareModal')?.classList.remove('hidden');
    const input = document.getElementById('shareLinkInput');
    if (input && currentTab) input.value = `${window.location.origin}${window.location.pathname}?tab=${encodeURIComponent(currentTab)}`;
}
function closeShareModal() { document.getElementById('shareModal')?.classList.add('hidden'); }
function copyShareLink() { const input = document.getElementById('shareLinkInput'); if (input) { input.select(); navigator.clipboard.writeText(input.value); alert("Copied share link!"); } }

function goHome() {
    currentTab = null; currentPin = null; ledgerData = { members: [], expenses: [] }; unsavedMembers = []; editingExpenseId = null;
    closeSettlementModal();
    setSyncStatus(null, '');
    document.getElementById('welcomeModal')?.classList.remove('hidden'); render(); initTaglineCarousel();
}

async function deleteActiveLedger() {
    if (!confirm("Delete active ledger?")) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    setBusyState(['btnDeleteLedger'], true);
    setSyncStatus('saving', t.savingText);
    const res = await callBackend('deleteLedger');
    setBusyState(['btnDeleteLedger'], false);
    if (res && res.status === "success") {
        goHome();
    } else {
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(t.saveFailedMsg);
    }
}

async function addMemberDirect() {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const input = document.getElementById('memberName');
    if (!input) return;
    const name = input.value.trim();
    if (!name || !currentTab) return;
    if (ledgerData.members.some(m => m.toLowerCase() === name.toLowerCase())) { input.value = ''; return; }
    
    const checkedValues = Array.from(document.querySelectorAll('.split-checkbox:checked')).map(cb => cb.value.toLowerCase());
    
    ledgerData.members.push(name);
    if (!unsavedMembers.includes(name)) unsavedMembers.push(name);
    input.value = ''; 
    render();
    
    document.querySelectorAll('.split-checkbox').forEach(cb => {
        if (checkedValues.includes(cb.value.toLowerCase()) || cb.value.toLowerCase() === name.toLowerCase()) {
            cb.checked = true;
        }
    });

    setBusyState(['btnAddMember', 'btnSaveMembers'], true);
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('addMembers', { names: [name] });

    setBusyState(['btnAddMember', 'btnSaveMembers'], false);

    if (res && res.status === "success") {
        unsavedMembers = unsavedMembers.filter(m => m !== name);
        render();
        setSyncStatus('success', t.successText);
    } else {
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${name} - ${t.saveFailedMsg}`);
    }
}

async function saveMembers() {
    if (unsavedMembers.length === 0) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    setBusyState(['btnSaveMembers', 'btnAddMember'], true);
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('addMembers', { names: unsavedMembers });

    setBusyState(['btnSaveMembers', 'btnAddMember'], false);

    if (res && res.status === "success") {
        unsavedMembers = [];
        render();
        setSyncStatus('success', t.successText);
    } else {
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${t.saveFailedMsg}`);
    }
}

async function deleteMember(name, event) {
    if (event) { event.stopPropagation(); event.preventDefault(); }
    if (!name) return;
    const canonicalName = findMemberCanonical(name);
    if (!confirm(`Remove '${canonicalName}'?`)) return;

    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const targetLower = canonicalName.toLowerCase();
    const prevMembers = [...ledgerData.members];
    const prevUnsaved = [...unsavedMembers];

    ledgerData.members = ledgerData.members.filter(m => m.toLowerCase() !== targetLower);
    unsavedMembers = unsavedMembers.filter(m => m.toLowerCase() !== targetLower);
    render();
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('removeMember', { name: canonicalName });
    if (res && res.status === "success") {
        setSyncStatus('success', t.successText);
    } else {
        ledgerData.members = prevMembers;
        unsavedMembers = prevUnsaved;
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${t.saveFailedMsg}`);
    }
}

function startEditExpense(id) {
    const exp = ledgerData.expenses.find(e => e.id.toString() === id.toString());
    if (!exp) return;

    if (isSettlementItem(exp)) {
        openEditSettlementModal(exp.id);
        return;
    }
    
    editingExpenseId = id.toString();
    render();

    const dateInput = document.getElementById('expenseDate');
    const descInput = document.getElementById('expenseDesc');
    const amountInput = document.getElementById('expenseAmount');
    const catInput = document.getElementById('expenseCategory');
    const paidByInput = document.getElementById('expensePaidBy');

    if (dateInput) dateInput.value = formatToISODate(exp.date);
    if (descInput) descInput.value = exp.desc || '';
    if (amountInput) amountInput.value = exp.amount || '';
    if (catInput) catInput.value = exp.category || 'Food & Drink';
    if (paidByInput) paidByInput.value = findMemberCanonical(exp.paidBy) || '';

    const splitArr = (Array.isArray(exp.splitWith) ? exp.splitWith : (exp.splitBetween || [])).map(s => s.toLowerCase());
    document.querySelectorAll('.split-checkbox').forEach(cb => { 
        cb.checked = splitArr.includes(cb.value.toLowerCase()); 
    });

    document.getElementById('expenseFormSection')?.scrollIntoView({ behavior: 'smooth' });
}

function cancelEditExpense() { editingExpenseId = null; resetExpenseForm(); render(); }

function resetExpenseForm() {
    const descInput = document.getElementById('expenseDesc'), amountInput = document.getElementById('expenseAmount');
    if (descInput) descInput.value = '';
    if (amountInput) amountInput.value = '';
    const dateInput = document.getElementById('expenseDate');
    if (dateInput) dateInput.value = formatToISODate(new Date());
    document.querySelectorAll('.split-checkbox').forEach(cb => cb.checked = true);
}

async function updateExpense() {
    if (!editingExpenseId) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const targetId = editingExpenseId;
    const existingExp = ledgerData.expenses.find(e => e.id.toString() === targetId);

    if (existingExp && isSettlementItem(existingExp)) {
        editingExpenseId = null;
        openEditSettlementModal(existingExp.id);
        return;
    }

    const date = formatToISODate(document.getElementById('expenseDate')?.value);
    const desc = document.getElementById('expenseDesc')?.value.trim();
    const amount = parseFloat(document.getElementById('expenseAmount')?.value);
    const paidBy = findMemberCanonical(document.getElementById('expensePaidBy')?.value);
    if (!date || !desc || isNaN(amount) || amount <= 0 || !paidBy) return;

    const checkboxes = document.querySelectorAll('.split-checkbox:checked');
    const splitWith = Array.from(checkboxes).map(cb => findMemberCanonical(cb.value));
    if (splitWith.length === 0) return;

    const isPaymentRecord = Boolean(existingExp && isSettlementItem(existingExp));
    const preservedCategory = isPaymentRecord
        ? "Settlement"
        : ((existingExp && existingExp.category)
            ? existingExp.category
            : (document.getElementById('expenseCategory')?.value || "General"));

    const prevExpenses = [...ledgerData.expenses];
    const updatedItem = { id: targetId, date, category: preservedCategory, desc, amount, paidBy, splitWith };

    const idx = ledgerData.expenses.findIndex(e => e.id.toString() === targetId);
    if (idx !== -1) ledgerData.expenses[idx] = updatedItem;

    editingExpenseId = null;
    resetExpenseForm();
    render();
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('updateExpense', updatedItem);
    if (res && res.status === "success") {
        setSyncStatus('success', t.successText);
    } else {
        ledgerData.expenses = prevExpenses;
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${t.saveFailedMsg}`);
    }
}

async function deleteExpenseFromEdit() {
    if (!editingExpenseId || !confirm("Delete this expense?")) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const targetId = editingExpenseId;
    const prevExpenses = [...ledgerData.expenses];

    ledgerData.expenses = ledgerData.expenses.filter(e => e.id.toString() !== targetId);
    editingExpenseId = null;
    resetExpenseForm();
    render();
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('deleteExpense', { id: targetId });
    if (res && res.status === "success") {
        setSyncStatus('success', t.successText);
    } else {
        ledgerData.expenses = prevExpenses;
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${t.saveFailedMsg}`);
    }
}

async function addExpense() {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const date = formatToISODate(document.getElementById('expenseDate')?.value);
    const desc = document.getElementById('expenseDesc')?.value.trim();
    const amount = parseFloat(document.getElementById('expenseAmount')?.value);
    const paidBy = findMemberCanonical(document.getElementById('expensePaidBy')?.value);
    if (!date || !desc || isNaN(amount) || amount <= 0 || !paidBy) return;

    const checkboxes = document.querySelectorAll('.split-checkbox:checked');
    const splitWith = Array.from(checkboxes).map(cb => findMemberCanonical(cb.value));
    if (splitWith.length === 0) return;

    const category = document.getElementById('expenseCategory')?.value || "General";
    const id = Date.now().toString();
    const newExpense = { id, date, category, desc, amount, paidBy, splitWith };

    ledgerData.expenses.push(newExpense);
    resetExpenseForm();
    render();

    setBusyState(['btnRecordExpense'], true);
    setSyncStatus('saving', t.savingText);

    const res = await callBackend('addExpense', newExpense);

    setBusyState(['btnRecordExpense'], false);

    if (res && res.status === "success") {
        setSyncStatus('success', t.successText);
    } else {
        ledgerData.expenses = ledgerData.expenses.filter(e => e.id.toString() !== id);
        render();
        setSyncStatus('error', `${t.errorPrefix} ${res?.message || t.saveFailedMsg}`);
        alert(`${t.errorPrefix} ${t.saveFailedMsg}`);
    }
}

function getSettlementTransactions() {
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const balances = {}, lowerMap = {};
    ledgerData.members.forEach(m => { balances[m.toLowerCase()] = 0; lowerMap[m.toLowerCase()] = findMemberCanonical(m); });

    ledgerData.expenses.forEach(e => {
        const amt = parseFloat(e.amount) || 0;
        const rawSplitList = Array.isArray(e.splitWith) ? e.splitWith : (e.splitBetween || []);
        const splitList = rawSplitList.map(s => s.toLowerCase());
        if (splitList.length === 0) return;
        const share = amt / splitList.length;
        const payerKey = (e.paidBy || '').toLowerCase();
        if (balances[payerKey] !== undefined) balances[payerKey] += amt;
        splitList.forEach(mKey => { if (balances[mKey] !== undefined) balances[mKey] -= share; });
    });

    const debtors = [], creditors = [];
    Object.keys(balances).forEach(lowerKey => {
        const bal = balances[lowerKey], displayName = lowerMap[lowerKey] || lowerKey;
        if (bal < -0.01) debtors.push({ member: displayName, amount: -bal });
        else if (bal > 0.01) creditors.push({ member: displayName, amount: bal });
    });

    const transactions = [];
    let i = 0, j = 0;
    while (i < debtors.length && j < creditors.length) {
        const minAmt = Math.min(debtors[i].amount, creditors[j].amount);
        const fromMember = debtors[i].member;
        const toMember = creditors[j].member;
        transactions.push({
            from: fromMember,
            to: toMember,
            amount: minAmt,
            text: `${fromMember} ${t.owesText || 'owes'} ${toMember} ${getCurrencySymbol()}${minAmt.toFixed(2)}`
        });
        debtors[i].amount -= minAmt; creditors[j].amount -= minAmt;
        if (debtors[i].amount < 0.01) i++;
        if (creditors[j].amount < 0.01) j++;
    }
    return transactions;
}

function calculateSettlement() {
    return getSettlementTransactions().map(tx => tx.text);
}

function copySettlementSummary() {
    const txs = calculateSettlement();
    if (txs.length === 0) return;
    const summaryText = `=== SPENSE SETTLEMENT MATRIX ===\nLedger: ${currentTab || 'General'}\nDate: ${new Date().toLocaleDateString()}\n--------------------------------\n` + txs.join('\n') + `\n================================`;
    navigator.clipboard.writeText(summaryText).then(() => alert("Copied settlement summary!"));
}

function generateLedgerReport() {
    if (!currentTab) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const sym = getCurrencySymbol();

    const expensesOnly = ledgerData.expenses.filter(e => !isSettlementItem(e));
    const paymentsOnly = ledgerData.expenses.filter(e => isSettlementItem(e));

    let totalSpent = 0;
    expensesOnly.forEach(e => totalSpent += (parseFloat(e.amount) || 0));

    let totalSettled = 0;
    paymentsOnly.forEach(p => totalSettled += (parseFloat(p.amount) || 0));

    const settlement = calculateSettlement();
    let report = `====================================================\n`;
    report += `               ${t.reportTitle || 'SPENSE LEDGER REPORT'}                 \n`;
    report += `====================================================\n`;
    report += `${t.reportNameLabel || 'Ledger Name'}     : ${currentTab}\n`;
    report += `${t.reportGeneratedOn || 'Generated On'}     : ${new Date().toLocaleString()}\n`;
    report += `${t.reportParticipants || 'Participants'}     : ${ledgerData.members.join(', ') || 'None'}\n`;
    report += `${t.reportTotalSpend || 'Total Spend'}      : ${sym}${totalSpent.toFixed(2)}\n`;
    report += `${t.reportTotalSettled || 'Total Settled'}    : ${sym}${totalSettled.toFixed(2)}\n`;
    report += `====================================================\n\n`;

    report += `--- ${t.reportSettlementMatrix || 'SETTLEMENT MATRIX'} ---\n`;
    if (settlement.length > 0) settlement.forEach(s => report += `• ${s}\n`);
    else report += `${t.allSettled || 'All balances are currently settled!'}\n`;
    report += `\n----------------------------------------------------\n\n`;

    report += `--- ${t.reportPaymentsTitle || 'SETTLEMENT PAYMENTS'} ---\n`;
    if (paymentsOnly.length > 0) {
        paymentsOnly.forEach((p, idx) => {
            const payer = findMemberCanonical(p.paidBy);
            const splitArr = Array.isArray(p.splitWith) ? p.splitWith : (p.splitBetween || []);
            const receiver = splitArr.length > 0 ? findMemberCanonical(splitArr[0]) : '';
            report += `${idx + 1}. [${formatToISODate(p.date)}] ${payer} -> ${receiver}: ${sym}${parseFloat(p.amount).toFixed(2)}\n`;
        });
    } else report += `${t.noPaymentsRecorded || 'No settlement payments recorded yet.'}\n`;
    report += `\n----------------------------------------------------\n\n`;

    report += `--- ${t.reportHistoryTitle || 'ITEMIZED TRANSACTION HISTORY'} ---\n`;
    if (expensesOnly.length > 0) {
        expensesOnly.forEach((e, idx) => {
            const splitArr = Array.isArray(e.splitWith) ? e.splitWith : (e.splitBetween || []);
            const splitStr = splitArr.map(s => findMemberCanonical(s)).join(', ');
            report += `${idx + 1}. [${formatToISODate(e.date)}] ${e.desc} (${getLocalizedCategory(e.category)})\n`;
            report += `   ${t.amountLabel || 'Amount'}: ${sym}${parseFloat(e.amount).toFixed(2)} | ${t.reportPaidBy || 'Paid By'}: ${findMemberCanonical(e.paidBy)}\n`;
            report += `   ${t.reportSplitWith || 'Split With'} (${splitArr.length}): ${splitStr}\n\n`;
        });
    } else report += `${t.noExpenses || 'No expenses recorded.'}\n`;
    report += `====================================================\n`;

    const blob = new Blob([report], { type: 'text/plain;charset=utf-8' });
    const reportUrl = URL.createObjectURL(blob);
    window.open(reportUrl, '_blank');
}

function getCurrencySymbol() {
    const norm = normalizeCurrency(currentCurrency);
    return norm === 'EUR' ? '€' : norm === 'TRY' ? '₺' : '$';
}

function applyTheme(themeName) {
    const norm = normalizeTheme(themeName);
    currentTheme = norm;
    document.documentElement.setAttribute('data-theme', norm.toLowerCase());
}

function switchLanguage(lang) { 
    currentLang = normalizeLanguage(lang); 
    stagedLang = currentLang;
    render(); 
    initTaglineCarousel(); 
}

function selectAllSplits() { document.querySelectorAll('.split-checkbox').forEach(cb => cb.checked = true); }

function render() {
    currentLang = normalizeLanguage(currentLang);
    currentCurrency = normalizeCurrency(currentCurrency);
    currentTheme = normalizeTheme(currentTheme);

    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const k = el.getAttribute('data-i18n');
        if (t[k] !== undefined) el.innerText = t[k];
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(el => {
        const k = el.getAttribute('data-i18n-ph');
        if (t[k] !== undefined) el.placeholder = t[k];
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const k = el.getAttribute('data-i18n-title');
        if (t[k] !== undefined) el.title = t[k];
    });

    const currSym = getCurrencySymbol();
    const symbolEl = document.getElementById('currencySymbol');
    if (symbolEl) symbolEl.innerText = currSym;

    const memberBadge = document.getElementById('memberCountBadge');
    if (memberBadge) memberBadge.innerText = String(ledgerData.members.length);

    const expenseBadge = document.getElementById('expenseCountBadge');
    if (expenseBadge) expenseBadge.innerText = String(ledgerData.expenses.length);

    const indicatorEl = document.getElementById('viewModeIndicator');
    if (indicatorEl) {
        indicatorEl.innerHTML = currentTab ? 
            `<span class="text-xs sm:text-sm font-medium uppercase tracking-wider opacity-70">${escapeHTML(t.activeLedgerLabel)}</span><span class="text-lg sm:text-2xl font-extrabold break-words leading-tight mt-0.5 block">${escapeHTML(currentTab.toUpperCase())}</span>` :
            `<span class="text-xs sm:text-sm font-medium uppercase tracking-wider opacity-70">${escapeHTML(t.activeLedgerLabel)}</span><span class="text-lg sm:text-2xl font-extrabold break-words leading-tight mt-0.5 block">${escapeHTML(t.awaitingAuth)}</span>`;
    }

    ['btnDeleteLedger', 'btnOpenShare', 'btnOpenSettings'].forEach(id => { document.getElementById(id)?.classList.toggle('hidden', !currentTab); });

    renderMembers(); renderExpenseFormHeader(); renderDropdowns(); renderSplitCheckboxes(); renderHistory(); renderSettlement();
}

function renderMembers() {
    const container = document.getElementById('memberList'), saveBtn = document.getElementById('btnSaveMembers');
    if (!container) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    container.innerHTML = ledgerData.members.length > 0 
        ? ledgerData.members.map(m => `
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl ${unsavedMembers.includes(m) ? 'bg-amber-200 text-amber-900 border border-amber-400' : 'bg-slate-200 text-slate-800'} font-bold">
                ${escapeHTML(m)}
                <button type="button" data-member="${escapeHTML(m)}" onclick="window.deleteMember(this.getAttribute('data-member'), event)" class="text-rose-600 hover:text-rose-800 font-black text-xs ml-1 cursor-pointer" title="Remove participant">×</button>
            </span>
        `).join('') 
        : `<span class="opacity-60 italic">${escapeHTML(t.noParticipants)}</span>`;
    if (saveBtn) saveBtn.classList.toggle('hidden', unsavedMembers.length === 0);
}

function renderExpenseFormHeader() {
    const titleEl = document.getElementById('expenseFormTitle');
    const subEl = document.getElementById('expenseFormSub');
    const actionsContainer = document.getElementById('expenseFormActions');
    
    if (!titleEl || !subEl || !actionsContainer) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    if (editingExpenseId) {
        titleEl.innerText = t.editExpenseTitle; 
        subEl.innerText = t.editExpenseSub;
        actionsContainer.innerHTML = `
            <div class="grid grid-cols-3 gap-2">
                <button type="button" onclick="window.deleteExpenseFromEdit()" class="theme-btn bg-rose-500 hover:bg-rose-600 text-white py-3 text-xs font-black uppercase tracking-wider cursor-pointer rounded-xl">${t.deleteExpenseBtn}</button>
                <button type="button" onclick="window.cancelEditExpense()" class="theme-btn bg-slate-200 hover:bg-slate-300 text-slate-800 py-3 text-xs font-black uppercase tracking-wider cursor-pointer rounded-xl">${t.cancelEditBtn}</button>
                <button type="button" onclick="window.updateExpense()" class="theme-btn bg-emerald-400 hover:bg-emerald-500 text-slate-900 py-3 text-xs font-black uppercase tracking-wider cursor-pointer rounded-xl">${t.updateExpenseBtn}</button>
            </div>
        `;
    } else {
        titleEl.innerText = t.newExpenseTitle; 
        subEl.innerText = t.newExpenseSub;
        actionsContainer.innerHTML = `
            <button id="btnRecordExpense" type="button" onclick="window.addExpense()" data-i18n="recordExpenseBtn" class="w-full theme-btn py-3 text-sm font-extrabold cursor-pointer rounded-xl">${t.recordExpenseBtn}</button>
        `;
    }
}

function renderDropdowns() {
    const catSelect = document.getElementById('expenseCategory');
    const paidSelect = document.getElementById('expensePaidBy');
    if (!catSelect || !paidSelect) return;

    const currentPaidBy = paidSelect.value;
    const currentCat = catSelect.value;

    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const defaultCategories = ["Food & Drink", "Transport", "Accommodation", "Shopping", "Entertainment", "Other"];

    catSelect.innerHTML = defaultCategories.map(catKey => `<option value="${catKey}">${escapeHTML(getLocalizedCategory(catKey))}</option>`).join('');
    paidSelect.innerHTML = ledgerData.members.length > 0 
        ? ledgerData.members.map(m => `<option value="${escapeHTML(m)}">${escapeHTML(m)}</option>`).join('')
        : `<option value="">${escapeHTML(t.noParticipantsOption)}</option>`;

    if (currentPaidBy) paidSelect.value = currentPaidBy;
    if (currentCat) catSelect.value = currentCat;
}

function renderSplitCheckboxes() {
    const container = document.getElementById('splitCheckboxes');
    if (!container) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];
    const userSelectedValues = Array.from(document.querySelectorAll('.split-checkbox:checked')).map(cb => cb.value.toLowerCase());

    container.innerHTML = ledgerData.members.length > 0
        ? ledgerData.members.map(m => {
            const isChecked = editingExpenseId 
                ? userSelectedValues.includes(m.toLowerCase()) 
                : (userSelectedValues.length === 0 || userSelectedValues.includes(m.toLowerCase()));
            return `
            <label class="flex items-center gap-1.5 cursor-pointer bg-slate-100 px-2.5 py-1.5 rounded-xl border border-slate-300 font-semibold">
                <input type="checkbox" value="${escapeHTML(m)}" ${isChecked ? 'checked' : ''} class="split-checkbox accent-slate-900 cursor-pointer"> ${escapeHTML(m)}
            </label>
            `;
        }).join('')
        : `<span class="opacity-60 italic">${escapeHTML(t.addParticipantsFirst)}</span>`;
}

function renderHistory() {
    const list = document.getElementById('expenseHistory');
    if (!list) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    list.innerHTML = ledgerData.expenses.length > 0
        ? ledgerData.expenses.map(e => {
            const displayDate = formatToISODate(e.date);
            const canonicalPayer = findMemberCanonical(e.paidBy);
            const rawSplits = Array.isArray(e.splitWith) ? e.splitWith : (e.splitBetween || []);
            const displaySplits = rawSplits.map(s => findMemberCanonical(s));
            const splitCount = displaySplits.length;
            const localizedCat = getLocalizedCategory(e.category);
            const editHandler = isSettlementItem(e)
                ? `window.openEditSettlementModal(this.getAttribute('data-id'))`
                : `window.startEditExpense(this.getAttribute('data-id'))`;

            return `
            <li class="p-2.5 rounded-xl border border-current/15 flex justify-between items-center bg-current/5 gap-2">
                <div class="flex-1 min-w-0">
                    <span class="font-bold truncate block">${escapeHTML(e.desc)} (${escapeHTML(localizedCat)})</span>
                    <div class="text-[10px] opacity-70">${escapeHTML(t.paidByText)} <span class="font-bold">${escapeHTML(canonicalPayer)}</span> • ${escapeHTML(displayDate)} • ${escapeHTML(t.splitText)} (${splitCount}): ${escapeHTML(displaySplits.join(', '))}</div>
                </div>
                <div class="flex items-center gap-2 flex-shrink-0">
                    <span class="font-extrabold text-sm">${getCurrencySymbol()}${parseFloat(e.amount).toFixed(2)}</span>
                    <button type="button" data-id="${e.id}" onclick="${editHandler}" class="theme-btn px-2.5 py-1 text-[10px] font-black uppercase tracking-wider bg-amber-300 text-slate-900 cursor-pointer hover:bg-amber-400">
                        ${escapeHTML(t.editItemBtn)}
                    </button>
                </div>
            </li>
        `;
        }).join('')
        : `<li class="opacity-60 italic text-center py-4">${escapeHTML(t.noExpenses)}</li>`;
}

function renderSettlement() {
    const container = document.getElementById('settlementList');
    if (!container) return;
    const t = TRANSLATIONS[currentLang] || TRANSLATIONS['en'];

    if (ledgerData.expenses.length === 0 || ledgerData.members.length === 0) {
        container.innerHTML = `<p class="opacity-60 italic text-center py-4">${escapeHTML(t.settlementPlaceholder)}</p>`;
        return;
    }

    const txs = getSettlementTransactions();
    container.innerHTML = txs.length > 0 
        ? txs.map(tx => `
            <div onclick="window.openSettlementModal(this.getAttribute('data-from'), this.getAttribute('data-to'), this.getAttribute('data-amount'))"
                 data-from="${escapeHTML(tx.from)}"
                 data-to="${escapeHTML(tx.to)}"
                 data-amount="${tx.amount.toFixed(2)}"
                 class="settlement-row p-2.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-xl font-bold flex items-center justify-between gap-2"
                 title="${escapeHTML(t.recordPaymentAction)}">
                <span>${escapeHTML(tx.text)}</span>
                <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded-lg bg-emerald-200 text-emerald-950 flex-shrink-0">${escapeHTML(t.recordPaymentAction)}</span>
            </div>
        `).join('')
        : `<p class="font-bold text-center py-2 text-emerald-600">${escapeHTML(t.allSettled)}</p>`;
}

function escapeHTML(str) {
    if (!str) return '';
    return str.toString().replace(/[&<>'"]/g, tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag));
}

// Global Window Exports
window.switchModalTab = switchModalTab; window.createNewLedger = createNewLedger; window.recallLedger = recallLedger;
window.openSettingsModal = openSettingsModal; window.closeSettingsModal = closeSettingsModal;
window.openShareModal = openShareModal; window.closeShareModal = closeShareModal; window.copyShareLink = copyShareLink;
window.goHome = goHome; window.deleteActiveLedger = deleteActiveLedger; window.addMemberDirect = addMemberDirect;
window.saveMembers = saveMembers; window.deleteMember = deleteMember; window.addExpense = addExpense;
window.startEditExpense = startEditExpense; window.cancelEditExpense = cancelEditExpense; window.updateExpense = updateExpense;
window.deleteExpenseFromEdit = deleteExpenseFromEdit; window.copySettlementSummary = copySettlementSummary;
window.generateLedgerReport = generateLedgerReport; window.switchLanguage = switchLanguage;
window.saveCardLayout = saveCardLayout; window.selectAllSplits = selectAllSplits; window.saveSettings = saveSettings;
window.selectSettingsLang = selectSettingsLang; window.selectSettingsCurrency = selectSettingsCurrency; window.selectSettingsTheme = selectSettingsTheme;
window.openSettlementModal = openSettlementModal; window.openEditSettlementModal = openEditSettlementModal;
window.closeSettlementModal = closeSettlementModal; window.submitSettlementPayment = submitSettlementPayment;
window.deleteSettlementPayment = deleteSettlementPayment;

document.addEventListener('DOMContentLoaded', () => {
    initTaglineCarousel(); 
    initCardDragging();
    const dateInput = document.getElementById('expenseDate');
    if (dateInput) dateInput.value = formatToISODate(new Date());
    
    // Auto-Recall via Shared Link URL Parameter
    const urlParams = new URLSearchParams(window.location.search);
    const sharedTab = urlParams.get('tab') || urlParams.get('ledger');
    if (sharedTab) {
        switchModalTab('recall');
        setTimeout(() => {
            const archiveSelect = document.getElementById('archiveSelect');
            if (archiveSelect) archiveSelect.value = sharedTab;
        }, 500);
    }

    render(); 
    loadGoogleSheetsArchive();
});
