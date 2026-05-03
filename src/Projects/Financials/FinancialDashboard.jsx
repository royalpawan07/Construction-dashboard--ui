import { Fragment, useEffect, useMemo, useState } from 'react';
import Estimates from './Estimates';
import Bids from './Bids';
import POBills from './POBills';

/* =========================================================
  FINANCIAL PAGE
========================================================== */
export default function FinancialDashboard({
    summary,
    rows,
    setRows,
    bidRequests,
    vendorResponses,
    purchaseOrders,
    bills,
    financialTab,
    setFinancialTab,
    loading,
    editingCategoryId,
    setEditingCategoryId,
    editingCategoryName,
    setEditingCategoryName,
    addingSubcategoryFor,
    setAddingSubcategoryFor,
    newSubcategoryName,
    setNewSubcategoryName,
    addingCategory,
    setAddingCategory,
    newCategoryName,
    setNewCategoryName,
    deleteCategory,
    contextMenu,
    setContextMenu,
    editingCostCodeId,
    setEditingCostCodeId,
    editingCostCodeValue,
    setEditingCostCodeValue,
    editingBudgetId,
    setEditingBudgetId,
    editingBudgetValue,
    setEditingBudgetValue,
    saveCostCode,
    saveBudget,
    saveEditedCategoryName,
    saveNewSubcategory,
    saveNewCategory,
    copyCategory,
    copySubcategory,
    moveCategory,
    loadFinancialData,
    Panel,
    SummaryCard,
    Fragment,
    tableCell,
    tableCellRight,
    tableCellBold,
    requestHeaderCell,
    requestHeaderCenterCell,
    requestCountCell,
    primarySmallButton,
    secondarySmallButton,
    popupLabel,
    popupInput,
    popupTextarea,
    primaryButton,
    secondaryButton,
    PROJECT_ID,
    PROJECT_NAME,
}) {
    const [bidsView, setBidsView] = useState('request');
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

    const groupedRows = useMemo(() => {
        return rows
            .filter((r) => !r.parent_id)
            .map((parent) => ({
                parent,
                children: rows.filter((c) => c.parent_id === parent.id),
            }));
    }, [rows]);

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

    const money = (v) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            maximumFractionDigits: 0,
        }).format(Number(v || 0));

    const filteredAndSortedPOs = sortRows(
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
    );
    const filteredAndSortedBills = sortRows(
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
    );

    return (
        <div>
            {/* ===================== FINANCIAL SUB TABS ===================== */}
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 10,
                    marginBottom: 16,
                }}
            >
                {['Estimates', 'Bids', 'PO & Bills', 'Invoicing'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setFinancialTab(tab)}
                        style={{
                            padding: '8px 14px',
                            borderRadius: 10,
                            border: financialTab === tab ? '1px solid #2563eb' : '1px solid #cbd5e1',
                            background: financialTab === tab ? '#dbeafe' : '#ffffff',
                            fontWeight: 600,
                            cursor: 'pointer',
                        }}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {loading ? (
                <Panel title="Financial">
                    <div style={{ padding: 30 }}>Loading...</div>
                </Panel>
            ) : (
                <>
                    <Estimates
                        financialTab={financialTab}
                        summary={summary}
                        groupedRows={groupedRows}
                        money={money}

                        editingCostCodeId={editingCostCodeId}
                        editingCostCodeValue={editingCostCodeValue}
                        setEditingCostCodeId={setEditingCostCodeId}
                        setEditingCostCodeValue={setEditingCostCodeValue}

                        editingCategoryId={editingCategoryId}
                        editingCategoryName={editingCategoryName}
                        setEditingCategoryId={setEditingCategoryId}
                        setEditingCategoryName={setEditingCategoryName}
                        saveEditedCategoryName={saveEditedCategoryName}

                        editingBudgetId={editingBudgetId}
                        editingBudgetValue={editingBudgetValue}
                        setEditingBudgetId={setEditingBudgetId}
                        setEditingBudgetValue={setEditingBudgetValue}


                        addingSubcategoryFor={addingSubcategoryFor}
                        setAddingSubcategoryFor={setAddingSubcategoryFor}
                        newSubcategoryName={newSubcategoryName}
                        setNewSubcategoryName={setNewSubcategoryName}

                        addingCategory={addingCategory}
                        setAddingCategory={setAddingCategory}
                        newCategoryName={newCategoryName}
                        setNewCategoryName={setNewCategoryName}


                        contextMenu={contextMenu}
                        setContextMenu={setContextMenu}



                        tableCell={tableCell}
                        tableCellRight={tableCellRight}
                        tableCellBold={tableCellBold}
                        Panel={Panel}
                        SummaryCard={SummaryCard}
                        Fragment={Fragment}
                        rows={rows}
                        setRows={setRows}
                        PROJECT_ID={PROJECT_ID}
                        loadFinancialData={loadFinancialData}
                    />

                    {/* ===================== BIDS ===================== */}
                    <Bids
                        financialTab={financialTab}
                        Panel={Panel}
                        rows={rows}
                        bidRequests={bidRequests}
                        vendorResponses={vendorResponses}
                        requestHeaderCell={requestHeaderCell}
                        requestHeaderCenterCell={requestHeaderCenterCell}
                        requestCountCell={requestCountCell}
                        tableCell={tableCell}
                        tableCellRight={tableCellRight}
                        primarySmallButton={primarySmallButton}
                        secondarySmallButton={secondarySmallButton}
                        PROJECT_ID={PROJECT_ID}
                        popupLabel={popupLabel}
                        popupInput={popupInput}
                        popupTextarea={popupTextarea}
                        primaryButton={primaryButton}
                        secondaryButton={secondaryButton}
                        PROJECT_NAME={PROJECT_NAME}
                        loadFinancialData={loadFinancialData}

                    />


                    <POBills
                        financialTab={financialTab}
                        Panel={Panel}
                        purchaseOrders={purchaseOrders}
                        bills={bills}
                        rows={rows}
                        tableCell={tableCell}
                        tableCellRight={tableCellRight}
                        popupLabel={popupLabel}
                        popupInput={popupInput}
                        popupTextarea={popupTextarea}
                        primaryButton={primaryButton}
                        secondaryButton={secondaryButton}
                        PROJECT_NAME={PROJECT_NAME}
                        PROJECT_ID={PROJECT_ID}
                        loadFinancialData={loadFinancialData}
                    />
                </>
            )}
        </div>
    );
}
