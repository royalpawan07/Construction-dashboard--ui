import { useEffect, useMemo, useState } from 'react';
export default function POBills(props) {
    const {
        financialTab,
        Panel,
        purchaseOrders,
        bills,
        rows,
        tableCell,
        tableCellRight,
        popupLabel,
        popupInput,
        popupTextarea,
        primaryButton,
        secondaryButton,
        PROJECT_NAME,
        PROJECT_ID,
        loadFinancialData,
    } = props;

    const [poBillsTab, setPoBillsTab] = useState(
        () => localStorage.getItem('poBillsTab') || 'PO'
    );
    const [poSearchText, setPoSearchText] = useState('');
    const [billSearchText, setBillSearchText] = useState('');
    const [poSort, setPoSort] = useState({ key: 'created_at', direction: 'desc' });
    const [billSort, setBillSort] = useState({ key: 'created_at', direction: 'desc' });

    useEffect(() => {
        localStorage.setItem('poBillsTab', poBillsTab);
    }, [poBillsTab]);

    /* ===================== PO DETAILS POPUP STATE ===================== */
    const [showPoDetails, setShowPoDetails] = useState(false);
    const [selectedPo, setSelectedPo] = useState(null);
    const [selectedPoItems, setSelectedPoItems] = useState([]);

    /* ===================== CREATE PO POPUP STATE ===================== */
    const [showPoForm, setShowPoForm] = useState(false);
    const [poFormMode, setPoFormMode] = useState('manual'); // manual | companyList
    const [poCategoryId, setPoCategoryId] = useState('');
    const [poSubcategoryId, setPoSubcategoryId] = useState('');
    const [poVendorName, setPoVendorName] = useState('');
    const [poNotes, setPoNotes] = useState('');
    const [poFile, setPoFile] = useState(null);
    const [poTaxPercent, setPoTaxPercent] = useState('');
    const [poVendorId, setPoVendorId] = useState('');
    const [poVendors, setPoVendors] = useState([]);
    const [poItems, setPoItems] = useState([
        { item_name: '', uom: '', qty: '', unit_price: '', line_total: '' },
    ]);


    /* ===================== CREATE BILL STATE ===================== */
    const [showBillForm, setShowBillForm] = useState(false);
    const [billCategoryId, setBillCategoryId] = useState('');
    const [billSubcategoryId, setBillSubcategoryId] = useState('');
    const [billTitle, setBillTitle] = useState('');
    const [billVendorName, setBillVendorName] = useState('');
    const [billAmount, setBillAmount] = useState('');
    const [billDueDate, setBillDueDate] = useState('');
    const [billNotes, setBillNotes] = useState('');
    const [billFile, setBillFile] = useState(null);
    const [billIsChangeOrder, setBillIsChangeOrder] = useState(false);
    const [billPoId, setBillPoId] = useState('');
    const [showBillDetails, setShowBillDetails] = useState(false);
    const [selectedBill, setSelectedBill] = useState(null);
    const [billVendorId, setBillVendorId] = useState('');
    const [billVendors, setBillVendors] = useState([]);


    /* ===================== archive state ===================== */
    const [showArchives, setShowArchives] = useState(false);
    const [archivedPOs, setArchivedPOs] = useState([]);
    const [archivedBills, setArchivedBills] = useState([]);
    const [archiveTab, setArchiveTab] = useState('PO');


    /* ===================== company materials state ===================== */
    const [companyMaterials, setCompanyMaterials] = useState([]);
    const [selectedMaterialIds, setSelectedMaterialIds] = useState([]);

    useEffect(() => {
        async function loadCompanyMaterials() {
            try {
                const res = await fetch('http://localhost:3000/api/company-materials');
                const data = await res.json();
                setCompanyMaterials(data || []);
            } catch (err) {
                console.error('Error loading company materials:', err);
            }
        }

        loadCompanyMaterials();
    }, []);



    function sortRows(data, sortConfig) {
        const { key, direction } = sortConfig;

        return [...data].sort((a, b) => {
            let aValue = a[key];
            let bValue = b[key];

            if (aValue == null) aValue = '';
            if (bValue == null) bValue = '';

            const isDateField = key.toLowerCase().includes('date') || key.includes('_at');
            const isNumberField =
                key.includes('amount') ||
                key.includes('remaining') ||
                key.includes('paid') ||
                key.includes('total');

            if (isDateField) {
                aValue = new Date(aValue || 0).getTime();
                bValue = new Date(bValue || 0).getTime();
            } else if (isNumberField) {
                aValue = Number(aValue || 0);
                bValue = Number(bValue || 0);
            } else {
                aValue = String(aValue).toLowerCase();
                bValue = String(bValue).toLowerCase();
            }

            if (aValue < bValue) return direction === 'asc' ? -1 : 1;
            if (aValue > bValue) return direction === 'asc' ? 1 : -1;
            return 0;
        });
    }

    function toggleSort(currentSort, setSort, key) {
        if (currentSort.key === key) {
            setSort({
                key,
                direction: currentSort.direction === 'asc' ? 'desc' : 'asc',
            });
        } else {
            setSort({
                key,
                direction: 'asc',
            });
        }
    }

    const filteredAndSortedPOs = useMemo(
        () =>
            sortRows(
                purchaseOrders.filter((po) => {
                    const text = poSearchText.toLowerCase();

                    return (
                        po.vendor_name?.toLowerCase().includes(text) ||
                        po.category_name?.toLowerCase().includes(text) ||
                        po.subcategory_name?.toLowerCase().includes(text) ||
                        String(po.amount || '').includes(text) ||
                        po.po_number?.toLowerCase().includes(text)
                    );
                }),
                poSort
            ),
        [purchaseOrders, poSearchText, poSort]
    );

    const filteredAndSortedBills = useMemo(
        () =>
            sortRows(
                bills.filter((bill) => {
                    const text = billSearchText.toLowerCase();

                    return (
                        bill.vendor_name?.toLowerCase().includes(text) ||
                        bill.category_name?.toLowerCase().includes(text) ||
                        bill.subcategory_name?.toLowerCase().includes(text) ||
                        bill.title?.toLowerCase().includes(text) ||
                        String(bill.bill_amount || '').includes(text) ||
                        bill.bill_number?.toLowerCase().includes(text)
                    );
                }),
                billSort
            ),
        [bills, billSearchText, billSort]
    );


    /* ===================== BILL HELPERS ===================== */
    function resetBillForm() {
        setShowBillForm(false);
        setBillPoId('');
        setBillCategoryId('');
        setBillSubcategoryId('');
        setBillTitle('');
        setBillVendorName('');
        setBillAmount('');
        setBillDueDate('');
        setBillNotes('');
        setBillFile(null);
        setBillIsChangeOrder(false);
        setBillVendorId('');
        setBillVendors([]);
    }


    async function submitBill(status = 'approved') {
        if (!billCategoryId) {
            alert('Please select category');
            return;
        }

        if (!billTitle) {
            alert('Please enter title');
            return;
        }

        if (!billAmount) {
            alert('Please enter bill amount');
            return;
        }

        const finalTitle =
            billIsChangeOrder && !billTitle.startsWith('CO -')
                ? `CO - ${billTitle}`
                : billTitle;

        const formData = new FormData();
        formData.append('project_id', PROJECT_ID);
        formData.append('po_id', billPoId);
        formData.append('category_id', billCategoryId);
        formData.append('subcategory_id', billSubcategoryId);
        formData.append('title', finalTitle);
        formData.append('vendor_name', billVendorName);
        formData.append('bill_amount', billAmount);
        formData.append('due_date', billDueDate);
        formData.append('approved_by', 'PM Team');
        formData.append('notes', billNotes);
        formData.append('is_change_order', billIsChangeOrder);
        formData.append('status', status);

        if (billFile) {
            formData.append('file', billFile);
        }

        const res = await fetch('http://localhost:3000/api/bills', {
            method: 'POST',
            body: formData,
        });

        const data = await res.json();
        alert(data.message || 'Bill saved');

        setPoBillsTab('Bills');
        resetBillForm();

        await loadFinancialData();
    }
    async function approveBill(billId) {
        try {
            const res = await fetch(`http://localhost:3000/api/bills/${billId}/approve`, {
                method: 'PUT',
            });

            const data = await res.json();
            console.log('approveBill RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to approve bill');
                return;
            }

            alert('Bill approved');

            setShowBillDetails(false);
            setSelectedBill(null);

            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert('Error approving bill');
        }
    }
    async function archivePurchaseOrder(poId) {
        try {
            const res = await fetch(`http://localhost:3000/api/purchase-orders/${poId}/archive`, {
                method: 'PUT',
            });

            const data = await res.json();
            console.log('archivePurchaseOrder RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to archive PO');
                return;
            }

            alert(data.message || 'PO archived');

            setShowPoDetails(false);
            setSelectedPo(null);
            setSelectedPoItems([]);

            await loadFinancialData();
            await loadArchives();
        } catch (err) {
            console.error(err);
            alert('Error archiving PO');
        }
    }

    async function unarchivePurchaseOrder(poId) {
        try {
            const res = await fetch(`http://localhost:3000/api/purchase-orders/${poId}/unarchive`, {
                method: 'PUT',
            });

            const data = await res.json();
            console.log('unarchivePurchaseOrder RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to unarchive PO');
                return;
            }

            alert(data.message || 'PO unarchived');

            setShowPoDetails(false);
            setSelectedPo(null);
            setSelectedPoItems([]);

            await loadFinancialData();
            await loadArchives();
        } catch (err) {
            console.error(err);
            alert('Error unarchiving PO');
        }
    }

    async function archiveBill(billId) {
        try {
            const res = await fetch(`http://localhost:3000/api/bills/${billId}/archive`, {
                method: 'PUT',
            });

            const data = await res.json();
            console.log('archiveBill RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to archive bill');
                return;
            }

            alert(data.message || 'Bill archived');

            setShowBillDetails(false);
            setSelectedBill(null);

            await loadFinancialData();
            await loadArchives();
        } catch (err) {
            console.error(err);
            alert('Error archiving bill');
        }
    }

    async function unarchiveBill(billId) {
        try {
            const res = await fetch(`http://localhost:3000/api/bills/${billId}/unarchive`, {
                method: 'PUT',
            });

            const data = await res.json();
            console.log('unarchiveBill RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to unarchive bill');
                return;
            }

            alert(data.message || 'Bill unarchived');

            setShowBillDetails(false);
            setSelectedBill(null);

            await loadFinancialData();
            await loadArchives();
        } catch (err) {
            console.error(err);
            alert('Error unarchiving bill');
        }
    }
    async function loadArchives() {
        try {
            const poRes = await fetch(`http://localhost:3000/api/purchase-orders/${PROJECT_ID}/archived`);
            const poData = await poRes.json();

            const billRes = await fetch(`http://localhost:3000/api/bills/${PROJECT_ID}/archived`);
            const billData = await billRes.json();

            setArchivedPOs(poData || []);
            setArchivedBills(billData || []);
        } catch (err) {
            console.error('Error loading archives:', err);
        }
    }
    /* ===================== PO HELPERS ===================== */
    function resetPoForm() {
        setShowPoForm(false);
        setPoFormMode('manual');
        setPoCategoryId('');
        setPoSubcategoryId('');
        setPoVendorName('');
        setPoNotes('');
        setPoFile(null);
        setPoTaxPercent('');
        setPoVendorId('');
        setPoVendors([]);
        setPoItems([{ item_name: '', uom: '', qty: '', unit_price: '', line_total: '' }]);
        setSelectedMaterialIds([]);
    }

    function updatePoItem(index, field, value) {
        setPoItems((prev) =>
            prev.map((item, i) => {
                if (i !== index) return item;

                const updated = { ...item, [field]: value };
                const qty = Number(updated.qty || 0);
                const unitPrice = Number(updated.unit_price || 0);
                updated.line_total = String(qty * unitPrice);

                return updated;
            })
        );
    }

    function addPoItemRow() {
        setPoItems((prev) => [
            ...prev,
            { item_name: '', uom: '', qty: '', unit_price: '', line_total: '' },
        ]);
    }

    function removePoItemRow(index) {
        setPoItems((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
    }

    function getPoSubtotal() {
        return poItems.reduce((sum, item) => sum + Number(item.line_total || 0), 0);
    }

    function getPoTaxAmount() {
        const subtotal = getPoSubtotal();
        const tax = Number(poTaxPercent || 0);
        return (subtotal * tax) / 100;
    }

    function getPoGrandTotal() {
        return getPoSubtotal() + getPoTaxAmount();
    }
    function loadSelectedMaterialsIntoPoItems() {
        const selectedMaterials = companyMaterials.filter((mat) =>
            selectedMaterialIds.includes(mat.id)
        );

        if (selectedMaterials.length === 0) {
            alert('Please select at least one material');
            return;
        }

        setPoItems(
            selectedMaterials.map((mat) => ({
                item_name: mat.material_name || '',
                uom: mat.uom || '',
                qty: '',
                unit_price: mat.unit_price || '',
                line_total: '',
            }))
        );
    }

    async function submitPurchaseOrder(approveNow = false) {
        if (!poCategoryId) {
            alert('Please select category');
            return;
        }

        if (!poVendorName) {
            alert('Please enter vendor / company');
            return;
        }

        if (poItems.some((item) => !item.item_name || !item.qty || !item.unit_price)) {
            alert('Please complete all PO item rows');
            return;
        }

        const formData = new FormData();
        formData.append('project_id', PROJECT_ID);
        formData.append('category_id', poCategoryId);
        formData.append('subcategory_id', poSubcategoryId);
        formData.append('vendor_name', poVendorName);
        formData.append('amount', String(getPoGrandTotal()));
        formData.append('approved_by', approveNow ? 'PM Team' : '');
        formData.append('approved_now', approveNow ? 'true' : 'false');
        formData.append('status', approveNow ? 'active' : 'draft');
        formData.append('notes', poNotes);
        formData.append('items', JSON.stringify(poItems));

        if (poFile) {
            formData.append('file', poFile);
        }

        const res = await fetch('http://localhost:3000/api/purchase-orders', {
            method: 'POST',
            body: formData,
        });

        const data = await res.json();
        console.log('submitPurchaseOrder RESPONSE:', data);

        if (!res.ok) {
            alert(data.message || data.error || 'Failed to create purchase order');
            return;
        }

        alert(
            data.message ||
            (approveNow ? 'Purchase order approved and created' : 'Purchase order created')
        );

        resetPoForm();

        await loadFinancialData();
    }
    async function approvePurchaseOrder(poId) {
        try {
            const res = await fetch(`http://localhost:3000/api/purchase-orders/${poId}/approve`, {
                method: 'PUT',
            });

            const data = await res.json();
            console.log('approvePurchaseOrder RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to approve PO');
                return;
            }

            alert(data.message || 'PO approved');

            setShowPoDetails(false);
            setSelectedPo(null);
            setSelectedPoItems([]);

            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert('Error approving PO');
        }
    }


    return (
        <>
            {/* ===================== PO & BILLS ===================== */}
            {financialTab === 'PO & Bills' && (
                <Panel title="PO & Bills">
                    <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                        <button
                            onClick={() => setPoBillsTab('PO')}
                            style={{
                                padding: '8px 14px',
                                borderRadius: 10,
                                border: poBillsTab === 'PO' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                                background: poBillsTab === 'PO' ? '#dbeafe' : '#ffffff',
                                cursor: 'pointer',
                                fontWeight: 600,
                            }}
                        >
                            PO
                        </button>

                        <button
                            onClick={() => setPoBillsTab('Bills')}
                            style={{
                                padding: '8px 14px',
                                borderRadius: 10,
                                border:
                                    poBillsTab === 'Bills'
                                        ? '1px solid #2563eb'
                                        : '1px solid #cbd5e1',
                                background: poBillsTab === 'Bills' ? '#dbeafe' : '#ffffff',
                                cursor: 'pointer',
                                fontWeight: 600,
                            }}
                        >
                            Bills
                        </button>
                    </div>

                    {poBillsTab === 'PO' && (
                        <div>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 20,
                                    marginBottom: 12,
                                    width: '100%',
                                }}
                            >
                                {/* LEFT */}
                                <div style={{ minWidth: 220 }}>
                                    <h3 style={{ margin: 0 }}>Purchase Orders</h3>
                                </div>

                                {/* MIDDLE */}
                                <div
                                    style={{
                                        flex: 1,
                                        display: 'flex',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            border: '1px solid #cbd5e1',
                                            borderRadius: 8,
                                            padding: '6px 10px',
                                            width: 320,
                                            background: '#fff',
                                        }}
                                    >
                                        <span style={{ marginRight: 8, color: '#64748b' }}>⌕</span>
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            value={poSearchText}
                                            onChange={(e) => setPoSearchText(e.target.value)}
                                            style={{
                                                border: 'none',
                                                outline: 'none',
                                                width: '100%',
                                                fontSize: 14,
                                                background: 'transparent',
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* RIGHT */}
                                <div
                                    style={{
                                        minWidth: 260,
                                        display: 'flex',
                                        justifyContent: 'flex-end',
                                        gap: 10,
                                    }}
                                >
                                    <button
                                        onClick={() => {
                                            setPoFormMode('manual');
                                            setShowPoForm(true);
                                        }}
                                        style={{
                                            padding: '10px 16px',
                                            borderRadius: 10,
                                            border: 'none',
                                            background: '#2563eb',
                                            color: '#ffffff',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        + Create PO
                                    </button>

                                    <button
                                        onClick={() => {
                                            loadArchives();
                                            setShowArchives(true);
                                        }}
                                        style={{
                                            padding: '10px 16px',
                                            borderRadius: 10,
                                            border: '1px solid #111827',
                                            background: '#111827',
                                            color: '#ffffff',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Archives
                                    </button>
                                </div>
                            </div>

                            <div style={{ width: '100%', overflowX: 'auto' }}>
                                <table style={{ width: '100%', minWidth: 1400, borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9' }}>
                                            {[
                                                { label: 'PO Number', key: 'po_number' },
                                                { label: 'Category', key: 'category_name' },
                                                { label: 'Subcategory', key: 'subcategory_name' },
                                                { label: 'Vendor / Company', key: 'vendor_name' },
                                                { label: 'PO Total', key: 'amount' },
                                                { label: '🗐', key: null },
                                                { label: 'Created Date', key: 'created_at' },
                                                { label: 'Approved By', key: 'approved_by' },
                                                { label: 'Status', key: 'status' },
                                                { label: 'PO Remaining', key: 'po_remaining' },
                                                { label: 'Paid to Date', key: 'paid_to_date' },
                                                { label: 'Notes', key: 'notes' },
                                                { label: 'View', key: null },
                                            ].map((header) => (
                                                <th
                                                    key={header.label}
                                                    onClick={() => {
                                                        if (header.key) toggleSort(poSort, setPoSort, header.key);
                                                    }}
                                                    style={{
                                                        padding: '14px 16px',
                                                        textAlign:
                                                            header.label === 'PO Total' ||
                                                                header.label === 'PO Remaining' ||
                                                                header.label === 'Paid to Date'
                                                                ? 'right'
                                                                : 'left',
                                                        borderBottom: '1px solid #cbd5e1',
                                                        fontSize: 14,
                                                        cursor: header.key ? 'pointer' : 'default',
                                                        userSelect: 'none',
                                                    }}
                                                >
                                                    {header.label}
                                                    {header.key === poSort.key
                                                        ? poSort.direction === 'asc'
                                                            ? ' ↑'
                                                            : ' ↓'
                                                        : ''}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredAndSortedPOs.length === 0 ? (
                                            <tr>
                                                <td style={tableCell} colSpan={13}>
                                                    No purchase orders yet
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredAndSortedPOs.map((po) => (
                                                <tr key={po.id}>
                                                    <td style={{ ...tableCell, fontWeight: 600 }}>
                                                        {po.po_number || '-'}
                                                    </td>

                                                    <td style={tableCell}>{po.category_name || '-'}</td>
                                                    <td style={tableCell}>{po.subcategory_name || '-'}</td>
                                                    <td style={tableCell}>{po.vendor_name || '-'}</td>

                                                    <td style={tableCellRight}>${po.amount || '-'}</td>

                                                    <td style={{ ...tableCell, textAlign: 'center' }}>
                                                        {po.attachment_path ? '🗐' : '-'}
                                                    </td>

                                                    <td style={tableCell}>
                                                        {po.created_at
                                                            ? new Date(po.created_at).toLocaleDateString()
                                                            : '-'}
                                                    </td>

                                                    <td style={tableCell}>{po.approved_by || '-'}</td>
                                                    <td style={tableCell}>{po.status || '-'}</td>
                                                    <td style={tableCellRight}>${po.po_remaining || '-'}</td>
                                                    <td style={tableCellRight}>${po.paid_to_date || '-'}</td>
                                                    <td style={tableCell}>{po.notes || '-'}</td>

                                                    <td style={tableCell}>
                                                        <button
                                                            onClick={async () => {
                                                                const res = await fetch(
                                                                    `http://localhost:3000/api/purchase-orders/${po.id}/items`
                                                                );
                                                                const items = await res.json();

                                                                console.log('PO ID:', po.id);
                                                                setSelectedPo(po);
                                                                setSelectedPoItems(items);
                                                                setShowPoDetails(true);
                                                            }}
                                                            style={{
                                                                padding: '8px 12px',
                                                                borderRadius: 8,
                                                                border: '1px solid #2563eb',
                                                                background: '#ffffff',
                                                                color: '#2563eb',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                            }}
                                                        >
                                                            View
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {poBillsTab === 'Bills' && (
                        <div>
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 20,
                                    marginBottom: 12,
                                    width: '100%',
                                }}
                            >
                                <div style={{ minWidth: 220 }}>
                                    <h3 style={{ margin: 0 }}>Bills</h3>
                                </div>

                                <div
                                    style={{
                                        flex: 1,
                                        display: 'flex',
                                        justifyContent: 'center',
                                    }}
                                >
                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            border: '1px solid #cbd5e1',
                                            borderRadius: 8,
                                            padding: '6px 10px',
                                            width: 320,
                                            background: '#fff',
                                        }}
                                    >
                                        <span style={{ marginRight: 8, color: '#64748b' }}>⌕</span>
                                        <input
                                            type="text"
                                            placeholder="Search..."
                                            value={billSearchText}
                                            onChange={(e) => setBillSearchText(e.target.value)}
                                            style={{
                                                border: 'none',
                                                outline: 'none',
                                                width: '100%',
                                                fontSize: 14,
                                                background: 'transparent',
                                            }}
                                        />
                                    </div>
                                </div>

                                <div
                                    style={{
                                        minWidth: 260,
                                        display: 'flex',
                                        justifyContent: 'flex-end',
                                        gap: 10,
                                    }}
                                >
                                    <button
                                        onClick={() => setShowBillForm(true)}
                                        style={{
                                            padding: '10px 16px',
                                            borderRadius: 10,
                                            border: 'none',
                                            background: '#2563eb',
                                            color: '#ffffff',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        + Create Bill
                                    </button>

                                    <button
                                        onClick={() => {
                                            loadArchives();
                                            setShowArchives(true);
                                        }}
                                        style={{
                                            padding: '10px 16px',
                                            borderRadius: 10,
                                            border: '1px solid #111827',
                                            background: '#111827',
                                            color: '#ffffff',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Archives
                                    </button>
                                </div>
                            </div>

                            <div style={{ width: '100%', overflowX: 'auto' }}>
                                <table style={{ width: '100%', minWidth: 1400, borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9' }}>
                                            {[
                                                { label: 'Bill Number', key: 'bill_number' },
                                                { label: 'CO', key: 'is_change_order' },
                                                { label: 'Title', key: 'title' },
                                                { label: 'Category', key: 'category_name' },
                                                { label: 'Vendor / Company', key: 'vendor_name' },
                                                { label: 'Bill Amount', key: 'bill_amount' },
                                                { label: '🗐', key: null },
                                                { label: 'Created Date', key: 'created_at' },
                                                { label: 'Due Date', key: 'due_date' },
                                                { label: 'Approved By', key: 'approved_by' },
                                                { label: 'Approved Date', key: 'approved_at' },
                                                { label: 'Paid Amount', key: 'paid_amount' },
                                                { label: 'Payment Status', key: 'payment_status' },
                                                { label: 'Notes', key: 'notes' },
                                                { label: 'View', key: null },
                                            ].map((header) => (
                                                <th
                                                    key={header.label}
                                                    onClick={() => {
                                                        if (header.key) toggleSort(billSort, setBillSort, header.key);
                                                    }}
                                                    style={{
                                                        padding: '14px 16px',
                                                        textAlign:
                                                            header.label === 'Bill Amount' || header.label === 'Paid Amount'
                                                                ? 'right'
                                                                : 'left',
                                                        borderBottom: '1px solid #cbd5e1',
                                                        fontSize: 14,
                                                        cursor: header.key ? 'pointer' : 'default',
                                                        userSelect: 'none',
                                                    }}
                                                >
                                                    {header.label}
                                                    {header.key === billSort.key
                                                        ? billSort.direction === 'asc'
                                                            ? ' ↑'
                                                            : ' ↓'
                                                        : ''}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredAndSortedBills.length === 0 ? (
                                            <tr>
                                                <td style={tableCell} colSpan={15}>
                                                    No bills yet
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredAndSortedBills.map((bill) => (
                                                <tr key={bill.id}>
                                                    <td style={{ ...tableCell, fontWeight: 600 }}>
                                                        {bill.bill_number || '-'}
                                                    </td>

                                                    <td style={tableCell}>
                                                        {bill.is_change_order === true ? (
                                                            <span style={{ fontWeight: 700, color: '#dc2626' }}>CO</span>
                                                        ) : (
                                                            '-'
                                                        )}
                                                    </td>

                                                    <td style={tableCell}>
                                                        {bill.is_change_order === true
                                                            ? bill.title?.startsWith('CO -')
                                                                ? bill.title
                                                                : `CO - ${bill.title || ''}`
                                                            : bill.title || '-'}
                                                    </td>

                                                    <td style={tableCell}>
                                                        {bill.subcategory_name
                                                            ? `${bill.category_name || '-'} / ${bill.subcategory_name}`
                                                            : bill.category_name || '-'}
                                                    </td>

                                                    <td style={tableCell}>{bill.vendor_name || '-'}</td>
                                                    <td style={tableCellRight}>${bill.bill_amount || '-'}</td>

                                                    <td style={{ ...tableCell, textAlign: 'center' }}>
                                                        {bill.attachment_path ? '🗐' : '-'}
                                                    </td>

                                                    <td style={tableCell}>
                                                        {bill.created_at
                                                            ? new Date(bill.created_at).toLocaleDateString()
                                                            : '-'}
                                                    </td>

                                                    <td style={tableCell}>
                                                        {bill.due_date ? new Date(bill.due_date).toLocaleDateString() : '-'}
                                                    </td>

                                                    <td style={tableCell}>{bill.approved_by || '-'}</td>

                                                    <td style={tableCell}>
                                                        {bill.approved_at
                                                            ? new Date(bill.approved_at).toLocaleDateString()
                                                            : '-'}
                                                    </td>

                                                    <td style={tableCellRight}>${bill.paid_amount || '0'}</td>
                                                    <td style={tableCell}>{bill.payment_status || '-'}</td>
                                                    <td style={tableCell}>{bill.notes || '-'}</td>

                                                    <td style={tableCell}>
                                                        <button
                                                            onClick={() => {
                                                                setSelectedBill(bill);
                                                                setShowBillDetails(true);
                                                            }}
                                                            style={{
                                                                padding: '8px 12px',
                                                                borderRadius: 8,
                                                                border: '1px solid #2563eb',
                                                                background: '#ffffff',
                                                                color: '#2563eb',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                            }}
                                                        >
                                                            View
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </Panel>
            )}
            {/* =========================================================
           PO DETAILS POPUP
      ========================================================= */}
            {showPoDetails && (

                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1100,
                    }}
                >
                    <div
                        style={{
                            width: 820,
                            maxWidth: '95%',
                            background: '#ffffff',
                            borderRadius: 16,
                            boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                background: '#dbe7f4',
                                padding: '14px 18px',
                                fontWeight: 700,
                                fontSize: 18,
                                textAlign: 'center',
                            }}
                        >
                            Purchase Order Details
                        </div>


                        <div style={{ padding: 20 }}>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Vendor:</strong> {selectedPo?.vendor_name || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Subcategory:</strong> {selectedPo?.subcategory_name || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Amount:</strong> ${selectedPo?.amount || '-'}
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <strong>Status:</strong> {selectedPo?.status || '-'}
                            </div>
                            {(() => {
                                const poBills = bills.filter((b) => b.po_id === selectedPo?.id);

                                const approvedTotal = poBills
                                    .filter((b) => b.status === 'approved')
                                    .reduce((sum, b) => sum + Number(b.bill_amount || 0), 0);

                                const pendingTotal = poBills
                                    .filter((b) => b.status === 'pending')
                                    .reduce((sum, b) => sum + Number(b.bill_amount || 0), 0);

                                const paidTotal = poBills
                                    .filter((b) => b.payment_status === 'paid')
                                    .reduce((sum, b) => sum + Number(b.paid_amount || 0), 0);

                                return (
                                    <>
                                        {/* SUMMARY STRIP */}
                                        <div style={{ display: 'flex', gap: 20, marginBottom: 12 }}>
                                            <div><strong>Approved:</strong> ${approvedTotal}</div>
                                            <div><strong>Pending:</strong> ${pendingTotal}</div>
                                            <div><strong>Paid:</strong> ${paidTotal}</div>
                                        </div>

                                        {/* TABLE */}
                                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                            <thead>
                                                <tr style={{ background: '#f1f5f9' }}>
                                                    <th style={tableCell}>Bill Number</th>
                                                    <th style={tableCell}>Title</th>
                                                    <th style={tableCellRight}>Amount</th>
                                                    <th style={tableCell}>Status</th>
                                                    <th style={tableCell}>Approved Date</th>
                                                    <th style={tableCellRight}>Paid</th>
                                                    <th style={tableCell}>Payment</th>
                                                    <th style={tableCell}>Action</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                                {poBills.length === 0 ? (
                                                    <tr>
                                                        <td style={tableCell} colSpan={7}>
                                                            No bills for this PO
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    poBills.map((bill) => (
                                                        <tr key={bill.id}>
                                                            <td style={tableCell}>{bill.bill_number || '-'}</td>
                                                            <td style={tableCell}>{bill.title || '-'}</td>
                                                            <td style={tableCellRight}>${bill.bill_amount || 0}</td>

                                                            <td
                                                                style={{
                                                                    ...tableCell,
                                                                    color: bill.status === 'approved' ? 'green' : 'orange',
                                                                }}
                                                            >
                                                                {bill.status || '-'}
                                                            </td>

                                                            <td style={tableCell}>
                                                                {bill.approved_at
                                                                    ? new Date(bill.approved_at).toLocaleDateString()
                                                                    : '-'}
                                                            </td>

                                                            <td style={tableCellRight}>${bill.paid_amount || 0}</td>
                                                            <td style={tableCell}>{bill.payment_status || '-'}</td>
                                                            <td style={tableCell}>
                                                                {bill.status === 'pending' && (
                                                                    <button
                                                                        onClick={() => approveBill(bill.id)}
                                                                        style={{
                                                                            padding: '6px 10px',
                                                                            borderRadius: 8,
                                                                            border: 'none',
                                                                            background: '#16a34a',
                                                                            color: '#fff',
                                                                            fontWeight: 600,
                                                                            cursor: 'pointer'
                                                                        }}
                                                                    >
                                                                        Approve
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </>
                                );
                            })()}

                            <div style={{ width: '100%', overflowX: 'auto' }}>
                                <table style={{ width: '100%', minWidth: 700, borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9' }}>
                                            {['Item Name', 'UOM', 'Qty', 'Unit Price', 'Line Total'].map(
                                                (header) => (
                                                    <th
                                                        key={header}
                                                        style={{
                                                            padding: '14px 16px',
                                                            textAlign:
                                                                header === 'Item Name' || header === 'UOM'
                                                                    ? 'left'
                                                                    : 'right',
                                                            borderBottom: '1px solid #cbd5e1',
                                                            fontSize: 14,
                                                        }}
                                                    >
                                                        {header}
                                                    </th>
                                                )
                                            )}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedPoItems.length === 0 ? (
                                            <tr>
                                                <td style={tableCell} colSpan={5}>
                                                    No items found
                                                </td>
                                            </tr>
                                        ) : (
                                            selectedPoItems.map((item) => (
                                                <tr key={item.id}>
                                                    <td style={tableCell}>{item.item_name || '-'}</td>
                                                    <td style={tableCell}>{item.uom || '-'}</td>
                                                    <td style={tableCellRight}>{item.qty || '-'}</td>
                                                    <td style={tableCellRight}>${item.unit_price || '-'}</td>
                                                    <td style={tableCellRight}>${item.line_total || '-'}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'flex-end',
                                    gap: 10,
                                    marginTop: 16,
                                }}
                            >
                                <button onClick={() => window.print()} style={secondaryButton}>
                                    Download PO
                                </button>

                                {selectedPo?.status === 'draft' && (
                                    <button
                                        onClick={() => approvePurchaseOrder(selectedPo.id)}
                                        style={primaryButton}
                                    >
                                        Approve PO
                                    </button>
                                )}

                                {selectedPo?.status !== 'draft' && !selectedPo?.is_archived && (
                                    <button
                                        onClick={() => {
                                            setBillPoId(selectedPo?.id || '');
                                            setBillCategoryId(selectedPo?.category_id || '');
                                            setBillSubcategoryId(selectedPo?.subcategory_id || '');
                                            setBillVendorId('');
                                            setBillVendorName(selectedPo?.vendor_name || '');
                                            setBillTitle('');
                                            setBillAmount('');
                                            setBillDueDate('');
                                            setBillNotes('');
                                            setBillFile(null);
                                            setBillIsChangeOrder(false);
                                            setShowPoDetails(false);
                                            setPoBillsTab('Bills');
                                            setShowBillForm(true);
                                        }}
                                        style={primaryButton}
                                    >
                                        Create Bill from PO
                                    </button>
                                )}

                                {!selectedPo?.is_archived ? (
                                    <button
                                        onClick={() => archivePurchaseOrder(selectedPo.id)}
                                        style={{
                                            padding: '10px 16px',
                                            borderRadius: 10,
                                            border: '1px solid #dc2626',
                                            background: '#ffffff',
                                            color: '#dc2626',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Archive PO
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => unarchivePurchaseOrder(selectedPo.id)}
                                        style={secondaryButton}
                                    >
                                        Unarchive PO
                                    </button>
                                )}

                                <button
                                    onClick={() => {
                                        setShowPoDetails(false);
                                        setSelectedPo(null);
                                        setSelectedPoItems([]);
                                    }}
                                    style={secondaryButton}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {/* =========================================================
           CREATE BILL POPUP
      ========================================================= */}
            {showBillForm && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1300,
                    }}
                >
                    <div
                        style={{
                            width: 720,
                            maxWidth: '95%',
                            background: '#ffffff',
                            borderRadius: 16,
                            boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                background: '#dbe7f4',
                                padding: '14px 18px',
                                fontWeight: 700,
                                fontSize: 18,
                                textAlign: 'center',
                            }}
                        >
                            Create Bill
                        </div>

                        <div style={{ padding: 20 }}>
                            <div style={{ marginBottom: 14 }}>
                                <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600 }}>
                                    <input
                                        type="checkbox"
                                        checked={billIsChangeOrder}
                                        onChange={(e) => setBillIsChangeOrder(e.target.checked)}
                                    />
                                    Change Order
                                </label>
                            </div>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: 14,
                                    marginBottom: 14,
                                }}
                            >
                                <div>
                                    <label style={popupLabel}>Category</label>
                                    <select
                                        value={billCategoryId}
                                        onChange={async (e) => {
                                            const categoryId = e.target.value;
                                            setBillCategoryId(e.target.value);
                                            setBillSubcategoryId('');
                                            setBillVendorId('');
                                            setBillVendorName('');
                                            setBillVendors([]);
                                            if (categoryId) {
                                                const res = await fetch(`http://localhost:3000/api/vendors/${categoryId}`);
                                                const data = await res.json();
                                                setBillVendors(data);
                                            }
                                        }}
                                        style={popupInput}
                                    >
                                        <option value="">Select Category</option>
                                        {rows
                                            .filter((r) => !r.parent_id)
                                            .map((category) => (
                                                <option key={category.id} value={category.id}>
                                                    {category.name}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={popupLabel}>Subcategory</label>
                                    <select
                                        value={billSubcategoryId}
                                        onChange={(e) => setBillSubcategoryId(e.target.value)}
                                        style={popupInput}
                                    >
                                        <option value="">Select Subcategory</option>
                                        {rows
                                            .filter((r) => r.parent_id === billCategoryId)
                                            .map((sub) => (
                                                <option key={sub.id} value={sub.id}>
                                                    {sub.name}
                                                </option>
                                            ))}
                                    </select>
                                </div>
                            </div>

                            <div style={{ marginBottom: 14 }}>
                                <label style={popupLabel}>Title</label>
                                <input
                                    value={billTitle}
                                    onChange={(e) => setBillTitle(e.target.value)}
                                    style={popupInput}
                                    placeholder={billIsChangeOrder ? 'CO - Extra Work' : 'Enter bill title'}
                                />
                            </div>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: 14,
                                    marginBottom: 14,
                                }}
                            >
                                <div>
                                    <label style={popupLabel}>Vendor / Company</label>
                                    <select
                                        value={billVendorName}
                                        onChange={(e) => {
                                            const selectedId = e.target.value;
                                            setBillVendorId(selectedId);
                                            const vendor = billVendors.find((v) => String(v.id) === String(selectedId));
                                            if (vendor) {
                                                setBillVendorName(vendor.name);
                                            } else {
                                                setBillVendorName('');
                                            }
                                        }}
                                        style={{ ...popupInput, marginBottom: 8 }}
                                    >
                                        <option value="">Select Vendor/Company</option>
                                        {billVendors.map((vendor) => (
                                            <option key={vendor.id} value={vendor.id}>
                                                {vendor.name}
                                            </option>
                                        ))}
                                    </select>
                                    <input
                                        value={billVendorName}
                                        onChange={(e) => {
                                            setBillVendorId('');
                                            setBillVendorName(e.target.value);
                                        }}
                                        style={popupInput}
                                        placeholder="Or enter vendor/company manually"
                                    />
                                </div>
                                <div>
                                    <label style={popupLabel}>Bill Amount</label>
                                    <input
                                        type="number"
                                        value={billAmount}
                                        onChange={(e) => setBillAmount(e.target.value)}
                                        style={popupInput}
                                    />
                                </div>
                            </div>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr',
                                    gap: 14,
                                    marginBottom: 14,
                                }}
                            >
                                <div>
                                    <label style={popupLabel}>Due Date</label>
                                    <input
                                        type="date"
                                        value={billDueDate}
                                        onChange={(e) => setBillDueDate(e.target.value)}
                                        style={popupInput}
                                    />
                                </div>

                                <div>
                                    <label style={popupLabel}>Attachment</label>
                                    <input
                                        type="file"
                                        onChange={(e) => setBillFile(e.target.files?.[0] || null)}
                                        style={{ width: '100%' }}
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: 18 }}>
                                <label style={popupLabel}>Notes</label>
                                <textarea
                                    value={billNotes}
                                    onChange={(e) => setBillNotes(e.target.value)}
                                    rows={4}
                                    style={popupTextarea}
                                />
                            </div>

                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={resetBillForm} style={secondaryButton}>
                                    Close
                                </button>



                                <button onClick={() => submitBill('pending')} style={primaryButton}>
                                    Create Bill
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {showBillDetails && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1350,
                    }}
                >
                    <div
                        style={{
                            width: 720,
                            maxWidth: '95%',
                            background: '#ffffff',
                            borderRadius: 16,
                            boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                background: '#dbe7f4',
                                padding: '14px 18px',
                                fontWeight: 700,
                                fontSize: 18,
                                textAlign: 'center',
                            }}
                        >
                            Bill Details
                        </div>

                        <div style={{ padding: 20 }}>
                            <div style={{ marginBottom: 10 }}>
                                <strong>CO:</strong> {selectedBill?.is_change_order ? 'Yes' : 'No'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Title:</strong> {selectedBill?.title || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Category:</strong> {selectedBill?.category_name || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Subcategory:</strong> {selectedBill?.subcategory_name || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Vendor:</strong> {selectedBill?.vendor_name || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Bill Amount:</strong> ${selectedBill?.bill_amount || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Due Date:</strong>{' '}
                                {selectedBill?.due_date ? new Date(selectedBill.due_date).toLocaleDateString() : '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Approved By:</strong> {selectedBill?.approved_by || '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Approved Date:</strong>{' '}
                                {selectedBill?.approved_at ? new Date(selectedBill.approved_at).toLocaleDateString() : '-'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Paid Amount:</strong> ${selectedBill?.paid_amount || '0'}
                            </div>
                            <div style={{ marginBottom: 10 }}>
                                <strong>Payment Status:</strong> {selectedBill?.payment_status || '-'}
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <strong>Notes:</strong> {selectedBill?.notes || '-'}
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                                {selectedBill?.status !== 'approved' && (
                                    <button
                                        onClick={() => approveBill(selectedBill.id)}
                                        style={primaryButton}
                                    >
                                        Approve Bill
                                    </button>
                                )}
                                {!selectedBill?.is_archived ? (
                                    <button
                                        onClick={() => archiveBill(selectedBill.id)}
                                        style={{
                                            padding: '10px 16px',
                                            borderRadius: 10,
                                            border: '1px solid #dc2626',
                                            background: '#ffffff',
                                            color: '#dc2626',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        Archive Bill
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => unarchiveBill(selectedBill.id)}
                                        style={secondaryButton}
                                    >
                                        Unarchive Bill
                                    </button>
                                )}

                                <button
                                    onClick={() => {
                                        setShowBillDetails(false);
                                        setSelectedBill(null);
                                    }}
                                    style={secondaryButton}
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* =========================================================
          8. CREATE PO POPUP
      ========================================================= */}
            {showPoForm && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1200,
                    }}
                >
                    <div
                        style={{
                            width: 980,
                            maxWidth: '96%',
                            maxHeight: '92vh',
                            overflowY: 'auto',
                            background: '#ffffff',
                            borderRadius: 16,
                            boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
                            overflowX: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                background: '#dbe7f4',
                                padding: '14px 18px',
                                fontWeight: 700,
                                fontSize: 18,
                                textAlign: 'center',
                            }}
                        >
                            Create Purchase Order
                        </div>

                        <div style={{ padding: 20 }}>
                            <div style={{ marginBottom: 14 }}>
                                <strong>Project:</strong> {PROJECT_NAME}
                            </div>
                            <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
                                <button
                                    onClick={() => setPoFormMode('manual')}
                                    style={{
                                        padding: '8px 14px',
                                        borderRadius: 10,
                                        border: poFormMode === 'manual' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                                        background: poFormMode === 'manual' ? '#dbeafe' : '#ffffff',
                                        cursor: 'pointer',
                                        fontWeight: 600,
                                    }}
                                >
                                    Manual PO
                                </button>

                                <button
                                    onClick={() => setPoFormMode('companyList')}
                                    style={{
                                        padding: '8px 14px',
                                        borderRadius: 10,
                                        border:
                                            poFormMode === 'companyList' ? '1px solid #2563eb' : '1px solid #cbd5e1',
                                        background: poFormMode === 'companyList' ? '#dbeafe' : '#ffffff',
                                        cursor: 'pointer',
                                        fontWeight: 600,
                                    }}
                                >
                                    Company Material List
                                </button>
                            </div>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 1fr 1fr',
                                    gap: 14,
                                    marginBottom: 18,
                                }}
                            >
                                <div>
                                    <label style={popupLabel}>Category</label>
                                    <select
                                        value={poCategoryId}
                                        onChange={async (e) => {
                                            const categoryId = e.target.value;

                                            setPoCategoryId(categoryId);
                                            setPoSubcategoryId('');
                                            setPoVendorId('');
                                            setPoVendorName('');
                                            setPoVendors([]);

                                            if (categoryId) {
                                                const res = await fetch(`http://localhost:3000/api/vendors/${categoryId}`);
                                                const data = await res.json();
                                                setPoVendors(data);
                                            }
                                        }}
                                        style={popupInput}
                                    >
                                        <option value="">Select Category</option>
                                        {rows
                                            .filter((r) => !r.parent_id)
                                            .map((category) => (
                                                <option key={category.id} value={category.id}>
                                                    {category.name}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={popupLabel}>Subcategory</label>
                                    <select
                                        value={poSubcategoryId}
                                        onChange={(e) => setPoSubcategoryId(e.target.value)}
                                        style={popupInput}
                                    >
                                        <option value="">Select Subcategory</option>
                                        {rows
                                            .filter((r) => r.parent_id === poCategoryId)
                                            .map((sub) => (
                                                <option key={sub.id} value={sub.id}>
                                                    {sub.name}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={popupLabel}>Vendor</label>
                                    <select
                                        value={poVendorId}
                                        onChange={(e) => {
                                            const selectedId = e.target.value;
                                            setPoVendorId(selectedId);

                                            const vendor = poVendors.find((v) => String(v.id) === String(selectedId));
                                            if (vendor) {
                                                setPoVendorName(vendor.name);
                                            } else {
                                                setPoVendorName('');
                                            }
                                        }}
                                        style={{ ...popupInput, marginBottom: 8 }}
                                    >
                                        <option value="">Select Vendor</option>
                                        {poVendors.map((vendor) => (
                                            <option key={vendor.id} value={vendor.id}>
                                                {vendor.name}
                                            </option>
                                        ))}
                                    </select>

                                    <input
                                        value={poVendorName}
                                        onChange={(e) => {
                                            setPoVendorId('');
                                            setPoVendorName(e.target.value);
                                        }}
                                        style={popupInput}
                                        placeholder="Or enter vendor/company manually"
                                    />
                                </div>
                            </div>

                            <div style={{ marginBottom: 18 }}>
                                <label style={popupLabel}>Attachment</label>
                                <input
                                    type="file"
                                    onChange={(e) => setPoFile(e.target.files?.[0] || null)}
                                    style={{ width: '100%' }}
                                />
                            </div>

                            <div style={{ marginBottom: 18 }}>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        marginBottom: 10,
                                    }}
                                >
                                    {poFormMode === 'companyList' && (
                                        <div style={{ marginBottom: 18 }}>
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center',
                                                    marginBottom: 10,
                                                }}
                                            >
                                                <strong>Company Material List</strong>

                                                <button
                                                    onClick={loadSelectedMaterialsIntoPoItems}
                                                    style={{
                                                        padding: '8px 12px',
                                                        borderRadius: 8,
                                                        border: 'none',
                                                        background: '#16a34a',
                                                        color: '#ffffff',
                                                        fontWeight: 600,
                                                        cursor: 'pointer',
                                                    }}
                                                >
                                                    Add Selected Items
                                                </button>
                                            </div>

                                            <div
                                                style={{
                                                    border: '1px solid #e2e8f0',
                                                    borderRadius: 12,
                                                    maxHeight: 220,
                                                    overflowY: 'auto',
                                                    padding: 10,
                                                    background: '#f8fafc',
                                                }}
                                            >
                                                {companyMaterials.length === 0 ? (
                                                    <div style={{ color: '#64748b' }}>No company materials found</div>
                                                ) : (
                                                    companyMaterials.map((mat) => (
                                                        <label
                                                            key={mat.id}
                                                            style={{
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                gap: 10,
                                                                padding: '8px 4px',
                                                                borderBottom: '1px solid #e2e8f0',
                                                            }}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={selectedMaterialIds.includes(mat.id)}
                                                                onChange={(e) => {
                                                                    if (e.target.checked) {
                                                                        setSelectedMaterialIds((prev) => [...prev, mat.id]);
                                                                    } else {
                                                                        setSelectedMaterialIds((prev) =>
                                                                            prev.filter((id) => id !== mat.id)
                                                                        );
                                                                    }
                                                                }}
                                                            />
                                                            <span style={{ flex: 1 }}>{mat.material_name}</span>
                                                            <span style={{ width: 80 }}>{mat.uom || '-'}</span>
                                                            <span style={{ width: 100, textAlign: 'right' }}>
                                                                ${mat.unit_price || 0}
                                                            </span>
                                                        </label>
                                                    ))
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    <strong>PO Items</strong>

                                    <button
                                        onClick={addPoItemRow}
                                        style={{
                                            padding: '8px 12px',
                                            borderRadius: 8,
                                            border: 'none',
                                            background: '#2563eb',
                                            color: '#ffffff',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        + Add Item
                                    </button>
                                </div>

                                <div style={{ width: '100%', overflowX: 'auto' }}>
                                    <table style={{ width: '100%', minWidth: 850, borderCollapse: 'collapse' }}>
                                        <thead>
                                            <tr style={{ background: '#f1f5f9' }}>
                                                {['Item Name', 'UOM', 'Qty', 'Unit Price', 'Line Total', 'Action'].map(
                                                    (header) => (
                                                        <th
                                                            key={header}
                                                            style={{
                                                                padding: '12px 14px',
                                                                textAlign:
                                                                    header === 'Qty' ||
                                                                        header === 'Unit Price' ||
                                                                        header === 'Line Total'
                                                                        ? 'right'
                                                                        : 'left',
                                                                borderBottom: '1px solid #cbd5e1',
                                                                fontSize: 14,
                                                            }}
                                                        >
                                                            {header}
                                                        </th>
                                                    )
                                                )}
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {poItems.map((item, index) => (
                                                <tr key={index}>
                                                    <td style={tableCell}>
                                                        <input
                                                            value={item.item_name}
                                                            onChange={(e) =>
                                                                updatePoItem(index, 'item_name', e.target.value)
                                                            }
                                                            style={{ width: '100%', padding: 8 }}
                                                        />
                                                    </td>

                                                    <td style={tableCell}>
                                                        <input
                                                            value={item.uom}
                                                            onChange={(e) => updatePoItem(index, 'uom', e.target.value)}
                                                            style={{ width: '100%', padding: 8 }}
                                                        />
                                                    </td>

                                                    <td style={tableCellRight}>
                                                        <input
                                                            type="number"
                                                            value={item.qty}
                                                            onChange={(e) => updatePoItem(index, 'qty', e.target.value)}
                                                            style={{ width: 100, padding: 8, textAlign: 'right' }}
                                                        />
                                                    </td>

                                                    <td style={tableCellRight}>
                                                        <input
                                                            type="number"
                                                            value={item.unit_price}
                                                            onChange={(e) =>
                                                                updatePoItem(index, 'unit_price', e.target.value)
                                                            }
                                                            style={{ width: 120, padding: 8, textAlign: 'right' }}
                                                        />
                                                    </td>

                                                    <td style={tableCellRight}>${item.line_total || 0}</td>

                                                    <td style={tableCell}>
                                                        <button
                                                            onClick={() => removePoItemRow(index)}
                                                            style={{
                                                                padding: '6px 10px',
                                                                borderRadius: 8,
                                                                border: '1px solid #dc2626',
                                                                background: '#ffffff',
                                                                color: '#dc2626',
                                                                fontWeight: 600,
                                                                cursor: 'pointer',
                                                            }}
                                                        >
                                                            Remove
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>

                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '1fr 300px',
                                    gap: 18,
                                    alignItems: 'start',
                                    marginBottom: 18,
                                }}
                            >
                                <div>
                                    <label style={popupLabel}>Notes</label>
                                    <textarea
                                        value={poNotes}
                                        onChange={(e) => setPoNotes(e.target.value)}
                                        rows={4}
                                        style={popupTextarea}
                                    />
                                </div>

                                <div
                                    style={{
                                        background: '#f8fafc',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: 12,
                                        padding: 14,
                                    }}
                                >
                                    <label style={popupLabel}>Tax %</label>
                                    <input
                                        type="number"
                                        value={poTaxPercent}
                                        onChange={(e) => setPoTaxPercent(e.target.value)}
                                        style={popupInput}
                                    />

                                    <div style={{ marginBottom: 8 }}>
                                        <strong>Subtotal:</strong> ${getPoSubtotal().toFixed(2)}
                                    </div>
                                    <div style={{ marginBottom: 8 }}>
                                        <strong>Tax:</strong> ${getPoTaxAmount().toFixed(2)}
                                    </div>
                                    <div>
                                        <strong>Total:</strong> ${getPoGrandTotal().toFixed(2)}
                                    </div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={resetPoForm} style={secondaryButton}>
                                    Close
                                </button>

                                <button onClick={() => submitPurchaseOrder(false)} style={secondaryButton}>
                                    Create
                                </button>

                                <button onClick={() => submitPurchaseOrder(true)} style={primaryButton}>
                                    Approve & Create
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            {showArchives && (
                <div
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1400,
                    }}
                >
                    <div
                        style={{
                            width: 900,
                            maxWidth: '95%',
                            background: '#ffffff',
                            borderRadius: 16,
                            boxShadow: '0 20px 40px rgba(0,0,0,0.18)',
                            padding: 20,
                            maxHeight: '85vh',
                            overflowY: 'auto',
                        }}
                    >
                        <h3>Archives</h3>

                        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                            <button
                                onClick={() => setArchiveTab('PO')}
                                style={archiveTab === 'PO' ? primaryButton : secondaryButton}
                            >
                                Archived POs
                            </button>

                            <button
                                onClick={() => setArchiveTab('BILL')}
                                style={archiveTab === 'BILL' ? primaryButton : secondaryButton}
                            >
                                Archived Bills
                            </button>
                        </div>

                        <div style={{ maxHeight: 400, overflowY: 'auto' }}>
                            {archiveTab === 'PO' && (
                                <table style={{ width: '100%' }}>
                                    <thead>
                                        <tr>
                                            <th>PO Number</th>
                                            <th>Vendor</th>
                                            <th>Amount</th>
                                            <th>Archived At</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {archivedPOs.map((po) => (
                                            <tr key={po.id}>
                                                <td>{po.po_number}</td>
                                                <td>{po.vendor_name}</td>
                                                <td>{po.amount}</td>
                                                <td>
                                                    {po.archived_at
                                                        ? new Date(po.archived_at).toLocaleDateString()
                                                        : '-'}
                                                </td>
                                                <td>
                                                    <button onClick={() => unarchivePurchaseOrder(po.id)}>
                                                        Unarchive
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}

                            {archiveTab === 'BILL' && (
                                <table style={{ width: '100%' }}>
                                    <thead>
                                        <tr>
                                            <th>Bill Number</th>
                                            <th>Vendor</th>
                                            <th>Amount</th>
                                            <th>Archived At</th>
                                            <th>Action</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {archivedBills.map((bill) => (
                                            <tr key={bill.id}>
                                                <td>{bill.bill_number}</td>
                                                <td>{bill.vendor_name}</td>
                                                <td>{bill.bill_amount}</td>
                                                <td>
                                                    {bill.archived_at
                                                        ? new Date(bill.archived_at).toLocaleDateString()
                                                        : '-'}
                                                </td>
                                                <td>
                                                    <button onClick={() => unarchiveBill(bill.id)}>
                                                        Unarchive
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>

                        <div style={{ marginTop: 16, textAlign: 'right' }}>
                            <button onClick={() => setShowArchives(false)} style={secondaryButton}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )
            }

        </>

    );
}