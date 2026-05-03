import { useEffect, useMemo, useState } from 'react';

export default function Vendors() {
    const [vendors, setVendors] = useState([]);

    // Main folders inside Vendors
    const [mainSection, setMainSection] = useState(null); // info | w9 | coi

    // Vendors Info tabs
    const [vendorTab, setVendorTab] = useState('material'); // material | trade

    // COI tabs
    const [coiTab, setCoiTab] = useState('current'); // current | expired

    const [search, setSearch] = useState('');
    const [selectedFiles, setSelectedFiles] = useState([]);

    const [showAddVendorPopup, setShowAddVendorPopup] = useState(false);
    const [newVendor, setNewVendor] = useState({
        name: '',
        vendor_group: 'trade',
        specialty_type: '',
        contact_person: '',
        phone: '',
        email: '',
        address: '',
        payment_terms: '',
        default_payment_method: '',
        ach_status: 'not_set',
        eligible_1099: false,
        rating: 0,
        do_not_use: false,
        do_not_use_reason: '',
        status: 'active',
        notes: '',
        coi_start_date: '',
        coi_expiration_date: '',
        send_invite: false,
    });
    const [w9File, setW9File] = useState(null);
    const [coiFile, setCoiFile] = useState(null);

    useEffect(() => {
        loadVendors();
    }, []);

    async function loadVendors() {
        try {
            const res = await fetch('http://localhost:3000/api/vendors-master');
            const data = await res.json();
            setVendors(data || []);
        } catch (err) {
            console.error('Error loading vendors:', err);
        }
    }

    async function submitAddVendor() {
        if (!newVendor.name.trim()) {
            alert('Company name is required');
            return;
        }

        const formData = new FormData();

        Object.entries(newVendor).forEach(([key, value]) => {
            formData.append(key, value);
        });

        if (w9File) formData.append('w9_file', w9File);
        if (coiFile) formData.append('coi_file', coiFile);

        const res = await fetch('http://localhost:3000/api/vendors-master', {
            method: 'POST',
            body: formData,
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Failed to create vendor');
            return;
        }

        if (data.invite_link) {
            alert(`Vendor created. Invite link: ${data.invite_link}`);
        } else {
            alert(data.message || 'Vendor created');
        }

        setShowAddVendorPopup(false);
        setW9File(null);
        setCoiFile(null);

        setNewVendor({
            name: '',
            vendor_group: 'trade',
            specialty_type: '',
            contact_person: '',
            phone: '',
            email: '',
            address: '',
            payment_terms: '',
            default_payment_method: '',
            ach_status: 'not_set',
            eligible_1099: false,
            rating: 0,
            do_not_use: false,
            do_not_use_reason: '',
            status: 'active',
            notes: '',
            coi_start_date: '',
            coi_expiration_date: '',
            send_invite: false,
        });

        await loadVendors();
    }

    const filteredVendors = useMemo(() => {
        return vendors.filter((vendor) => {
            const matchesTab =
                vendorTab === 'material'
                    ? vendor.vendor_group === 'material'
                    : vendor.vendor_group === 'trade';

            const text = search.toLowerCase();

            const matchesSearch =
                !text ||
                (vendor.name || '').toLowerCase().includes(text) ||
                (vendor.contact_person || '').toLowerCase().includes(text) ||
                (vendor.email || '').toLowerCase().includes(text) ||
                (vendor.phone || '').toLowerCase().includes(text) ||
                (vendor.specialty_type || '').toLowerCase().includes(text);

            return matchesTab && matchesSearch;
        });
    }, [vendors, vendorTab, search]);

    function openFile(path) {
        if (!path) {
            alert('No file attached yet');
            return;
        }

        window.open(`http://localhost:3000/${path}`, '_blank');
    }

    function toggleFileSelection(id) {
        setSelectedFiles((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    }
    // =========================================================
    // ADD VENDOR POPUP
    // =========================================================
    function renderAddVendorPopup() {
        if (!showAddVendorPopup) return null;

        return (
            <div style={popupOverlay}>
                <div style={popupBox}>
                    <h2>Add Vendor</h2>

                    <label>Company Name *</label>
                    <input
                        style={popupInput}
                        value={newVendor.name}
                        onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
                    />

                    <label>Vendor Group</label>
                    <select
                        style={popupInput}
                        value={newVendor.vendor_group}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, vendor_group: e.target.value })
                        }
                    >
                        <option value="trade">Subcontractor</option>
                        <option value="material">Material Supplier</option>
                    </select>

                    <label>Category / Trade Specialty</label>
                    <input
                        style={popupInput}
                        value={newVendor.specialty_type}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, specialty_type: e.target.value })
                        }
                    />

                    <label>Primary Contact</label>
                    <input
                        style={popupInput}
                        value={newVendor.contact_person}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, contact_person: e.target.value })
                        }
                    />

                    <label>Phone</label>
                    <input
                        style={popupInput}
                        value={newVendor.phone}
                        onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })}
                    />

                    <label>Email</label>
                    <input
                        style={popupInput}
                        value={newVendor.email}
                        onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })}
                    />

                    <label>Address</label>
                    <input
                        style={popupInput}
                        value={newVendor.address}
                        onChange={(e) => setNewVendor({ ...newVendor, address: e.target.value })}
                    />

                    <label>Payment Terms</label>
                    <input
                        style={popupInput}
                        placeholder="Net 30"
                        value={newVendor.payment_terms}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, payment_terms: e.target.value })
                        }
                    />

                    <label>Default Payment Method</label>
                    <select
                        style={popupInput}
                        value={newVendor.default_payment_method}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, default_payment_method: e.target.value })
                        }
                    >
                        <option value="">Select</option>
                        <option value="ACH">ACH</option>
                        <option value="Check">Check</option>
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                    </select>

                    <label>ACH Status</label>
                    <select
                        style={popupInput}
                        value={newVendor.ach_status}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, ach_status: e.target.value })
                        }
                    >
                        <option value="not_set">Not Set</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                    </select>

                    <label>Upload W-9</label>
                    <input
                        style={popupInput}
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setW9File(e.target.files?.[0] || null)}
                    />

                    <label>Upload COI</label>
                    <input
                        style={popupInput}
                        type="file"
                        accept="application/pdf"
                        onChange={(e) => setCoiFile(e.target.files?.[0] || null)}
                    />

                    <label>COI Start Date</label>
                    <input
                        style={popupInput}
                        type="date"
                        value={newVendor.coi_start_date}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, coi_start_date: e.target.value })
                        }
                    />

                    <label>COI Expiration Date</label>
                    <input
                        style={popupInput}
                        type="date"
                        value={newVendor.coi_expiration_date}
                        onChange={(e) =>
                            setNewVendor({ ...newVendor, coi_expiration_date: e.target.value })
                        }
                    />

                    <label>
                        <input
                            type="checkbox"
                            checked={newVendor.eligible_1099}
                            onChange={(e) =>
                                setNewVendor({ ...newVendor, eligible_1099: e.target.checked })
                            }
                        />
                        {' '}1099 Eligible
                    </label>

                    <br />

                    <label>
                        <input
                            type="checkbox"
                            checked={newVendor.send_invite}
                            onChange={(e) =>
                                setNewVendor({ ...newVendor, send_invite: e.target.checked })
                            }
                        />
                        {' '}Send free account invite
                    </label>

                    <label>Notes</label>
                    <textarea
                        style={popupInput}
                        value={newVendor.notes}
                        onChange={(e) => setNewVendor({ ...newVendor, notes: e.target.value })}
                    />

                    <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                        <button style={secondaryBtn} onClick={() => setShowAddVendorPopup(false)}>
                            Cancel
                        </button>

                        <button style={primaryBtn} onClick={submitAddVendor}>
                            Save Vendor
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // =========================================================
    // VENDORS INFO
    // =========================================================
    if (mainSection === 'info') {
        return (
            <div style={page}>
                <button style={backBtn} onClick={() => setMainSection(null)}>
                    ← Back to Vendors
                </button>

                <h2>Vendors Info</h2>

                <div style={topBar}>
                    <div style={{ display: 'flex', gap: 10 }}>
                        <button
                            style={tabBtn(vendorTab === 'material')}
                            onClick={() => setVendorTab('material')}
                        >
                            Material Suppliers
                        </button>

                        <button
                            style={tabBtn(vendorTab === 'trade')}
                            onClick={() => setVendorTab('trade')}
                        >
                            Subcontractors
                        </button>
                    </div>

                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                        <input
                            placeholder="Search company or contact..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            style={searchInput}
                        />

                        <button style={primaryBtn} onClick={() => setShowAddVendorPopup(true)}>
                            + Add Vendor
                        </button>
                        <button style={secondaryBtn}>Import</button>
                        <button style={secondaryBtn}>Export Excel</button>
                    </div>
                </div>

                <div style={tableWrap}>
                    <table style={table}>
                        <thead>
                            <tr>
                                <th style={th}>Company Name</th>
                                <th style={th}>Vendor Group</th>
                                <th style={th}>Specialty</th>
                                <th style={th}>Primary Contact</th>
                                <th style={th}>Phone</th>
                                <th style={th}>Email</th>
                                <th style={th}>W-9</th>
                                <th style={th}>COI</th>
                                <th style={th}>Payment Terms / ACH</th>
                                <th style={th}>Active Projects</th>
                                <th style={th}>Rating</th>
                                <th style={th}>Do Not Use</th>
                                <th style={th}>Status</th>
                                <th style={th}>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredVendors.length === 0 ? (
                                <tr>
                                    <td style={td} colSpan={14}>
                                        No vendors found
                                    </td>
                                </tr>
                            ) : (
                                filteredVendors.map((vendor) => (
                                    <tr key={vendor.id}>
                                        <td style={td}>{vendor.name}</td>
                                        <td style={td}>{vendor.vendor_group || '-'}</td>
                                        <td style={td}>{vendor.specialty_type || '-'}</td>
                                        <td style={td}>{vendor.contact_person || '-'}</td>
                                        <td style={td}>{vendor.phone || '-'}</td>
                                        <td style={td}>{vendor.email || '-'}</td>

                                        <td style={td}>
                                            <button
                                                style={linkBtn}
                                                onClick={() => openFile(vendor.w9_file_path)}
                                            >
                                                W-9
                                            </button>
                                        </td>

                                        <td style={td}>
                                            <button
                                                style={linkBtn}
                                                onClick={() => openFile(vendor.coi_file_path)}
                                            >
                                                COI
                                            </button>
                                        </td>

                                        <td style={td}>
                                            <button
                                                style={linkBtn}
                                                onClick={() => alert('Payment / ACH details coming next')}
                                            >
                                                Payment / ACH
                                            </button>
                                        </td>

                                        <td style={td}>-</td>
                                        <td style={td}>{vendor.rating || 0}</td>
                                        <td style={td}>{vendor.do_not_use ? 'Yes' : 'No'}</td>
                                        <td style={td}>{vendor.status || 'active'}</td>

                                        <td style={td}>
                                            <button
                                                style={secondaryBtn}
                                                onClick={() =>
                                                    alert('View/Edit popup next: upload W-9, upload COI, contacts, ACH, projects')
                                                }
                                            >
                                                View/Edit
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {renderAddVendorPopup()}
            </div>
        );
    }

    // =========================================================
    // W-9 FILES
    // =========================================================
    if (mainSection === 'w9') {
        return (
            <div style={page}>
                <button style={backBtn} onClick={() => setMainSection(null)}>
                    ← Back to Vendors
                </button>

                <h2>W-9 Files</h2>

                <div style={topBar}>
                    <input placeholder="Search W-9 files..." style={searchInput} />

                    <div style={{ display: 'flex', gap: 10 }}>
                        <button style={secondaryBtn}>Download Selected</button>
                        <button style={secondaryBtn}>Download All</button>
                    </div>
                </div>

                <div style={tableWrap}>
                    <table style={table}>
                        <thead>
                            <tr>
                                <th style={th}>Select</th>
                                <th style={th}>File Name</th>
                                <th style={th}>Vendor Company</th>
                                <th style={th}>Uploaded Date</th>
                                <th style={th}>Uploaded By</th>
                                <th style={th}>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td style={td} colSpan={6}>
                                    No W-9 files uploaded yet
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    // =========================================================
    // COI FILES
    // =========================================================
    if (mainSection === 'coi') {
        return (
            <div style={page}>
                <button style={backBtn} onClick={() => setMainSection(null)}>
                    ← Back to Vendors
                </button>

                <h2>COI Files</h2>

                <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                    <button
                        style={tabBtn(coiTab === 'current')}
                        onClick={() => setCoiTab('current')}
                    >
                        Current
                    </button>

                    <button
                        style={tabBtn(coiTab === 'expired')}
                        onClick={() => setCoiTab('expired')}
                    >
                        Expired
                    </button>
                </div>

                <div style={topBar}>
                    <input
                        placeholder={`Search ${coiTab} COI files...`}
                        style={searchInput}
                    />

                    <div style={{ display: 'flex', gap: 10 }}>
                        <button style={secondaryBtn}>Download Selected</button>
                        <button style={secondaryBtn}>Download All</button>
                    </div>
                </div>

                <div style={tableWrap}>
                    <table style={table}>
                        <thead>
                            <tr>
                                <th style={th}>Select</th>
                                <th style={th}>Vendor Name</th>
                                <th style={th}>COI Start Date</th>
                                <th style={th}>COI End Date</th>
                                <th style={th}>Active Projects</th>
                                <th style={th}>Status</th>
                                <th style={th}>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td style={td} colSpan={7}>
                                    No {coiTab} COI files uploaded yet
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                {coiTab === 'expired' && (
                    <div style={warningBox}>
                        Expired COI reminder: later we will show a popup once per user asking
                        whether the vendor is still working. If yes, request new COI. If no,
                        close/dismiss.
                    </div>
                )}
            </div>
        );
    }

    // =========================================================
    // MAIN VENDOR FOLDER SCREEN
    // =========================================================
    return (
        <div style={page}>
            <h2 style={{ marginTop: 0 }}>Vendors</h2>

            <div style={folderGrid}>
                <div style={folderCard} onClick={() => setMainSection('info')}>
                    <div style={folderIcon}>📁</div>
                    <div style={folderTitle}>Vendors Info</div>
                </div>

                <div style={folderCard} onClick={() => setMainSection('w9')}>
                    <div style={folderIcon}>📁</div>
                    <div style={folderTitle}>W-9 Files</div>
                </div>

                <div style={folderCard} onClick={() => setMainSection('coi')}>
                    <div style={folderIcon}>📁</div>
                    <div style={folderTitle}>COI Files</div>
                </div>
            </div>
        </div>
    );
}

// =========================================================
// STYLES
// =========================================================
const page = {
    width: '100%',
};

const folderGrid = {
    background: '#ffffff',
    borderRadius: 14,
    padding: 28,
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
    minHeight: 'calc(100vh - 170px)',
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(180px, 1fr))',
    gap: 28,
    alignItems: 'start',
};

const folderCard = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    cursor: 'pointer',
    border: '1px solid transparent',
};

const folderIcon = {
    fontSize: 42,
};

const folderTitle = {
    fontWeight: 800,
};

const topBar = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
    flexWrap: 'wrap',
};

const tabBtn = (active) => ({
    padding: '8px 14px',
    borderRadius: 10,
    border: active ? '1px solid #2563eb' : '1px solid #cbd5e1',
    background: active ? '#dbeafe' : '#ffffff',
    fontWeight: 800,
    cursor: 'pointer',
});

const searchInput = {
    padding: 8,
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    width: 260,
};

const tableWrap = {
    background: '#ffffff',
    borderRadius: 14,
    overflowX: 'auto',
    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
};

const table = {
    width: '100%',
    minWidth: 1300,
    borderCollapse: 'collapse',
};

const th = {
    padding: 10,
    background: '#f1f5f9',
    borderBottom: '1px solid #cbd5e1',
    textAlign: 'left',
    fontWeight: 900,
    whiteSpace: 'nowrap',
};

const td = {
    padding: 10,
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
};

const primaryBtn = {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #2563eb',
    background: '#2563eb',
    color: '#ffffff',
    fontWeight: 800,
    cursor: 'pointer',
};

const secondaryBtn = {
    padding: '8px 12px',
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    color: '#0f172a',
    fontWeight: 800,
    cursor: 'pointer',
};

const backBtn = {
    marginBottom: 16,
    padding: '8px 14px',
    borderRadius: 10,
    border: '1px solid #cbd5e1',
    background: '#ffffff',
    cursor: 'pointer',
    fontWeight: 700,
};

const linkBtn = {
    border: 'none',
    background: 'transparent',
    color: '#2563eb',
    fontWeight: 800,
    cursor: 'pointer',
    textDecoration: 'underline',
};

const warningBox = {
    marginTop: 14,
    padding: 12,
    borderRadius: 10,
    background: '#fef2f2',
    color: '#991b1b',
    fontWeight: 700,
};
const popupOverlay = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15,23,42,0.45)',
    zIndex: 9999,
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
};

const popupBox = {
    width: 650,
    maxHeight: '90vh',
    overflowY: 'auto',
    background: '#ffffff',
    borderRadius: 14,
    padding: 20,
    boxShadow: '0 20px 50px rgba(15,23,42,0.25)',
};

const popupInput = {
    width: '100%',
    padding: 8,
    marginBottom: 10,
    borderRadius: 8,
    border: '1px solid #cbd5e1',
    boxSizing: 'border-box',
};