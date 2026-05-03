// =========================================================
// 1. IMPORTS
// =========================================================
import { useEffect, useRef, useState } from 'react';

// =========================================================
// 2. STATUS CHIP
// =========================================================
function StatusChip({ status }) {
    const map = {
        Unmatched: ['#fee2e2', '#991b1b'],
        'Partially Matched': ['#fef9c3', '#854d0e'],
        'Fully Matched': ['#dcfce7', '#166534'],
        'On Hold': ['#e0e7ff', '#3730a3'],
    };

    const [bg, color] = map[status] || ['#e2e8f0', '#334155'];

    return (
        <span
            style={{
                padding: '4px 10px',
                borderRadius: 20,
                fontSize: 12,
                fontWeight: 800,
                background: bg,
                color,
                whiteSpace: 'nowrap',
            }}
        >
            {status || 'Unmatched'}
        </span>
    );
}

// =========================================================
// 3. ACCOUNTING COMPONENT
// =========================================================
export default function Accounting() {
    const fileInputRef = useRef(null);

    // =========================================================
    // 4. STATE
    // =========================================================
    const [activeTab, setActiveTab] = useState(
        () => localStorage.getItem('accountingTab') || 'Bank Statements'
    );

    const [bankFiles, setBankFiles] = useState([]);
    const [selectedBankFile, setSelectedBankFile] = useState(null);
    const [bankTransactions, setBankTransactions] = useState([]);

    const [recordTab, setRecordTab] = useState('Bills');
    const [matchableBills, setMatchableBills] = useState([]);
    const [selectedBills, setSelectedBills] = useState([]);

    const [historyTab, setHistoryTab] = useState('Matched');
    const [historySearch, setHistorySearch] = useState('');
    const [historySubTab, setHistorySubTab] = useState('Bills');
    const [historyTransactions, setHistoryTransactions] = useState([]);
    const [historyTypeFilter, setHistoryTypeFilter] = useState('All');
    const [historySort, setHistorySort] = useState('Date');

    const selectedTxnRef = useRef(null);

    const [selectedTxn, setSelectedTxn] = useState(null);
    const [showAllocationPopup, setShowAllocationPopup] = useState(false);
    const [allocationInputs, setAllocationInputs] = useState({});

    const [showMatchedBillsPopup, setShowMatchedBillsPopup] = useState(false);
    const [selectedAllocations, setSelectedAllocations] = useState([]);

    const tabs = [
        'Bank Statements',
        'Quick Match Bill/Invoice',
        'Transactions History',
        'Audit',
    ];
    // =========================================================
    // QUICK MATCH BANK SIDE TAB
    // =========================================================
    const [bankSideTab, setBankSideTab] = useState('Debit');

    // =========================================================
    // BANK FILE FILTER
    // =========================================================
    const [bankFileFilter, setBankFileFilter] = useState('Active');

    // =========================================================
    // BANK STATEMENT TOP RIGHT MENU
    // =========================================================
    const [showStatementMenu, setShowStatementMenu] = useState(false);





    // =========================================================
    // CREATE BILL POPUP STATE
    // =========================================================
    const [showCreateBillPopup, setShowCreateBillPopup] = useState(false);
    const [createBillTxn, setCreateBillTxn] = useState(null);
    const [createBillLoading, setCreateBillLoading] = useState(false);

    const [expenseType, setExpenseType] = useState('Company'); // Company | Project
    const [companyExpenseType, setCompanyExpenseType] = useState('Material');

    const [selectedProject, setSelectedProject] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedSubcategory, setSelectedSubcategory] = useState('');
    const [vendorName, setVendorName] = useState('');
    const [billAmount, setBillAmount] = useState('');
    const [attachment, setAttachment] = useState(null);
    const [projects, setProjects] = useState([]);
    const [projectCategories, setProjectCategories] = useState([]);

    // =========================================================
    // 5. STYLES
    // =========================================================
    const page = {
        width: '100%',
    };

    const topTitle = {
        margin: '0 0 8px 0',
        textAlign: 'center',
        fontSize: 30,
        fontWeight: 900,
        color: '#0f172a',
    };

    const topTabs = {
        display: 'flex',
        justifyContent: 'center',
        gap: 10,
        marginBottom: 12,
        flexWrap: 'wrap',
    };

    const tabButton = (active) => ({
        padding: '8px 16px',
        borderRadius: 10,
        border: active ? '1px solid #2563eb' : '1px solid #cbd5e1',
        background: active ? '#dbeafe' : '#ffffff',
        cursor: 'pointer',
        fontWeight: 900,
        fontSize: 14,
    });

    const shell = {
        background: '#ffffff',
        borderRadius: 14,
        padding: 10,
        boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        minHeight: 'calc(100vh - 210px)',
        width: '100%',
        boxSizing: 'border-box',
    };

    const panel = {
        border: '1px solid #dbe3ee',
        borderRadius: 10,
        background: '#ffffff',
        overflow: 'hidden',
        minHeight: 'calc(100vh - 265px)',
    };

    const panelHeader = {
        padding: '9px 10px',
        fontWeight: 900,
        background: '#f8fafc',
        borderBottom: '1px solid #e2e8f0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 10,
    };

    const th = {
        padding: '8px 10px',
        fontSize: 13,
        fontWeight: 900,
        color: '#0f172a',
        background: '#f1f5f9',
        borderBottom: '1px solid #cbd5e1',
        textAlign: 'left',
        whiteSpace: 'nowrap',
    };

    const td = {
        padding: '8px 10px',
        fontSize: 13,
        color: '#334155',
        borderBottom: '1px solid #e2e8f0',
        verticalAlign: 'middle',
    };

    const primaryBtn = {
        padding: '6px 12px',
        borderRadius: 8,
        border: '1px solid #2563eb',
        background: '#2563eb',
        color: '#ffffff',
        fontWeight: 900,
        cursor: 'pointer',
    };

    const secondaryBtn = {
        padding: '6px 12px',
        borderRadius: 8,
        border: '1px solid #cbd5e1',
        background: '#ffffff',
        color: '#0f172a',
        fontWeight: 900,
        cursor: 'pointer',
    };

    const dangerBtn = {
        padding: '6px 12px',
        borderRadius: 8,
        border: '1px solid #dc2626',
        background: '#ffffff',
        color: '#dc2626',
        fontWeight: 900,
        cursor: 'pointer',
    };

    const disabledBtn = {
        padding: '6px 12px',
        borderRadius: 8,
        border: '1px solid #94a3b8',
        background: '#94a3b8',
        color: '#ffffff',
        fontWeight: 900,
        cursor: 'not-allowed',
    };

    const smallInput = {
        padding: 6,
        borderRadius: 6,
        border: '1px solid #cbd5e1',
        width: 120,
    };
    const overlayStyle = {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(0,0,0,0.4)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 999,
    };

    const popupStyle = {
        background: '#fff',
        padding: 20,
        borderRadius: 10,
        width: 600,
        maxHeight: '80vh',
        overflowY: 'auto',
    };

    // =========================================================
    // 6. HELPERS
    // =========================================================
    function formatCurrency(value) {
        const number = Number(value || 0);

        return number.toLocaleString('en-US', {
            style: 'currency',
            currency: 'USD',
        });
    }

    function getTransactionType(direction) {
        return direction === 'IN' ? 'Credit' : 'Debit';
    }

    function getAbsoluteAmount(value) {
        return Math.abs(Number(value || 0));
    }

    function getSelectedCategorySubcategories() {
        const category = projectCategories.find((cat) => cat.id === selectedCategory);
        return category?.subcategories || [];
    }

    // =========================================================
    // 6A. REMAINING CREDIT / DEBIT CALCULATION
    // =========================================================
    function getRemainingCredit() {
        return bankTransactions
            .filter((txn) => txn.direction === 'IN' && txn.match_status !== 'Matched')
            .reduce((sum, txn) => sum + Number(txn.remaining_amount || 0), 0);
    }

    function getRemainingDebit() {
        return bankTransactions
            .filter((txn) => txn.direction === 'OUT' && txn.match_status !== 'Matched')
            .reduce((sum, txn) => sum + Number(txn.remaining_amount || 0), 0);
    }

    function selectedRecordsCount() {
        if (recordTab === 'Bills') return selectedBills.length;
        return 0;
    }

    function canUseMatchButton() {
        return selectedRecordsCount() > 0;
    }

    function toggleBillSelection(bill) {
        const exists = selectedBills.some((item) => item.id === bill.id);

        if (exists) {
            setSelectedBills(selectedBills.filter((item) => item.id !== bill.id));
        } else {
            setSelectedBills([...selectedBills, bill]);
        }
    }

    function isBillSelected(billId) {
        return selectedBills.some((bill) => bill.id === billId);
    }
    // =========================================================
    // 6B. BANK STATEMENT SUMMARY CALCULATION
    // =========================================================
    function getBankSummary() {
        const totalCredit = bankTransactions
            .filter((txn) => txn.direction === 'IN')
            .reduce((sum, txn) => sum + Number(txn.amount || 0), 0);

        const creditAllocated = bankTransactions
            .filter((txn) => txn.direction === 'IN')
            .reduce((sum, txn) => sum + Number(txn.allocated_amount || 0), 0);

        const totalDebit = bankTransactions
            .filter((txn) => txn.direction === 'OUT')
            .reduce((sum, txn) => sum + Math.abs(Number(txn.amount || 0)), 0);

        const debitAllocated = bankTransactions
            .filter((txn) => txn.direction === 'OUT')
            .reduce((sum, txn) => sum + Number(txn.allocated_amount || 0), 0);

        return {
            totalCredit,
            creditAllocated,
            creditRemaining: totalCredit - creditAllocated,
            totalDebit,
            debitAllocated,
            debitRemaining: totalDebit - debitAllocated,
        };
    }

    // =========================================================
    // 7. API CALLS
    // =========================================================
    useEffect(() => {
        localStorage.setItem('accountingTab', activeTab);
    }, [activeTab]);

    useEffect(() => {
        loadBankFiles();
        loadMatchableBills();
        loadProjects();
    }, []);

    async function loadBankFiles() {
        try {
            const res = await fetch('http://localhost:3000/api/bank-statement-files');
            const data = await res.json();
            setBankFiles(data || []);
        } catch (err) {
            console.error('Error loading bank files:', err);
        }
    }
    // =========================================================
    // LOAD PROJECTS
    // =========================================================
    async function loadProjects() {
        try {
            const res = await fetch('http://localhost:3000/api/projects');
            const data = await res.json();
            setProjects(data || []);
        } catch (err) {
            console.error('Error loading projects:', err);
        }
    }

    // =========================================================
    // LOAD PROJECT CATEGORIES
    // =========================================================
    async function loadProjectCategories(projectId) {
        if (!projectId) {
            setProjectCategories([]);
            return;
        }

        try {
            const res = await fetch(
                `http://localhost:3000/api/projects/${projectId}/categories`
            );
            const data = await res.json();
            setProjectCategories(data || []);
        } catch (err) {
            console.error('Error loading project categories:', err);
        }
    }

    async function loadMatchableBills() {
        try {
            const res = await fetch('http://localhost:3000/api/accounting/matchable-bills');
            const data = await res.json();
            setMatchableBills(data || []);
        } catch (err) {
            console.error('Error loading matchable bills:', err);
        }
    }

    async function openBankFile(file) {
        setSelectedBankFile(file);
        setSelectedTxn(null);

        try {
            const res = await fetch(`http://localhost:3000/api/bank-transactions/${file.id}`);
            const data = await res.json();
            setBankTransactions(data || []);
        } catch (err) {
            console.error('Error loading bank transactions:', err);
        }
    }
    // =========================================================
    // DOWNLOAD BANK STATEMENT TEMPLATE
    // =========================================================
    function downloadStatementTemplate() {
        const csvContent =
            'date,description,amount,transaction_id\n' +
            '01-04-2026,ABC Vendor Payment,-5000,REF-1001\n' +
            '02-04-2026,Client Payment,12000,REF-1002\n';

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);

        const link = document.createElement('a');
        link.href = url;
        link.download = 'bank-statement-template.csv';
        link.click();

        URL.revokeObjectURL(url);
    }
    async function handleFileUpload(e) {
        const file = e.target.files?.[0];
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch('http://localhost:3000/api/bank-statements/upload', {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || 'Upload failed');
                return;
            }

            await loadBankFiles();

            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (err) {
            console.error('Upload failed:', err);
            alert('Upload failed');
        }
    }
    // =========================================================
    // 7A. LOAD TRANSACTIONS HISTORY
    // =========================================================
    async function loadTransactionHistory(status = null) {
        try {
            let url = 'http://localhost:3000/api/accounting/transaction-history';

            if (status) {
                url += `?status=${status}`;
            }

            const res = await fetch(url);
            const data = await res.json();

            setHistoryTransactions(data || []);
        } catch (err) {
            console.error('Error loading transaction history:', err);
        }
    }
    // =========================================================
    // 7B. AUTO LOAD HISTORY WHEN TAB CHANGES
    // =========================================================
    useEffect(() => {
        if (activeTab !== 'Transactions History') return;

        if (historyTab === 'Matched') {
            loadTransactionHistory('Matched');
        }

        if (historyTab === 'Hold / Partial') {
            if (historySubTab === 'Hold') {
                loadTransactionHistory('Hold');
            } else {
                loadTransactionHistory('Partial');
            }
        }

        if (historyTab === 'Unmatched') {
            loadTransactionHistory('Unmatched');
        }
    }, [activeTab, historyTab, historySubTab]);

    // =========================================================
    // AUTO LOAD FILE WHEN SELECTED
    // =========================================================
    useEffect(() => {
        if (!selectedBankFile?.id) return;

        async function loadSelectedFileTransactions() {
            try {
                const res = await fetch(
                    `http://localhost:3000/api/bank-transactions/${selectedBankFile.id}`
                );
                const data = await res.json();
                setBankTransactions(data || []);
            } catch (err) {
                console.error('Error auto-loading selected bank file:', err);
            }
        }

        loadSelectedFileTransactions();
    }, [selectedBankFile?.id]);


    useEffect(() => {
        if (selectedTxnRef.current) {
            selectedTxnRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [bankTransactions, selectedTxn]);

    // =========================================================
    // LOAD CATEGORIES WHEN PROJECT CHANGES
    // =========================================================
    useEffect(() => {
        if (!selectedProject) {
            setProjectCategories([]);
            setSelectedCategory('');
            setSelectedSubcategory('');
            return;
        }

        loadProjectCategories(selectedProject);
        setSelectedCategory('');
        setSelectedSubcategory('');
    }, [selectedProject]);

    // =========================================================
    // 8. ACTION HANDLERS
    // =========================================================
    function goBackToBankFiles() {
        setSelectedBankFile(null);
        setBankTransactions([]);
        setSelectedTxn(null);
    }

    function handleRenameFile(file) {
        const newName = prompt('Enter new file name', file.original_file_name || '');

        if (!newName) return;

        alert('Rename backend route will be added later');
    }

    // =========================================================
    // VIEW ALLOCATIONS (BILLS UNDER TRANSACTION)
    // =========================================================
    function handleViewAllocations(txn) {
        const allocations = historyTransactions.filter(
            (row) => row.id === txn.id && row.allocation_id
        );

        setSelectedAllocations(allocations);
        setShowAllocationPopup(true);
    }

    // =========================================================
    // DELETE OR ARCHIVE BANK STATEMENT FILE
    // =========================================================
    async function handleDeleteFile(file) {
        const ok = confirm(`Delete or archive ${file.original_file_name || 'this file'}?`);
        if (!ok) return;

        try {
            const res = await fetch(
                `http://localhost:3000/api/bank-statement-files/${file.id}`,
                {
                    method: 'DELETE',
                }
            );

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || 'Delete failed');
                return;
            }

            alert(data.message);

            await loadBankFiles();

            if (selectedBankFile?.id === file.id) {
                goBackToBankFiles();
            }
        } catch (err) {
            console.error('Delete/archive failed:', err);
            alert('Delete/archive failed');
        }
    }
    // =========================================================
    // UNARCHIVE BANK STATEMENT FILE
    // =========================================================
    async function handleUnarchiveFile(file) {
        try {
            const res = await fetch(
                `http://localhost:3000/api/bank-statement-files/${file.id}/unarchive`,
                {
                    method: 'PUT',
                }
            );

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || 'Unarchive failed');
                return;
            }

            alert(data.message);
            await loadBankFiles();
        } catch (err) {
            console.error('Unarchive failed:', err);
            alert('Unarchive failed');
        }
    }

    // =========================================================
    // CREATE BILL FROM TRANSACTION (stub for now)
    // =========================================================
    function handleCreateBillFromTxn(txn) {
        if (txn.direction !== 'OUT') {
            alert('Create Bill allowed only for Debit transactions');
            return;
        }

        setCreateBillTxn(txn);
        setBillAmount(Math.abs(Number(txn.remaining_amount || txn.amount)));
        setVendorName(txn.description || '');
        setShowCreateBillPopup(true);
    }

    // =========================================================
    // SUBMIT CREATE BILL FROM TRANSACTION
    // =========================================================
    async function submitCreateBillFromTxn(approveNow) {
        if (!createBillTxn) {
            alert('No transaction selected');
            return;
        }

        const remainingAmount = Number(
            createBillTxn.remaining_amount ??
            Math.abs(Number(createBillTxn.amount || 0))
        );

        const amount = Number(billAmount || 0);

        if (createBillTxn.direction !== 'OUT') {
            alert('Create Bill is allowed only for Debit transactions');
            return;
        }
        if (expenseType === 'Project' && !selectedProject) {
            alert('Project is required');
            return;
        }

        if (expenseType === 'Project' && !selectedCategory) {
            alert('Category is required');
            return;
        }

        if (!vendorName.trim()) {
            alert('Vendor is required');
            return;
        }

        if (!amount || amount <= 0) {
            alert('Bill amount must be greater than 0');
            return;
        }

        if (amount > remainingAmount) {
            alert('Bill amount cannot exceed transaction remaining amount');
            return;
        }

        const formData = new FormData();
        formData.append('bank_transaction_id', createBillTxn.id);
        formData.append('expense_type', expenseType);
        formData.append('company_expense_type', companyExpenseType);
        formData.append('vendor_name', vendorName);
        formData.append('bill_amount', amount);
        formData.append('approve_now', approveNow ? 'true' : 'false');

        if (expenseType === 'Project') {
            formData.append('project_id', selectedProject);
            formData.append('category_id', selectedCategory);
            formData.append('subcategory_id', selectedSubcategory);
        }

        if (attachment) {
            formData.append('attachment', attachment);
        }

        try {
            setCreateBillLoading(true);

            const res = await fetch(
                'http://localhost:3000/api/accounting/create-bill-from-transaction',
                {
                    method: 'POST',
                    body: formData,
                }
            );

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || 'Create bill failed');
                return;
            }

            alert(data.message || 'Bill created successfully');

            setShowCreateBillPopup(false);
            setCreateBillTxn(null);
            setVendorName('');
            setBillAmount('');
            setAttachment(null);

            await loadMatchableBills();

            if (selectedBankFile) {
                await openBankFile(selectedBankFile);
            }

            if (activeTab === 'Transactions History') {
                if (historyTab === 'Matched') await loadTransactionHistory('Matched');
                if (historyTab === 'Unmatched') await loadTransactionHistory('Unmatched');
                if (historyTab === 'Hold / Partial' && historySubTab === 'Hold') {
                    await loadTransactionHistory('Hold');
                }
                if (historyTab === 'Hold / Partial' && historySubTab === 'Partial') {
                    await loadTransactionHistory('Partial');
                }
            }
        } catch (err) {
            console.error('Create bill failed:', err);
            alert('Create bill failed');
        } finally {
            setCreateBillLoading(false);
        }
    }

    // =========================================================
    // UNMATCH ALLOCATION
    // =========================================================
    async function handleUnmatchAllocation(allocationId) {
        const ok = confirm('Unmatch this allocation?');
        if (!ok) return;

        try {
            const res = await fetch(
                `http://localhost:3000/api/accounting/allocations/${allocationId}`,
                { method: 'DELETE' }
            );

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || 'Unmatch failed');
                return;
            }

            alert('Unmatched successfully');

            // 🔥 refresh everything impacted
            await loadTransactionHistory(historyTab === 'Matched' ? 'Matched' : null);
            await loadMatchableBills();

            if (selectedBankFile) {
                await openBankFile(selectedBankFile);
            }
        } catch (err) {
            console.error(err);
            alert('Unmatch failed');
        }
    }

    function handleViewAllocations(txn) {
        const allocations = historyTransactions.filter(
            (row) => row.id === txn.id && row.allocation_id
        );

        setSelectedAllocations(allocations);
        setShowMatchedBillsPopup(true);
    }
    //=========================================================
    // 8A. MATCH TRANSACTION TO SELECTED BILLS
    // =========================================================
    async function saveBillMatch(txn, billAllocations) {
        try {
            const res = await fetch('http://localhost:3000/api/accounting/match-transaction', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    bank_transaction_id: txn.id,
                    allocations: billAllocations,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || 'Match failed');
                return;
            }

            alert(data.message || 'Matched successfully');

            await loadMatchableBills();

            if (selectedBankFile) {
                await openBankFile(selectedBankFile);
            }

            setSelectedBills([]);
            setSelectedTxn(null);
            setAllocationInputs({});
            setShowAllocationPopup(false);
        } catch (err) {
            console.error('Match failed:', err);
            alert('Match failed');
        }
    }

    // =========================================================
    // 8C. HANDLE MATCH CLICK WITH AUTO ALLOCATION
    // =========================================================
    function handleTransactionMatchClick(txn) {
        if (!canUseMatchButton()) return;

        setSelectedTxn(txn);

        if (recordTab !== 'Bills') return;

        const txnAmount = Number(
            txn.remaining_amount ??
            (getAbsoluteAmount(txn.amount) - Number(txn.allocated_amount || 0))
        );

        // CASE 1: One bill selected
        if (selectedBills.length === 1) {
            const bill = selectedBills[0];
            const billRemaining = Number(bill.remaining_amount || bill.bill_amount || 0);

            // If transaction amount and bill amount are same
            // OR transaction is less than bill remaining
            // system can match directly without popup
            if (txnAmount <= billRemaining) {
                saveBillMatch(txn, [
                    {
                        bill_id: bill.id,
                        amount: txnAmount,
                    },
                ]);
                return;
            }

            // If transaction is greater than bill remaining,
            // match bill remaining and transaction becomes partial
            if (txnAmount > billRemaining) {
                saveBillMatch(txn, [
                    {
                        bill_id: bill.id,
                        amount: billRemaining,
                    },
                ]);
                return;
            }
        }

        // CASE 2: Multiple bills selected
        // Open allocation popup
        const startingAllocations = {};

        selectedBills.forEach((bill) => {
            startingAllocations[bill.id] = '';
        });

        setAllocationInputs(startingAllocations);
        setShowAllocationPopup(true);
    }
    // =========================================================
    // 8B. CONFIRM MANUAL ALLOCATION POPUP
    // =========================================================
    function handleConfirmAllocation() {
        if (!selectedTxn) {
            alert('Select a bank transaction first');
            return;
        }

        const billAllocations = selectedBills
            .map((bill) => ({
                bill_id: bill.id,
                amount: Number(allocationInputs[bill.id] || 0),
            }))
            .filter((item) => item.amount > 0);

        if (billAllocations.length === 0) {
            alert('Enter allocation amount');
            return;
        }

        const totalAllocated = billAllocations.reduce(
            (sum, item) => sum + Number(item.amount || 0),
            0
        );

        const txnAmount = getAbsoluteAmount(selectedTxn.amount);

        if (totalAllocated > txnAmount) {
            alert('Allocation exceeds transaction amount');
            return;
        }

        saveBillMatch(selectedTxn, billAllocations);
    }

    // =========================================================
    // HOLD TRANSACTION
    // =========================================================
    async function handleHoldTransaction(txn) {
        const ok = confirm('Move this transaction to Hold?');
        if (!ok) return;

        try {
            const res = await fetch(
                `http://localhost:3000/api/accounting/bank-transactions/${txn.id}/hold`,
                {
                    method: 'PUT',
                }
            );

            const data = await res.json();

            if (!res.ok) {
                alert(data.message || 'Hold failed');
                return;
            }

            alert(data.message || 'Transaction moved to hold');

            if (selectedBankFile) {
                await openBankFile(selectedBankFile);
            }

            if (activeTab === 'Transactions History') {
                await loadTransactionHistory('Hold');
            }
        } catch (err) {
            console.error('Hold failed:', err);
            alert('Hold failed');
        }
    }

    // =========================================================
    // 9. RENDER: BANK FILES LIST
    // =========================================================
    function renderBankFilesList({ showActions = true } = {}) {
        const visibleFiles = bankFiles.filter((file) => {
            if (bankFileFilter === 'Archived') {
                return file.status === 'archived';
            }

            return file.status !== 'archived';
        });
        return (
            <div style={{ padding: 10 }}>
                {visibleFiles.length === 0 ? (
                    <div style={{ color: '#64748b' }}>No bank statements uploaded yet</div>
                ) : (
                    <div style={{ display: 'grid', gap: 8 }}>
                        {visibleFiles.map((file) => (
                            <div
                                key={file.id}
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr auto auto',
                                    gap: 8,
                                    alignItems: 'center',
                                    padding: 10,
                                    border: '1px solid #e2e8f0',
                                    borderRadius: 8,
                                    background: '#ffffff',
                                }}
                            >
                                <div>
                                    <div
                                        onClick={() => openBankFile(file)}
                                        style={{
                                            fontWeight: 900,
                                            cursor: 'pointer',
                                            color: '#0f172a',
                                        }}
                                    >
                                        {file.original_file_name || 'Bank statement'}
                                    </div>

                                    <div style={{ fontSize: 12, color: '#64748b' }}>
                                        Uploaded:{' '}
                                        {file.uploaded_at
                                            ? new Date(file.uploaded_at).toLocaleDateString()
                                            : '-'}{' '}
                                        | Status: {file.status || '-'}
                                    </div>
                                </div>

                                {showActions && (
                                    <button onClick={() => handleRenameFile(file)} style={secondaryBtn}>
                                        Rename
                                    </button>
                                )}


                                {showActions && (
                                    <button onClick={() => handleDeleteFile(file)} style={dangerBtn}>
                                        Delete
                                    </button>
                                )}
                                {showActions && file.status === 'archived' && (
                                    <button onClick={() => handleUnarchiveFile(file)} style={secondaryBtn}>
                                        Unarchive
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }
    // =========================================================
    // 9A. RENDER: BANK STATEMENT SUMMARY
    // =========================================================
    function renderBankStatementSummary() {
        const summary = getBankSummary();

        return (
            <div
                style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                    minWidth: 520,
                }}
            >
                <div
                    style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: '#f0fdf4',
                        border: '1px solid #bbf7d0',
                    }}
                >
                    <div style={{ fontWeight: 900, color: '#166534' }}>CREDIT</div>
                    <div style={{ fontSize: 12 }}>
                        Total: {formatCurrency(summary.totalCredit)} | Allocated:{' '}
                        {formatCurrency(summary.creditAllocated)} | Remaining:{' '}
                        {formatCurrency(summary.creditRemaining)}
                    </div>
                </div>

                <div
                    style={{
                        padding: '8px 10px',
                        borderRadius: 10,
                        background: '#fef2f2',
                        border: '1px solid #fecaca',
                    }}
                >
                    <div style={{ fontWeight: 900, color: '#991b1b' }}>DEBIT</div>
                    <div style={{ fontSize: 12 }}>
                        Total: {formatCurrency(summary.totalDebit)} | Allocated:{' '}
                        {formatCurrency(summary.debitAllocated)} | Remaining:{' '}
                        {formatCurrency(summary.debitRemaining)}
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================
    // 10. RENDER: BANK STATEMENTS TAB TRANSACTIONS
    // =========================================================
    function renderBankStatementTransactionTable() {
        return (
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
                    <thead>
                        <tr>
                            <th style={th}>Date</th>
                            <th style={th}>Payee / Beneficiary</th>
                            <th style={th}>Amount</th>
                            <th style={th}>Type</th>
                            <th style={th}>Allocated</th>
                            <th style={th}>Status</th>
                            <th style={th}>Bank Reference ID</th>
                            <th style={th}>Match Bill / Invoice</th>
                        </tr>
                    </thead>

                    <tbody>
                        {bankTransactions.length === 0 ? (
                            <tr>
                                <td style={td} colSpan={8}>
                                    No transactions found for this statement
                                </td>
                            </tr>
                        ) : (
                            bankTransactions.map((txn) => (
                                <tr key={txn.id}>
                                    <td style={td}>
                                        {txn.transaction_date
                                            ? new Date(txn.transaction_date).toLocaleDateString()
                                            : '-'}
                                    </td>

                                    <td style={td}>{txn.description || '-'}</td>

                                    <td style={td}>
                                        <span
                                            style={{
                                                fontWeight: 900,
                                                color: txn.direction === 'OUT' ? '#dc2626' : '#16a34a',
                                            }}
                                        >
                                            {formatCurrency(txn.amount)}
                                        </span>
                                    </td>

                                    <td style={td}>{getTransactionType(txn.direction)}</td>

                                    <td style={td}>
                                        <span
                                            style={{
                                                fontWeight: 900,
                                                color: txn.direction === 'OUT' ? '#dc2626' : '#16a34a',
                                            }}
                                        >
                                            {formatCurrency(txn.allocated_amount || 0)}
                                        </span>
                                    </td>

                                    <td style={td}>
                                        <StatusChip status={txn.match_status || 'Unmatched'} />
                                    </td>

                                    <td style={{ ...td, fontSize: 12 }}>
                                        {txn.external_transaction_id || ''}
                                    </td>

                                    <td style={td}>
                                        <button
                                            onClick={() => {
                                                setActiveTab('Quick Match Bill/Invoice');

                                                setSelectedTxn(txn);
                                                setBankSideTab(txn.direction === 'IN' ? 'Credit' : 'Debit');
                                                setSelectedBankFile({
                                                    id: txn.statement_file_id,
                                                    original_file_name: txn.original_file_name,
                                                });
                                            }}
                                            style={primaryBtn}
                                        >
                                            Match
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        );
    }

    // =========================================================
    // 11. RENDER: QUICK MATCH LEFT BANK TABLE
    // =========================================================
    function renderQuickMatchBankTable() {
        return (
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 780 }}>
                    <thead>
                        <tr>
                            <th style={th}>Date</th>
                            <th style={th}>Payee / Beneficiary</th>
                            <th style={th}>Amount</th>
                            <th style={th}>Type</th>
                            <th style={th}>Allocated</th>
                            <th style={th}>Match</th>
                            <th style={th}>Hold</th>
                        </tr>
                    </thead>

                    <tbody>
                        {bankTransactions.length === 0 ? (
                            <tr>
                                <td style={td} colSpan={7}>
                                    No transactions found for this statement
                                </td>
                            </tr>
                        ) : (
                            bankTransactions
                                .filter(
                                    (txn) =>
                                        txn.match_status === 'Unmatched' ||
                                        txn.match_status === 'Partial' ||
                                        txn.match_status === 'Hold'
                                )
                                .filter((txn) => {
                                    if (bankSideTab === 'Debit') return txn.direction === 'OUT';
                                    if (bankSideTab === 'Credit') return txn.direction === 'IN';
                                    return true;
                                })
                                .map((txn) => {
                                    const enabled = canUseMatchButton();

                                    return (
                                        <tr
                                            key={txn.id}
                                            ref={selectedTxn?.id === txn.id ? selectedTxnRef : null}
                                            style={{
                                                background:
                                                    selectedTxn?.id === txn.id ? '#dbeafe' : '#ffffff',
                                            }}
                                        >
                                            <td style={td}>
                                                {txn.transaction_date
                                                    ? new Date(txn.transaction_date).toLocaleDateString()
                                                    : '-'}
                                            </td>

                                            <td style={td}>{txn.description || '-'}</td>

                                            <td style={td}>
                                                <span
                                                    style={{
                                                        fontWeight: 900,
                                                        color: txn.direction === 'OUT' ? '#dc2626' : '#16a34a',
                                                    }}
                                                >
                                                    {formatCurrency(txn.amount)}
                                                </span>
                                            </td>

                                            <td style={td}>{getTransactionType(txn.direction)}</td>

                                            <td style={td}>
                                                <span
                                                    style={{
                                                        fontWeight: 900,
                                                        color: txn.direction === 'OUT' ? '#dc2626' : '#16a34a',
                                                    }}
                                                >
                                                    {formatCurrency(txn.allocated_amount || 0)}
                                                </span>
                                            </td>

                                            <td style={td}>
                                                <button
                                                    disabled={!enabled || (selectedTxn && selectedTxn.id !== txn.id)}
                                                    onClick={(e) => {
                                                        e.stopPropagation();

                                                        if (selectedTxn && selectedTxn.id !== txn.id) return;

                                                        handleTransactionMatchClick(txn);
                                                    }}
                                                    style={{
                                                        padding: '6px 12px',
                                                        borderRadius: 8,
                                                        border: '1px solid #2563eb',
                                                        background:
                                                            !enabled || (selectedTxn && selectedTxn.id !== txn.id)
                                                                ? '#94a3b8'
                                                                : '#2563eb',
                                                        color: '#ffffff',
                                                        fontWeight: 900,
                                                        cursor:
                                                            !enabled || (selectedTxn && selectedTxn.id !== txn.id)
                                                                ? 'not-allowed'
                                                                : 'pointer',
                                                    }}
                                                >
                                                    Match
                                                </button>
                                            </td>

                                            <td style={td}>
                                                {txn.match_status === 'Hold' ? (
                                                    <span style={{ fontWeight: 800, color: '#64748b' }}>On Hold</span>
                                                ) : (
                                                    <button
                                                        style={secondaryBtn}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleHoldTransaction(txn);
                                                        }}
                                                    >
                                                        Hold
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                        )}
                    </tbody>
                </table>
            </div>
        );
    }

    // =========================================================
    // 12. RENDER: BILLS TABLE
    // =========================================================
    function renderBillsTable() {
        return (
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
                    <thead>
                        <tr>
                            <th style={th}>Select</th>
                            <th style={th}>Project Name</th>
                            <th style={th}>Vendor</th>
                            <th style={th}>Title</th>
                            <th style={th}>Category</th>
                            <th style={th}>Bill Amount</th>
                        </tr>
                    </thead>

                    <tbody>
                        {matchableBills.length === 0 ? (
                            <tr>
                                <td style={td} colSpan={6}>
                                    No approved unpaid bills found
                                </td>
                            </tr>
                        ) : (
                            matchableBills.map((bill) => (
                                <tr key={bill.id}>
                                    <td style={td}>
                                        <input
                                            type="checkbox"
                                            checked={isBillSelected(bill.id)}
                                            onChange={() => toggleBillSelection(bill)}
                                        />
                                    </td>

                                    <td style={td}>{bill.project_name || '-'}</td>
                                    <td style={td}>{bill.vendor_name || '-'}</td>
                                    <td style={td}>{bill.title || '-'}</td>
                                    <td style={td}>{bill.category_name || '-'}</td>

                                    <td style={td}>
                                        {formatCurrency(bill.remaining_amount || bill.bill_amount)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        );
    }

    // =========================================================
    // 13. RENDER: INVOICES TABLE
    // =========================================================
    function renderInvoicesTable() {
        return (
            <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 760 }}>
                    <thead>
                        <tr>
                            <th style={th}>Select</th>
                            <th style={th}>Project Name</th>
                            <th style={th}>Invoiced To</th>
                            <th style={th}>Invoice No.</th>
                            <th style={th}>Invoice Amount</th>
                            <th style={th}>Due Date</th>
                        </tr>
                    </thead>

                    <tbody>
                        <tr>
                            <td style={td} colSpan={6}>
                                Invoices will connect after invoicing module is built
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        );
    }

    // =========================================================
    // 14. RENDER: TRANSACTIONS HISTORY
    // =========================================================
    function renderTransactionsHistory() {
        const mainTabs = ['Matched', 'Hold / Partial', 'Unmatched'];

        const sourceRows =
            historyTab === 'Matched' && historySubTab === 'Invoices'
                ? []
                : historyTransactions;

        const filteredRows = sourceRows
            .filter((txn) => {
                const search = historySearch.toLowerCase();

                const matchesSearch =
                    !search ||
                    (txn.description || '').toLowerCase().includes(search) ||
                    (txn.original_file_name || '').toLowerCase().includes(search) ||
                    (txn.external_transaction_id || '').toLowerCase().includes(search);

                const matchesType =
                    historyTypeFilter === 'All' ||
                    (historyTypeFilter === 'Credit' && txn.direction === 'IN') ||
                    (historyTypeFilter === 'Debit' && txn.direction === 'OUT');

                return matchesSearch && matchesType;
            })
            .sort((a, b) => {
                if (historySort === 'Amount') {
                    return Math.abs(Number(b.amount || 0)) - Math.abs(Number(a.amount || 0));
                }

                if (historySort === 'Allocated') {
                    return Number(b.allocated_amount || 0) - Number(a.allocated_amount || 0);
                }

                if (historySort === 'Remaining') {
                    return Number(b.remaining_amount || 0) - Number(a.remaining_amount || 0);
                }

                return new Date(b.transaction_date) - new Date(a.transaction_date);
            });
        // =========================================================
        // REMOVE DUPLICATES (GROUP BY TRANSACTION ID)
        // =========================================================
        const uniqueMap = new Map();

        filteredRows.forEach((row) => {
            if (!uniqueMap.has(row.id)) {
                uniqueMap.set(row.id, row);
            }
        });

        const uniqueRows = Array.from(uniqueMap.values());

        return (
            <div style={shell}>
                <div style={panelHeader}>
                    <span>Transactions History</span>

                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                            placeholder="Search payee, file, ref..."
                            value={historySearch}
                            onChange={(e) => setHistorySearch(e.target.value)}
                            style={{
                                padding: 7,
                                borderRadius: 8,
                                border: '1px solid #cbd5e1',
                                width: 230,
                            }}
                        />

                        <select
                            value={historyTypeFilter}
                            onChange={(e) => setHistoryTypeFilter(e.target.value)}
                            style={{
                                padding: 7,
                                borderRadius: 8,
                                border: '1px solid #cbd5e1',
                            }}
                        >
                            <option>All</option>
                            <option>Credit</option>
                            <option>Debit</option>
                        </select>

                        <select
                            value={historySort}
                            onChange={(e) => setHistorySort(e.target.value)}
                            style={{
                                padding: 7,
                                borderRadius: 8,
                                border: '1px solid #cbd5e1',
                            }}
                        >
                            <option>Date</option>
                            <option>Amount</option>
                            <option>Allocated</option>
                            <option>Remaining</option>
                        </select>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: 8, padding: 10 }}>
                    {mainTabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => {
                                setHistoryTab(tab);

                                if (tab === 'Matched') {
                                    setHistorySubTab('Bills');
                                }

                                if (tab === 'Hold / Partial') {
                                    setHistorySubTab('Hold');
                                }
                            }}
                            style={tabButton(historyTab === tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {historyTab === 'Matched' && (
                    <div style={{ display: 'flex', gap: 8, padding: '0 10px 10px' }}>
                        {['Bills', 'Invoices'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setHistorySubTab(tab)}
                                style={tabButton(historySubTab === tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                )}

                {historyTab === 'Hold / Partial' && (
                    <div style={{ display: 'flex', gap: 8, padding: '0 10px 10px' }}>
                        {['Hold', 'Partial'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setHistorySubTab(tab)}
                                style={tabButton(historySubTab === tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                )}

                <div style={{ padding: 10, overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1000 }}>
                        <thead>
                            {historyTab === 'Matched' && historySubTab === 'Bills' ? (
                                <tr>
                                    <th style={th}>Date</th>
                                    <th style={th}>Payee / Beneficiary</th>
                                    <th style={th}>Transaction Amount</th>
                                    <th style={th}>Total Allocated</th>
                                    <th style={th}>Type</th>
                                    <th style={th}>File Name</th>
                                    <th style={th}>Bank Ref ID</th>
                                    <th style={th}>Action</th>
                                </tr>
                            ) : (
                                <tr>
                                    <th style={th}>Date</th>
                                    <th style={th}>Payee / Beneficiary</th>
                                    <th style={th}>Transaction Amount</th>
                                    <th style={th}>Allocated Amount</th>
                                    <th style={th}>Remaining Amount</th>
                                    <th style={th}>Type</th>
                                    <th style={th}>Status</th>
                                    <th style={th}>File Name</th>
                                    <th style={th}>Bank Ref ID</th>
                                    <th style={th}>Action</th>
                                </tr>
                            )}
                        </thead>

                        <tbody>
                            {filteredRows.length === 0 ? (
                                <tr>
                                    <td style={td} colSpan={8}>
                                        No transactions found
                                    </td>
                                </tr>
                            ) : (
                                uniqueRows.map((txn) => (
                                    <tr key={txn.allocation_id || txn.id}>
                                        {historyTab === 'Matched' && historySubTab === 'Bills' ? (
                                            <>
                                                <td style={td}>
                                                    {txn.transaction_date
                                                        ? new Date(txn.transaction_date).toLocaleDateString()
                                                        : '-'}
                                                </td>

                                                <td style={td}>{txn.description || '-'}</td>

                                                <td style={td}>
                                                    <span
                                                        style={{
                                                            fontWeight: 900,
                                                            color: txn.direction === 'OUT' ? '#dc2626' : '#16a34a',
                                                        }}
                                                    >
                                                        {formatCurrency(txn.amount)}
                                                    </span>
                                                </td>

                                                <td style={td}>{formatCurrency(txn.allocated_amount || 0)}</td>

                                                <td style={td}>{getTransactionType(txn.direction)}</td>

                                                <td style={td}>{txn.original_file_name || '-'}</td>

                                                <td style={{ ...td, fontSize: 12 }}>
                                                    {txn.external_transaction_id || ''}
                                                </td>

                                                <td style={td}>
                                                    <button
                                                        style={secondaryBtn}
                                                        onClick={() => handleViewAllocations(txn)}
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td style={td}>
                                                    {txn.transaction_date
                                                        ? new Date(txn.transaction_date).toLocaleDateString()
                                                        : '-'}
                                                </td>

                                                <td style={td}>{txn.description || '-'}</td>

                                                <td style={td}>
                                                    <span
                                                        style={{
                                                            fontWeight: 900,
                                                            color: txn.direction === 'OUT' ? '#dc2626' : '#16a34a',
                                                        }}
                                                    >
                                                        {formatCurrency(txn.amount)}
                                                    </span>
                                                </td>

                                                <td style={td}>{formatCurrency(txn.allocated_amount || 0)}</td>

                                                <td style={td}>{formatCurrency(txn.remaining_amount || 0)}</td>

                                                <td style={td}>{getTransactionType(txn.direction)}</td>

                                                <td style={td}>
                                                    <StatusChip status={txn.match_status || 'Unmatched'} />
                                                </td>

                                                <td style={td}>{txn.original_file_name || '-'}</td>

                                                <td style={{ ...td, fontSize: 12 }}>
                                                    {txn.external_transaction_id || ''}
                                                </td>

                                                <td style={td}>
                                                    {historyTab === 'Hold / Partial' && historySubTab === 'Hold' && (
                                                        <div style={{ display: 'flex', gap: 6 }}>
                                                            <button
                                                                style={primaryBtn}
                                                                onClick={() => {
                                                                    setActiveTab('Quick Match Bill/Invoice');
                                                                    setSelectedTxn(txn);
                                                                    setBankSideTab(txn.direction === 'IN' ? 'Credit' : 'Debit');
                                                                    setSelectedBankFile({
                                                                        id: txn.statement_file_id,
                                                                        original_file_name: txn.original_file_name,
                                                                    });
                                                                }}
                                                            >
                                                                Match
                                                            </button>
                                                            {txn.direction === 'OUT' && (
                                                                <button
                                                                    style={secondaryBtn}
                                                                    onClick={() => handleCreateBillFromTxn(txn)}
                                                                >
                                                                    Create Bill
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}

                                                    {historyTab === 'Hold / Partial' && historySubTab === 'Partial' && (
                                                        <div style={{ display: 'flex', gap: 6 }}>
                                                            <button
                                                                style={primaryBtn}
                                                                onClick={() => {
                                                                    setActiveTab('Quick Match Bill/Invoice');
                                                                    setSelectedTxn(txn);
                                                                    setBankSideTab(txn.direction === 'IN' ? 'Credit' : 'Debit');
                                                                    setSelectedBankFile({
                                                                        id: txn.statement_file_id,
                                                                        original_file_name: txn.original_file_name,
                                                                    });
                                                                }}
                                                            >
                                                                Continue Match
                                                            </button>

                                                            {txn.direction === 'OUT' && (
                                                                <button
                                                                    style={secondaryBtn}
                                                                    onClick={() => handleCreateBillFromTxn(txn)}
                                                                >
                                                                    Create Bill
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}

                                                    {historyTab === 'Unmatched' && (
                                                        <div style={{ display: 'flex', gap: 6 }}>
                                                            <button
                                                                style={primaryBtn}
                                                                onClick={() => {
                                                                    setActiveTab('Quick Match Bill/Invoice');
                                                                    setSelectedTxn(txn);
                                                                    setBankSideTab(txn.direction === 'IN' ? 'Credit' : 'Debit');
                                                                    setSelectedBankFile({
                                                                        id: txn.statement_file_id,
                                                                        original_file_name: txn.original_file_name,
                                                                    });
                                                                }}
                                                            >
                                                                Match
                                                            </button>

                                                            <button
                                                                style={secondaryBtn}
                                                                onClick={() => handleHoldTransaction(txn)}
                                                            >
                                                                Hold
                                                            </button>

                                                            {txn.direction === 'OUT' && (
                                                                <button
                                                                    style={secondaryBtn}
                                                                    onClick={() => handleCreateBillFromTxn(txn)}
                                                                >
                                                                    Create Bill
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    // =========================================================
    // 15. RENDER: ALLOCATION POPUP
    // =========================================================
    function renderAllocationPopup() {
        if (!showAllocationPopup || !selectedTxn) return null;

        return (
            <div
                style={{
                    position: 'fixed',
                    inset: 0,
                    background: 'rgba(15, 23, 42, 0.45)',
                    zIndex: 9999,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <div
                    style={{
                        width: 760,
                        maxWidth: '95vw',
                        background: '#ffffff',
                        borderRadius: 14,
                        padding: 18,
                        boxShadow: '0 20px 50px rgba(15,23,42,0.25)',
                    }}
                >
                    <h3 style={{ marginTop: 0 }}>Allocate Match Amount</h3>

                    <div style={{ marginBottom: 12, fontWeight: 800 }}>
                        Transaction: {selectedTxn.description || '-'} | {formatCurrency(selectedTxn.amount)}
                    </div>

                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr>
                                <th style={th}>Project</th>
                                <th style={th}>Vendor</th>
                                <th style={th}>Title</th>
                                <th style={th}>Bill Amount</th>
                                <th style={th}>Allocate Amount</th>
                            </tr>
                        </thead>

                        <tbody>
                            {selectedBills.map((bill) => (
                                <tr key={bill.id}>
                                    <td style={td}>{bill.project_name || '-'}</td>
                                    <td style={td}>{bill.vendor_name || '-'}</td>
                                    <td style={td}>{bill.title || '-'}</td>
                                    <td style={td}>
                                        {formatCurrency(bill.remaining_amount || bill.bill_amount)}
                                    </td>
                                    <td style={td}>
                                        <input
                                            type="number"
                                            value={allocationInputs[bill.id] || ''}
                                            onChange={(e) =>
                                                setAllocationInputs({
                                                    ...allocationInputs,
                                                    [bill.id]: e.target.value,
                                                })
                                            }
                                            style={smallInput}
                                        />
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div
                        style={{
                            marginTop: 14,
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: 10,
                        }}
                    >
                        <button
                            onClick={() => setShowAllocationPopup(false)}
                            style={secondaryBtn}
                        >
                            Cancel
                        </button>

                        <button onClick={handleConfirmAllocation} style={primaryBtn}>
                            Confirm Match
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================
    // 16. MAIN RETURN
    // =========================================================
    return (
        <div style={page}>
            <h2 style={topTitle}>Accounting</h2>

            <div style={topTabs}>
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        style={tabButton(activeTab === tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {activeTab === 'Quick Match Bill/Invoice' && (
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        gap: 30,
                        fontWeight: 900,
                        marginBottom: 8,
                    }}
                >
                    <div>Remaining Credit: {formatCurrency(getRemainingCredit())}</div>
                    <div>Remaining Debit: {formatCurrency(getRemainingDebit())}</div>
                </div>
            )}

            {activeTab === 'Bank Statements' && (
                <div style={shell}>
                    {!selectedBankFile ? (
                        <>
                            <div style={panelHeader}>
                                <span>Bank Statement Files</span>
                                <div style={{ display: 'flex', gap: 8, marginRight: 10 }}>
                                    {['Active', 'Archived'].map((filter) => (
                                        <button
                                            key={filter}
                                            onClick={() => setBankFileFilter(filter)}
                                            style={tabButton(bankFileFilter === filter)}
                                        >
                                            {filter}
                                        </button>
                                    ))}
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <button
                                        onClick={() => setShowStatementMenu(!showStatementMenu)}
                                        style={secondaryBtn}
                                    >
                                        ...
                                    </button>

                                    {showStatementMenu && (
                                        <div
                                            style={{
                                                position: 'absolute',
                                                right: 0,
                                                top: 36,
                                                background: '#ffffff',
                                                border: '1px solid #cbd5e1',
                                                borderRadius: 8,
                                                boxShadow: '0 8px 20px rgba(15,23,42,0.12)',
                                                zIndex: 20,
                                                minWidth: 190,
                                            }}
                                        >
                                            <button
                                                onClick={() => {
                                                    downloadStatementTemplate();
                                                    setShowStatementMenu(false);
                                                }}
                                                style={{
                                                    width: '100%',
                                                    padding: '10px 12px',
                                                    border: 'none',
                                                    background: '#ffffff',
                                                    textAlign: 'left',
                                                    cursor: 'pointer',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                Download Template
                                            </button>
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        accept=".csv"
                                        onChange={handleFileUpload}
                                        style={{ display: 'none' }}
                                    />

                                    <button
                                        onClick={() => fileInputRef.current?.click()}
                                        style={primaryBtn}
                                    >
                                        + Upload Statement
                                    </button>
                                </div>
                            </div>

                            {renderBankFilesList()}
                        </>
                    ) : (
                        <>
                            <div style={panelHeader}>
                                <div>
                                    <button
                                        onClick={goBackToBankFiles}
                                        style={{ ...secondaryBtn, marginRight: 10 }}
                                    >
                                        ← Back
                                    </button>

                                    {selectedBankFile.original_file_name || 'Bank statement'}
                                </div>

                                {renderBankStatementSummary()}
                            </div>

                            {renderBankStatementTransactionTable()}
                        </>
                    )}
                </div>
            )}

            {activeTab === 'Quick Match Bill/Invoice' && (
                <div style={shell}>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1.1fr',
                            gap: 12,
                            alignItems: 'start',
                        }}
                    >
                        <div style={panel}>
                            <div style={panelHeader}>
                                <span>
                                    {selectedBankFile
                                        ? selectedBankFile.original_file_name || 'Bank statement'
                                        : 'Bank Statement Files'}
                                </span>

                                {selectedBankFile && (
                                    <button onClick={goBackToBankFiles} style={secondaryBtn}>
                                        Files
                                    </button>
                                )}
                            </div>

                            {selectedBankFile && (
                                <div style={{ display: 'flex', gap: 8, padding: 10 }}>
                                    {['Debit', 'Credit'].map((tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setBankSideTab(tab)}
                                            style={tabButton(bankSideTab === tab)}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>
                            )}

                            <div style={{ maxHeight: 'calc(100vh - 345px)', overflowY: 'auto' }}>
                                {!selectedBankFile
                                    ? renderBankFilesList({ showActions: false })
                                    : renderQuickMatchBankTable()}
                            </div>
                        </div>

                        <div style={panel}>
                            <div style={panelHeader}>
                                <span>Financial Records</span>

                                <div style={{ display: 'flex', gap: 8 }}>
                                    {['Bills', 'Invoices'].map((tab) => (
                                        <button
                                            key={tab}
                                            onClick={() => setRecordTab(tab)}
                                            style={tabButton(recordTab === tab)}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{ maxHeight: 'calc(100vh - 300px)', overflowY: 'auto' }}>
                                {recordTab === 'Bills'
                                    ? renderBillsTable()
                                    : renderInvoicesTable()}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'Transactions History' && renderTransactionsHistory()}

            {activeTab === 'Audit' && (
                <div style={shell}>
                    <h3>Audit Trail</h3>
                    <div>All match changes, corrections, and user activity will show here.</div>
                </div>
            )}

            {renderAllocationPopup()}

            {showCreateBillPopup && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0,0,0,0.4)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 999
                }}>
                    <div style={{
                        width: 500,
                        background: '#fff',
                        borderRadius: 12,
                        padding: 16
                    }}>
                        <h3>Create Bill</h3>

                        {/* Transaction Info */}
                        <div style={{ marginBottom: 10, fontSize: 13 }}>
                            <b>Txn:</b> {createBillTxn?.description} |
                            {formatCurrency(createBillTxn?.amount)}
                        </div>

                        {/* Expense Type */}
                        <div style={{ marginBottom: 10 }}>
                            <button
                                onClick={() => setExpenseType('Company')}
                                style={expenseType === 'Company' ? primaryBtn : secondaryBtn}
                            >
                                Company Expense
                            </button>

                            <button
                                onClick={() => setExpenseType('Project')}
                                style={expenseType === 'Project' ? primaryBtn : secondaryBtn}
                            >
                                Project Expense
                            </button>
                        </div>

                        {/* COMPANY EXPENSE */}
                        {expenseType === 'Company' && (
                            <div style={{ marginBottom: 10 }}>
                                <label>Expense Type</label>
                                <select
                                    value={companyExpenseType}
                                    onChange={(e) => setCompanyExpenseType(e.target.value)}
                                    style={{ width: '100%', padding: 6 }}
                                >
                                    <option>Material</option>
                                    <option>Equipment</option>
                                    <option>Inventory</option>
                                    <option>General</option>
                                </select>
                            </div>
                        )}

                        {/* PROJECT EXPENSE */}
                        {expenseType === 'Project' && (
                            <>
                                <select
                                    value={selectedProject}
                                    onChange={(e) => setSelectedProject(e.target.value)}
                                    style={{ width: '100%', marginBottom: 8, padding: 6 }}
                                >
                                    <option value="">Select Project</option>
                                    {projects.map((project) => (
                                        <option key={project.id} value={project.id}>
                                            {project.name}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={selectedCategory}
                                    onChange={(e) => {
                                        setSelectedCategory(e.target.value);
                                        setSelectedSubcategory('');
                                    }}
                                    style={{ width: '100%', marginBottom: 8, padding: 6 }}
                                    disabled={!selectedProject}
                                >
                                    <option value="">Select Category</option>
                                    {projectCategories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>
                                            {cat.name}
                                        </option>
                                    ))}
                                </select>

                                <select
                                    value={selectedSubcategory}
                                    onChange={(e) => setSelectedSubcategory(e.target.value)}
                                    style={{ width: '100%', marginBottom: 8, padding: 6 }}
                                    disabled={!selectedCategory}
                                >
                                    <option value="">Select Subcategory</option>
                                    {getSelectedCategorySubcategories().map((sub) => (
                                        <option key={sub.id} value={sub.id}>
                                            {sub.name}
                                        </option>
                                    ))}
                                </select>
                            </>
                        )}

                        {/* COMMON FIELDS */}
                        <input
                            placeholder="Vendor"
                            value={vendorName}
                            onChange={(e) => setVendorName(e.target.value)}
                            style={{ width: '100%', marginBottom: 8 }}
                        />

                        <input
                            placeholder="Amount"
                            value={billAmount}
                            onChange={(e) => setBillAmount(e.target.value)}
                            style={{ width: '100%', marginBottom: 8 }}
                        />

                        <input
                            type="file"
                            onChange={(e) => setAttachment(e.target.files[0])}
                            style={{ marginBottom: 10 }}
                        />

                        {/* ACTIONS */}
                        <div style={{ display: 'flex', gap: 10 }}>
                            <button
                                style={createBillLoading ? disabledBtn : primaryBtn}
                                disabled={createBillLoading}
                                onClick={() => submitCreateBillFromTxn(false)}
                            >
                                Create Bill
                            </button>

                            <button
                                style={createBillLoading ? disabledBtn : secondaryBtn}
                                disabled={createBillLoading}
                                onClick={() => submitCreateBillFromTxn(true)}
                            >
                                Create & Approve
                            </button>

                            <button
                                style={dangerBtn}
                                onClick={() => setShowCreateBillPopup(false)}
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showMatchedBillsPopup && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        zIndex: 9999,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <div
                        style={{
                            width: 700,
                            maxWidth: '95vw',
                            background: '#ffffff',
                            borderRadius: 14,
                            padding: 18,
                            boxShadow: '0 20px 50px rgba(15,23,42,0.25)',
                        }}
                    >
                        <h3 style={{ marginTop: 0 }}>Matched Bills</h3>

                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr>
                                    <th style={th}>Bill #</th>
                                    <th style={th}>Vendor</th>
                                    <th style={th}>Title</th>
                                    <th style={th}>Allocated</th>
                                    <th style={th}>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {selectedAllocations.map((a) => (
                                    <tr key={a.allocation_id}>
                                        <td style={td}>{a.bill_number || '-'}</td>
                                        <td style={td}>{a.bill_vendor_name || '-'}</td>
                                        <td style={td}>{a.bill_title || '-'}</td>
                                        <td style={td}>{formatCurrency(a.allocation_amount || 0)}</td>
                                        <td style={td}>
                                            <button
                                                style={dangerBtn}
                                                onClick={async () => {
                                                    await handleUnmatchAllocation(a.allocation_id);

                                                    // refresh allocations in popup
                                                    const updated = historyTransactions.filter(
                                                        (row) => row.id === a.id && row.allocation_id !== a.allocation_id
                                                    );

                                                    setSelectedAllocations(updated);
                                                }}
                                            >
                                                Unmatch
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        <div style={{ marginTop: 14, textAlign: 'right' }}>
                            <button
                                style={secondaryBtn}
                                onClick={() => setShowMatchedBillsPopup(false)}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}