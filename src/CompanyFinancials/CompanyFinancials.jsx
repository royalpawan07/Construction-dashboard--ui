import { useState } from 'react';
import Accounting from './Accounting/Accounting';

export default function CompanyFinancials() {
    const [selectedSection, setSelectedSection] = useState(null);

    if (selectedSection === 'Accounting') {
        return (
            <div style={{ width: '100%' }}>
                <button
                    onClick={() => setSelectedSection(null)}
                    style={{
                        marginBottom: 16,
                        padding: '8px 14px',
                        borderRadius: 10,
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        cursor: 'pointer',
                        fontWeight: 600,
                    }}
                >
                    ← Back to Company Financials
                </button>

                <Accounting />
            </div>
        );
    }

    const folders = [
        { key: 'Accounting', label: 'Accounting' },
        { key: 'Reports', label: 'Reports' },
        { key: 'Taxes', label: 'Taxes' },
        { key: 'Settings', label: 'Settings' },
        { key: 'Expenses', label: 'Company All Expenses' },
        { key: 'Invoicing', label: 'Invoicing' },
    ];

    return (
        <div style={{ width: '100%' }}>
            <h2 style={{ marginTop: 0 }}>Company Financials</h2>

            <div
                style={{
                    background: '#ffffff',
                    borderRadius: 14,
                    padding: 28,
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
                    minHeight: 'calc(100vh - 160px)',
                }}
            >
                <div
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(4, minmax(180px, 1fr))',
                        gap: 28,
                        alignItems: 'start',
                    }}
                >
                    {folders.map((folder) => (
                        <div
                            key={folder.key}
                            onClick={() => {
                                if (folder.key === 'Accounting') {
                                    setSelectedSection('Accounting');
                                } else {
                                    alert(`${folder.label} coming soon`);
                                }
                            }}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 12,
                                padding: 14,
                                borderRadius: 12,
                                cursor: 'pointer',
                                border: '1px solid transparent',
                            }}
                            onMouseEnter={(e) => {
                                e.currentTarget.style.background = '#f8fafc';
                                e.currentTarget.style.border = '1px solid #cbd5e1';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.background = 'transparent';
                                e.currentTarget.style.border = '1px solid transparent';
                            }}
                        >
                            <div style={{ fontSize: 42 }}><svg xmlns="http://www.w3.org/2000/svg" x="0px" y="0px" width="100" height="100" viewBox="0 0 50 50">
                                <path d="M 5 4 C 3.3550302 4 2 5.3550302 2 7 L 2 16 L 2 18 L 2 43 C 2 44.64497 3.3550302 46 5 46 L 45 46 C 46.64497 46 48 44.64497 48 43 L 48 19 L 48 16 L 48 11 C 48 9.3550302 46.64497 8 45 8 L 18 8 C 18.08657 8 17.96899 8.000364 17.724609 7.71875 C 17.480227 7.437136 17.179419 6.9699412 16.865234 6.46875 C 16.55105 5.9675588 16.221777 5.4327899 15.806641 4.9628906 C 15.391504 4.4929914 14.818754 4 14 4 L 5 4 z M 5 6 L 14 6 C 13.93925 6 14.06114 6.00701 14.308594 6.2871094 C 14.556051 6.5672101 14.857231 7.0324412 15.169922 7.53125 C 15.482613 8.0300588 15.806429 8.562864 16.212891 9.03125 C 16.619352 9.499636 17.178927 10 18 10 L 45 10 C 45.56503 10 46 10.43497 46 11 L 46 13.1875 C 45.685108 13.07394 45.351843 13 45 13 L 5 13 C 4.6481575 13 4.3148915 13.07394 4 13.1875 L 4 7 C 4 6.4349698 4.4349698 6 5 6 z M 5 15 L 45 15 C 45.56503 15 46 15.43497 46 16 L 46 19 L 46 43 C 46 43.56503 45.56503 44 45 44 L 5 44 C 4.4349698 44 4 43.56503 4 43 L 4 18 L 4 16 C 4 15.43497 4.4349698 15 5 15 z"></path>
                            </svg></div>
                            <div style={{ fontWeight: 800 }}>{folder.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}