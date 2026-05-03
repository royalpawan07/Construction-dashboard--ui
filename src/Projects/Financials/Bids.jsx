import { useMemo, useState } from 'react';
export default function Bids(props) {
    const {
        financialTab,
        Panel,
        rows,
        bidRequests,
        vendorResponses,
        requestHeaderCell,
        requestHeaderCenterCell,
        requestCountCell,
        tableCell,
        tableCellRight,
        primarySmallButton,
        secondarySmallButton,
        popupLabel,
        popupInput,
        popupTextarea,
        primaryButton,
        secondaryButton,
        PROJECT_ID,
        PROJECT_NAME,
        loadFinancialData,
    } = props;

    // ===================== LOCAL POPUP STATE =====================
    const [showBidForm, setShowBidForm] = useState(false);
    const [bidFormMode, setBidFormMode] = useState('request');
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [vendors, setVendors] = useState([]);
    const [selectedVendor, setSelectedVendor] = useState('');
    const [requestNotes, setRequestNotes] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [files, setFiles] = useState([]);
    const [addBidAmount, setAddBidAmount] = useState('');
    const [bidsView, setBidsView] = useState('request');
    function resetBidForm() {
        setShowBidForm(false);
        setSelectedCategory(null);
        setVendors([]);
        setSelectedVendor('');
        setRequestNotes('');
        setDueDate('');
        setFiles([]);
        setAddBidAmount('');
    }
    async function submitRequestBid() {
        if (!selectedVendor) {
            alert('Please select a vendor');
            return;
        }

        if (!selectedCategory?.categoryId) {
            alert('Category is required');
            return;
        }

        const formData = new FormData();
        formData.append('project_id', PROJECT_ID);
        formData.append('category_id', selectedCategory.categoryId);
        formData.append('subcategory_id', selectedCategory.subcategoryId || '');
        formData.append(
            'request_type',
            selectedCategory.subcategoryId ? 'subcategory' : 'turnkey'
        );
        formData.append(
            'title',
            selectedCategory?.subcategoryId
                ? `Request for Quote - ${PROJECT_NAME} - ${selectedCategory?.parent} - ${selectedCategory?.sub}`
                : `Request for Quote - ${PROJECT_NAME} - ${selectedCategory?.parent}`
        );
        formData.append('notes', requestNotes);
        formData.append('due_date', dueDate || '');
        formData.append('vendor_id', selectedVendor);

        for (let i = 0; i < files.length; i++) {
            formData.append('files', files[i]);
        }

        const res = await fetch('http://localhost:3000/api/bid-requests', {
            method: 'POST',
            body: formData,
        });

        const text = await res.text();
        alert(text);
        resetBidForm();
        await loadFinancialData();
    }

    async function submitAddBidAndApprove() {
        if (!selectedCategory?.categoryId) {
            alert('Please select a category');
            return;
        }

        if (!selectedVendor) {
            alert('Please select a vendor');
            return;
        }

        if (!addBidAmount) {
            alert('Please enter amount');
            return;
        }

        const formData = new FormData();
        formData.append('bid_request_id', '');
        formData.append('vendor_id', selectedVendor);
        formData.append('amount', addBidAmount);
        formData.append('notes', requestNotes);
        formData.append('status', 'submitted');
        formData.append('project_id', PROJECT_ID);
        formData.append('category_id', selectedCategory.categoryId);

        if (files[0]) {
            formData.append('file', files[0]);
        }

        const createRes = await fetch('http://localhost:3000/api/vendor-bid-responses', {
            method: 'POST',
            body: formData,
        });

        const createdBid = await createRes.json();

        if (!createdBid.id) {
            alert('Error creating bid response');
            return;
        }

        const approveRes = await fetch(
            `http://localhost:3000/api/vendor-bid-responses/${createdBid.id}/approve-create-po`,
            { method: 'POST' }
        );

        const approveData = await approveRes.json();
        alert(approveData.message || 'Approved and PO created');
        resetBidForm();
        await loadFinancialData();
    }
    const requestRows = useMemo(() => {
        const parents = rows.filter((r) => !r.parent_id);
        const ordered = [];

        parents.forEach((parent) => {
            ordered.push(parent);

            const children = rows.filter((c) => c.parent_id === parent.id);
            children.forEach((child) => ordered.push(child));
        });

        return ordered.map((row) => {
            const requestedCount = bidRequests.filter((req) => {
                if (row.parent_id) return req.subcategory === row.name;
                return req.category === row.name && !req.subcategory;
            }).length;

            const receivedCount = vendorResponses.filter((res) =>
                (res.title || '').includes(row.name)
            ).length;

            return {
                id: row.id,
                title: row.name,
                isSubcategory: !!row.parent_id,
                requestedCount,
                receivedCount,
                row,
            };
        });
    }, [rows, bidRequests, vendorResponses]);

    return (
        <>
            {
                financialTab === 'Bids' && (
                    <Panel title="Bids">
                        <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                            <button
                                onClick={() => setBidsView('request')}
                                style={{
                                    padding: '8px 14px',
                                    borderRadius: 10,
                                    border:
                                        bidsView === 'request'
                                            ? '1px solid #2563eb'
                                            : '1px solid #cbd5e1',
                                    background: bidsView === 'request' ? '#dbeafe' : '#ffffff',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                }}
                            >
                                Request Bids
                            </button>

                            <button
                                onClick={() => setBidsView('review')}
                                style={{
                                    padding: '8px 14px',
                                    borderRadius: 10,
                                    border:
                                        bidsView === 'review'
                                            ? '1px solid #2563eb'
                                            : '1px solid #cbd5e1',
                                    background: bidsView === 'review' ? '#dbeafe' : '#ffffff',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                }}
                            >
                                Review Bids
                            </button>
                        </div>

                        {bidsView === 'request' && (
                            <div style={{ width: '100%', overflowX: 'auto' }}>
                                <table style={{ width: '100%', minWidth: 1100, borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9' }}>
                                            <th style={requestHeaderCell}>Title</th>
                                            <th style={requestHeaderCell}>Request Bid</th>
                                            <th style={requestHeaderCenterCell}>No. Bids Requested</th>
                                            <th style={requestHeaderCenterCell}>No. Bids Received</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {requestRows.map((item) => (
                                            <tr
                                                key={item.id}
                                                style={{ background: item.isSubcategory ? '#fafcff' : '#ffffff' }}
                                            >
                                                <td
                                                    style={{
                                                        padding: 14,
                                                        borderBottom: '1px solid #e2e8f0',
                                                        fontWeight: item.isSubcategory ? 500 : 700,
                                                    }}
                                                >
                                                    {item.isSubcategory ? `— ${item.title}` : item.title}
                                                </td>

                                                <td style={{ padding: 14, borderBottom: '1px solid #e2e8f0' }}>
                                                    <button
                                                        onClick={async () => {
                                                            setBidFormMode('request');

                                                            if (item.isSubcategory) {
                                                                const parent = rows.find(
                                                                    (r) => r.id === item.row.parent_id
                                                                );

                                                                setSelectedCategory({
                                                                    parent: parent?.name || '',
                                                                    sub: item.row.name,
                                                                    categoryId: parent?.id || '',
                                                                    subcategoryId: item.row.id,
                                                                });

                                                                const res = await fetch(
                                                                    `http://localhost:3000/api/vendors/${parent?.id}`
                                                                );
                                                                const data = await res.json();
                                                                setVendors(data);
                                                            } else {
                                                                setSelectedCategory({
                                                                    parent: item.row.name,
                                                                    sub: null,
                                                                    categoryId: item.row.id,
                                                                    subcategoryId: null,
                                                                });

                                                                const res = await fetch(
                                                                    `http://localhost:3000/api/vendors/${item.row.id}`
                                                                );
                                                                const data = await res.json();
                                                                setVendors(data);
                                                            }

                                                            setShowBidForm(true);
                                                        }}
                                                        style={primarySmallButton}
                                                    >
                                                        + Request Bid
                                                    </button>
                                                </td>

                                                <td style={requestCountCell}>{item.requestedCount}</td>
                                                <td style={requestCountCell}>{item.receivedCount}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {bidsView === 'review' && (
                            <div style={{ width: '100%', overflowX: 'auto' }}>
                                <div
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'flex-end',
                                        marginBottom: 16,
                                    }}
                                >
                                    <button
                                        onClick={() => {
                                            setBidFormMode('addBid');
                                            setSelectedCategory({
                                                parent: '',
                                                sub: '',
                                                categoryId: '',
                                                subcategoryId: '',
                                            });
                                            setSelectedVendor('');
                                            setVendors([]);
                                            setRequestNotes('');
                                            setDueDate('');
                                            setFiles([]);
                                            setShowBidForm(true);
                                        }}
                                        style={{
                                            padding: '10px 16px',
                                            borderRadius: 10,
                                            border: 'none',
                                            background: '#16a34a',
                                            color: '#ffffff',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        + Add Bid
                                    </button>
                                </div>

                                <table style={{ width: '100%', minWidth: 1100, borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ background: '#f1f5f9' }}>
                                            {[
                                                'Title',
                                                'Vendor',
                                                'Amount',
                                                'Created',
                                                'Approved',
                                                'Status',
                                                'Approved By',
                                                '🗐',
                                                'Notes',
                                                'Actions',
                                            ].map((header) => (
                                                <th
                                                    key={header}
                                                    style={{
                                                        padding: '14px 16px',
                                                        textAlign: 'left',
                                                        borderBottom: '1px solid #cbd5e1',
                                                        fontSize: 14,
                                                    }}
                                                >
                                                    {header}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {vendorResponses.map((res) => (
                                            <tr key={res.id}>
                                                <td style={tableCell}>{res.title || '-'}</td>
                                                <td style={tableCell}>{res.vendor_name || '-'}</td>
                                                <td style={tableCell}>${res.amount || '-'}</td>
                                                <td style={tableCell}>
                                                    {res.created_at
                                                        ? new Date(res.created_at).toLocaleDateString()
                                                        : '-'}
                                                </td>
                                                <td style={tableCell}>
                                                    {res.approved_at
                                                        ? new Date(res.approved_at).toLocaleDateString()
                                                        : '-'}
                                                </td>
                                                <td style={tableCell}>{res.status || '-'}</td>
                                                <td style={tableCell}>{res.approved_by || '-'}</td>
                                                <td style={{ ...tableCell, textAlign: 'center' }}>
                                                    {res.file_path ? '🗐' : '-'}
                                                </td>
                                                <td style={tableCell}>{res.notes || '-'}</td>
                                                <td style={tableCell}>
                                                    {res.status === 'submitted' ? (
                                                        <div style={{ display: 'flex', gap: 8 }}>
                                                            <button
                                                                onClick={async () => {
                                                                    const approveRes = await fetch(
                                                                        `http://localhost:3000/api/vendor-bid-responses/${res.id}/approve-create-po`,
                                                                        { method: 'POST' }
                                                                    );

                                                                    const data = await approveRes.json();
                                                                    alert(data.message || 'Approved and PO created');
                                                                    await loadFinancialData();
                                                                }}
                                                                style={{
                                                                    padding: '6px 10px',
                                                                    borderRadius: 8,
                                                                    border: 'none',
                                                                    background: '#16a34a',
                                                                    color: '#ffffff',
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer',
                                                                }}
                                                            >
                                                                Approve
                                                            </button>

                                                            <button
                                                                onClick={async () => {
                                                                    const rejectRes = await fetch(
                                                                        `http://localhost:3000/api/vendor-bid-responses/${res.id}/reject`,
                                                                        { method: 'POST' }
                                                                    );

                                                                    const data = await rejectRes.json();
                                                                    alert(data.message || 'Rejected');
                                                                    await loadFinancialData();
                                                                }}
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
                                                                Reject
                                                            </button>
                                                        </div>
                                                    ) : res.status === 'approved' ? (
                                                        <span style={{ fontWeight: 600, color: '#16a34a' }}>
                                                            Approved
                                                        </span>
                                                    ) : (
                                                        <span style={{ fontWeight: 600, color: '#dc2626' }}>
                                                            Rejected
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </Panel>
                )
            }
            {
                showBidForm && (
                    <div
                        style={{
                            position: 'fixed',
                            inset: 0,
                            background: 'rgba(15, 23, 42, 0.45)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            zIndex: 1000,
                        }}
                    >
                        <div
                            style={{
                                width: 560,
                                maxWidth: '92%',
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
                                {bidFormMode === 'addBid' ? 'Add Bid' : 'Request for Quote'}
                            </div>

                            <div style={{ padding: 20 }}>
                                {bidFormMode === 'addBid' ? (
                                    <>
                                        <div style={{ marginBottom: 14 }}>
                                            <strong>Project:</strong> {PROJECT_NAME}
                                        </div>

                                        <label style={popupLabel}>Category</label>
                                        <select
                                            value={selectedCategory?.categoryId || ''}
                                            onChange={async (e) => {
                                                const categoryId = e.target.value;
                                                const category = rows.find((r) => r.id === categoryId && !r.parent_id);

                                                setSelectedCategory({
                                                    parent: category?.name || '',
                                                    sub: '',
                                                    categoryId,
                                                    subcategoryId: '',
                                                });

                                                setSelectedVendor('');
                                                setVendors([]);

                                                if (categoryId) {
                                                    const res = await fetch(
                                                        `http://localhost:3000/api/vendors/${categoryId}`
                                                    );
                                                    const data = await res.json();
                                                    setVendors(data);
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

                                        <label style={popupLabel}>Subcategory</label>
                                        <select
                                            value={selectedCategory?.subcategoryId || ''}
                                            onChange={(e) => {
                                                const subId = e.target.value;
                                                const sub = rows.find((r) => r.id === subId);

                                                setSelectedCategory((prev) => ({
                                                    ...prev,
                                                    sub: sub?.name || '',
                                                    subcategoryId: subId,
                                                }));
                                            }}
                                            style={popupInput}
                                        >
                                            <option value="">Select Subcategory</option>
                                            {rows
                                                .filter((r) => r.parent_id === selectedCategory?.categoryId)
                                                .map((sub) => (
                                                    <option key={sub.id} value={sub.id}>
                                                        {sub.name}
                                                    </option>
                                                ))}
                                        </select>

                                        <label style={popupLabel}>Vendor</label>
                                        <select
                                            value={selectedVendor}
                                            onChange={(e) => setSelectedVendor(e.target.value)}
                                            style={popupInput}
                                        >
                                            <option value="">Select Vendor</option>
                                            {vendors.map((vendor) => (
                                                <option key={vendor.id} value={vendor.id}>
                                                    {vendor.name}
                                                </option>
                                            ))}
                                        </select>

                                        <label style={popupLabel}>Amount</label>
                                        <input
                                            type="number"
                                            value={addBidAmount}
                                            onChange={(e) => setAddBidAmount(e.target.value)}
                                            style={popupInput}
                                        />

                                        <label style={popupLabel}>PM Notes</label>
                                        <textarea
                                            value={requestNotes}
                                            onChange={(e) => setRequestNotes(e.target.value)}
                                            rows={4}
                                            style={popupTextarea}
                                        />

                                        <label style={popupLabel}>Quote PDF</label>
                                        <input
                                            type="file"
                                            onChange={(e) => setFiles(e.target.files)}
                                            style={{ width: '100%', marginBottom: 18 }}
                                        />
                                    </>
                                ) : (
                                    <>
                                        <div style={{ marginBottom: 10 }}>
                                            <strong>Category:</strong> {selectedCategory?.parent || '-'}
                                        </div>

                                        <div style={{ marginBottom: 16 }}>
                                            <strong>Subcategory:</strong> {selectedCategory?.sub || '-'}
                                        </div>

                                        <div style={{ marginBottom: 14 }}>
                                            <strong>Title:</strong>{' '}
                                            {selectedCategory?.subcategoryId
                                                ? `Request for Quote - ${PROJECT_NAME} - ${selectedCategory?.parent} - ${selectedCategory?.sub}`
                                                : `Request for Quote - ${PROJECT_NAME} - ${selectedCategory?.parent}`}
                                        </div>

                                        <label style={popupLabel}>Vendor</label>
                                        <select
                                            value={selectedVendor}
                                            onChange={(e) => setSelectedVendor(e.target.value)}
                                            style={popupInput}
                                        >
                                            <option value="">Select Vendor</option>
                                            {vendors.map((vendor) => (
                                                <option key={vendor.id} value={vendor.id}>
                                                    {vendor.name}
                                                </option>
                                            ))}
                                        </select>

                                        <label style={popupLabel}>Notes</label>
                                        <textarea
                                            value={requestNotes}
                                            onChange={(e) => setRequestNotes(e.target.value)}
                                            rows={4}
                                            style={popupTextarea}
                                        />

                                        <label style={popupLabel}>Due Date</label>
                                        <input
                                            type="date"
                                            value={dueDate}
                                            onChange={(e) => setDueDate(e.target.value)}
                                            style={popupInput}
                                        />

                                        <label style={popupLabel}>Attachments</label>
                                        <input
                                            type="file"
                                            multiple
                                            onChange={(e) => setFiles(e.target.files)}
                                            style={{ width: '100%', marginBottom: 18 }}
                                        />
                                    </>
                                )}

                                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                    <button onClick={resetBidForm} style={secondaryButton}>
                                        Close
                                    </button>

                                    <button
                                        onClick={async () => {
                                            if (bidFormMode === 'addBid') {
                                                await submitAddBidAndApprove();
                                            } else {
                                                await submitRequestBid();
                                            }
                                        }}
                                        style={primaryButton}
                                    >
                                        {bidFormMode === 'addBid' ? 'Approve & Create PO' : 'Submit'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )
            }
        </>
    );

}