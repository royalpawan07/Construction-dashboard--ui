import { Fragment } from 'react';
export default function Estimates(props) {
    const {
        financialTab,
        summary,
        groupedRows,
        money,

        editingCostCodeId,
        editingCostCodeValue,
        setEditingCostCodeId,
        setEditingCostCodeValue,

        editingCategoryId,
        editingCategoryName,
        setEditingCategoryId,
        setEditingCategoryName,


        editingBudgetId,
        editingBudgetValue,
        setEditingBudgetId,
        setEditingBudgetValue,


        addingSubcategoryFor,
        setAddingSubcategoryFor,
        newSubcategoryName,
        setNewSubcategoryName,


        addingCategory,
        setAddingCategory,
        newCategoryName,
        setNewCategoryName,


        contextMenu,
        setContextMenu,





        tableCell,
        tableCellRight,
        tableCellBold,
        Panel,
        SummaryCard,
        Fragment,
        rows,
        setRows,
        PROJECT_ID,
        loadFinancialData,
    } = props;

    async function saveEditedCategoryName(id) {
        if (!editingCategoryName.trim()) {
            alert('Name cannot be empty');
            return;
        }
        if (editingCategoryId !== id) return;

        try {
            const res = await fetch(`http://localhost:3000/api/categories/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: editingCategoryName.trim(),
                }),
            });

            const data = await res.json();
            console.log('SAVE RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to update');
                return;
            }

            setRows((prev) =>
                prev.map((row) => {
                    if (String(row.id) === String(id)) {
                        return { ...row, name: editingCategoryName.trim() };
                    }
                    return row;
                })
            );

            setEditingCategoryId(null);
            setEditingCategoryName('');
            setContextMenu((prev) => ({ ...prev, visible: false }));
        } catch (err) {
            console.error(err);
            alert('Error updating category');
        }
    }

    async function saveCostCode(id) {
        if (editingCostCodeId !== id) return;

        try {
            const res = await fetch(`http://localhost:3000/api/categories/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    cost_code: editingCostCodeValue.trim(),
                }),
            });

            const data = await res.json();
            console.log('saveCostCode RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to save cost code');
                return;
            }

            setRows((prev) =>
                prev.map((row) =>
                    String(row.id) === String(id)
                        ? { ...row, cost_code: editingCostCodeValue.trim() }
                        : row
                )
            );

            setEditingCostCodeId(null);
            setEditingCostCodeValue('');
        } catch (err) {
            console.error(err);
            alert('Error saving cost code');
        }
    }
    async function saveBudget(categoryId) {
        if (editingBudgetId !== categoryId) return;
        try {
            const res = await fetch(`http://localhost:3000/api/estimates/${categoryId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    project_id: PROJECT_ID,
                    budget: Number(editingBudgetValue || 0),
                }),
            });

            const data = await res.json();
            console.log('saveBudget RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to update budget');
                return;
            }

            setRows((prev) =>
                prev.map((row) =>
                    String(row.id) === String(categoryId)
                        ? { ...row, budget: Number(editingBudgetValue || 0) }
                        : row
                )
            );

            setEditingBudgetId(null);
            setEditingBudgetValue('');

        } catch (err) {
            console.error(err);
            alert('Error updating budget');
        }
    }
    async function saveNewCategory() {
        if (!newCategoryName.trim()) {
            alert('Category name cannot be empty');
            return;
        }

        try {
            const res = await fetch('http://localhost:3000/api/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    project_id: PROJECT_ID,
                    name: newCategoryName.trim(),
                }),
            });

            const data = await res.json();
            console.log('saveNewCategory RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to create category');
                return;
            }

            setAddingCategory(false);
            setNewCategoryName('');

            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert('Error creating category');
        }
    }
    async function saveNewSubcategory(parentId) {
        if (!newSubcategoryName.trim()) {
            alert('Subcategory name cannot be empty');
            return;
        }

        try {
            const siblings = rows.filter(
                (r) => String(r.parent_id) === String(parentId)
            );

            const res = await fetch('http://localhost:3000/api/subcategories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    project_id: PROJECT_ID,
                    parent_id: parentId,
                    name: newSubcategoryName.trim(),
                }),
            });

            const data = await res.json();

            console.log('API RESPONSE:', data);

            if (!res.ok) {
                alert(data.error || 'Something failed');
                return;
            }

            if (siblings.length === 0) {
                await fetch(`http://localhost:3000/api/estimates/${parentId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        project_id: PROJECT_ID,
                        budget: 0,
                    }),
                });
            }

            setAddingSubcategoryFor(null);
            setNewSubcategoryName('');

            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert('Error saving subcategory');
        }
    }
    async function deleteCategory(id) {
        const ok = window.confirm('Are you sure you want to delete this?');
        if (!ok) return;

        try {
            const res = await fetch(`http://localhost:3000/api/categories/${id}`, {
                method: 'DELETE',
            });

            const data = await res.json();
            console.log('deleteCategory RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to delete');
                return;
            }

            alert(data.message || 'Deleted');
            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert('Error deleting category');
        }
    }
    async function copyCategory(rowId, rowName) {
        try {
            const res = await fetch('http://localhost:3000/api/categories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    project_id: PROJECT_ID,
                    name: `${rowName} - Copy`,
                }),
            });

            const data = await res.json();
            console.log('copyCategory RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to copy category');
                return;
            }

            alert(data.message || 'Category copied');
            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert('Error copying category');
        }
    }
    async function copySubcategory(parentId, rowName) {
        try {
            const res = await fetch('http://localhost:3000/api/subcategories', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    project_id: PROJECT_ID,
                    parent_id: parentId,
                    name: `${rowName} - Copy`,
                }),
            });

            const data = await res.json();
            console.log('copySubcategory RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || 'Failed to copy subcategory');
                return;
            }

            alert(data.message || 'Subcategory copied');
            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert('Error copying subcategory');
        }
    }
    async function moveCategory(rowId, direction) {
        try {
            const res = await fetch(`http://localhost:3000/api/categories/${rowId}/move`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ direction }),
            });

            const data = await res.json();
            console.log('moveCategory RESPONSE:', data);

            if (!res.ok) {
                alert(data.message || data.error || `Failed to move ${direction}`);
                return;
            }

            alert(data.message || `Moved ${direction}`);
            await loadFinancialData();
        } catch (err) {
            console.error(err);
            alert(`Error moving ${direction}`);
        }
    }
    return (
        <>
            {/* ===================== ESTIMATES ===================== */}
            {financialTab === 'Estimates' && (
                <>
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(5, minmax(170px, 1fr))',
                            gap: 16,
                            marginBottom: 20,
                        }}
                    >
                        <SummaryCard label="Budget" value={money(summary?.total_budget)} />
                        <SummaryCard label="Committed" value={money(summary?.total_committed_cost)} />
                        <SummaryCard label="Actual" value={money(summary?.total_actual_cost)} />
                        <SummaryCard label="Invoiced" value={money(summary?.total_invoiced)} />
                        <SummaryCard label="Paid" value={money(summary?.total_paid)} />
                    </div>

                    <Panel title="Estimates">
                        <div
                            style={{
                                fontSize: 14,
                                color: '#64748b',
                                marginBottom: 8,
                                textAlign: 'center',
                            }}
                        >
                            Category → Subcategory
                        </div>

                        <div style={{ width: '100%', overflowX: 'auto' }}>
                            <table style={{ width: '100%', minWidth: 1200, borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f1f5f9' }}>
                                        {[
                                            'Cost Code',
                                            'Categories',
                                            'Budget',
                                            'Change Orders',
                                            'Committed',
                                            'Actual',
                                            'Delta',
                                            'Invoiced',
                                            'Paid',
                                        ].map((header) => (
                                            <th
                                                key={header}
                                                style={{
                                                    padding: '14px 16px',
                                                    textAlign:
                                                        header === 'Categories' || header === 'Cost Code'
                                                            ? 'left'
                                                            : 'right',
                                                    borderBottom: '1px solid #cbd5e1',
                                                    fontSize: 14,
                                                    whiteSpace: 'nowrap',
                                                }}
                                            >
                                                {header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {groupedRows.map(({ parent, children }) => {
                                        const hasChildren = children.length > 0;

                                        const parentBudget = hasChildren
                                            ? children.reduce((sum, r) => sum + Number(r.budget || 0), 0)
                                            : Number(parent.budget || 0);

                                        const parentChangeOrders = hasChildren
                                            ? children.reduce((sum, r) => sum + Number(r.change_orders || 0), 0)
                                            : Number(parent.change_orders || 0);

                                        const parentCommitted = hasChildren
                                            ? children.reduce((sum, r) => sum + Number(r.committed_cost || 0), 0)
                                            : Number(parent.committed_cost || 0);

                                        const parentActual = hasChildren
                                            ? children.reduce((sum, r) => sum + Number(r.actual_cost || 0), 0)
                                            : Number(parent.actual_cost || 0);

                                        const parentInvoiced = hasChildren
                                            ? children.reduce((sum, r) => sum + Number(r.invoiced || 0), 0)
                                            : Number(parent.invoiced || 0);

                                        const parentPaid = hasChildren
                                            ? children.reduce((sum, r) => sum + Number(r.paid || 0), 0)
                                            : Number(parent.paid || 0);

                                        const parentDelta = parentBudget - parentActual;

                                        return (
                                            <Fragment key={parent.id}>
                                                {/* PARENT ROW */}
                                                <tr
                                                    style={{ background: hasChildren ? '#f8fafc' : '#ffffff' }}
                                                    onContextMenu={(e) => {
                                                        e.preventDefault();

                                                        setContextMenu({
                                                            visible: true,
                                                            x: e.clientX,
                                                            y: e.clientY,
                                                            rowId: parent.id,
                                                            rowName: parent.name,
                                                            rowType: 'category',
                                                            parentId: null,
                                                        });
                                                    }}
                                                >
                                                    <td
                                                        style={{ ...tableCell, width: 110, cursor: hasChildren ? 'default' : 'pointer' }}
                                                        onClick={() => {
                                                            if (hasChildren) return;
                                                            setEditingCostCodeId(parent.id);
                                                            setEditingCostCodeValue(parent.cost_code || '');
                                                        }}
                                                    >
                                                        {!hasChildren && editingCostCodeId === parent.id ? (
                                                            <input
                                                                autoFocus
                                                                value={editingCostCodeValue}
                                                                onChange={(e) => setEditingCostCodeValue(e.target.value)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveCostCode(parent.id);
                                                                    }
                                                                    if (e.key === 'Escape') {
                                                                        setEditingCostCodeId(null);
                                                                        setEditingCostCodeValue('');
                                                                    }
                                                                }}
                                                                onBlur={() => {
                                                                    if (editingCostCodeId === parent.id) {
                                                                        saveCostCode(parent.id);
                                                                    }
                                                                }}
                                                                style={{
                                                                    width: '100%',
                                                                    padding: '6px 8px',
                                                                }}
                                                            />
                                                        ) : (
                                                            parent.cost_code || '-'
                                                        )}
                                                    </td>

                                                    <td style={{ ...tableCell, fontWeight: 700 }}>
                                                        {!hasChildren && editingCategoryId === parent.id ? (
                                                            <input
                                                                autoFocus
                                                                value={editingCategoryName}
                                                                onChange={(e) => setEditingCategoryName(e.target.value)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveEditedCategoryName(parent.id);
                                                                    }
                                                                    if (e.key === 'Escape') {
                                                                        setEditingCategoryId(null);
                                                                        setEditingCategoryName('');
                                                                    }
                                                                }}
                                                                onBlur={() => {
                                                                    if (editingCategoryId === parent.id) {
                                                                        saveEditedCategoryName(parent.id);
                                                                    }
                                                                }}
                                                                style={{
                                                                    width: '100%',
                                                                    padding: '6px 8px',
                                                                }}
                                                            />
                                                        ) : (
                                                            <div
                                                                onClick={() => {
                                                                    if (hasChildren) return;
                                                                    setEditingCategoryId(parent.id);
                                                                    setEditingCategoryName(parent.name || '');
                                                                }}
                                                                style={{ cursor: hasChildren ? 'default' : 'pointer' }}
                                                            >
                                                                {parent.name}
                                                            </div>
                                                        )}

                                                        <div style={{ marginTop: 6 }}>
                                                            <button
                                                                onClick={() => {
                                                                    setAddingSubcategoryFor(parent.id);
                                                                    setNewSubcategoryName('');
                                                                }}
                                                                style={{
                                                                    padding: '4px 8px',
                                                                    borderRadius: 6,
                                                                    border: '1px solid #2563eb',
                                                                    background: '#ffffff',
                                                                    color: '#2563eb',
                                                                    fontSize: 12,
                                                                    fontWeight: 600,
                                                                    cursor: 'pointer',
                                                                }}
                                                            >
                                                                + Add Subcategory
                                                            </button>
                                                        </div>
                                                    </td>

                                                    <td
                                                        style={tableCellRight}
                                                        onClick={() => {
                                                            if (hasChildren) return;
                                                            setEditingBudgetId(parent.id);
                                                            setEditingBudgetValue(String(parent.budget || ''));
                                                        }}
                                                    >
                                                        {!hasChildren && editingBudgetId === parent.id ? (
                                                            <input
                                                                autoFocus
                                                                type="number"
                                                                value={editingBudgetValue}
                                                                onChange={(e) => setEditingBudgetValue(e.target.value)}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveBudget(parent.id);
                                                                    }
                                                                    if (e.key === 'Escape') {
                                                                        setEditingBudgetId(null);
                                                                        setEditingBudgetValue('');
                                                                    }
                                                                }}
                                                                onBlur={() => {
                                                                    if (editingBudgetId === parent.id) {
                                                                        saveBudget(parent.id);
                                                                    }
                                                                }}
                                                                style={{
                                                                    width: 100,
                                                                    padding: '6px 8px',
                                                                    textAlign: 'right',
                                                                }}
                                                            />
                                                        ) : (
                                                            money(parentBudget)
                                                        )}
                                                    </td>

                                                    <td style={tableCellRight}>{money(parentChangeOrders)}</td>
                                                    <td style={tableCellRight}>{money(parentCommitted)}</td>
                                                    <td style={tableCellRight}>{money(parentActual)}</td>
                                                    <td
                                                        style={{
                                                            ...tableCellRight,
                                                            color: parentDelta < 0 ? '#dc2626' : '#16a34a',
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        {money(parentDelta)}
                                                    </td>
                                                    <td style={tableCellRight}>{money(parentInvoiced)}</td>
                                                    <td style={tableCellRight}>{money(parentPaid)}</td>
                                                </tr>

                                                {/* CHILD ROWS */}
                                                {children.map((c) => (
                                                    <tr
                                                        key={c.id}
                                                        onContextMenu={(e) => {
                                                            e.preventDefault();

                                                            setContextMenu({
                                                                visible: true,
                                                                x: e.clientX,
                                                                y: e.clientY,
                                                                rowId: c.id,
                                                                rowName: c.name,
                                                                rowType: 'subcategory',
                                                                parentId: parent.id,
                                                            });
                                                        }}
                                                    >
                                                        <td
                                                            style={{ ...tableCell, width: 110, cursor: 'pointer' }}
                                                            onClick={() => {
                                                                setEditingCostCodeId(c.id);
                                                                setEditingCostCodeValue(c.cost_code || '');
                                                            }}
                                                        >
                                                            {editingCostCodeId === c.id ? (
                                                                <input
                                                                    autoFocus
                                                                    value={editingCostCodeValue}
                                                                    onChange={(e) => setEditingCostCodeValue(e.target.value)}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter') {
                                                                            saveCostCode(c.id);
                                                                        }
                                                                        if (e.key === 'Escape') {
                                                                            setEditingCostCodeId(null);
                                                                            setEditingCostCodeValue('');
                                                                        }
                                                                    }}
                                                                    onBlur={() => {
                                                                        if (editingCostCodeId === c.id) {
                                                                            saveCostCode(c.id);
                                                                        }
                                                                    }}
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '6px 8px',
                                                                    }}
                                                                />
                                                            ) : (
                                                                c.cost_code || '-'
                                                            )}
                                                        </td>

                                                        <td style={{ ...tableCell, paddingLeft: 28 }}>
                                                            {editingCategoryId === c.id ? (
                                                                <input
                                                                    autoFocus
                                                                    value={editingCategoryName}
                                                                    onChange={(e) => setEditingCategoryName(e.target.value)}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter') {
                                                                            saveEditedCategoryName(c.id);
                                                                        }
                                                                        if (e.key === 'Escape') {
                                                                            setEditingCategoryId(null);
                                                                            setEditingCategoryName('');
                                                                        }
                                                                    }}
                                                                    onBlur={() => {
                                                                        if (editingCategoryId === c.id) {
                                                                            saveEditedCategoryName(c.id);
                                                                        }
                                                                    }}
                                                                    style={{
                                                                        width: '100%',
                                                                        padding: '6px 8px',
                                                                    }}
                                                                />
                                                            ) : (
                                                                <span
                                                                    onClick={() => {
                                                                        setEditingCategoryId(c.id);
                                                                        setEditingCategoryName(c.name || '');
                                                                    }}
                                                                    style={{ cursor: 'pointer' }}
                                                                >
                                                                    {c.name}
                                                                </span>
                                                            )}
                                                        </td>

                                                        <td
                                                            style={tableCellRight}
                                                            onClick={() => {
                                                                setEditingBudgetId(c.id);
                                                                setEditingBudgetValue(String(c.budget || ''));
                                                            }}
                                                        >
                                                            {editingBudgetId === c.id ? (
                                                                <input
                                                                    autoFocus
                                                                    type="number"
                                                                    value={editingBudgetValue}
                                                                    onChange={(e) => setEditingBudgetValue(e.target.value)}
                                                                    onKeyDown={(e) => {
                                                                        if (e.key === 'Enter') {
                                                                            saveBudget(c.id);
                                                                        }
                                                                        if (e.key === 'Escape') {
                                                                            setEditingBudgetId(null);
                                                                            setEditingBudgetValue('');
                                                                        }
                                                                    }}
                                                                    onBlur={() => {
                                                                        if (editingBudgetId === c.id) {
                                                                            saveBudget(c.id);
                                                                        }
                                                                    }}
                                                                    style={{
                                                                        width: 100,
                                                                        padding: '6px 8px',
                                                                        textAlign: 'right',
                                                                    }}
                                                                />
                                                            ) : (
                                                                money(c.budget)
                                                            )}
                                                        </td>

                                                        <td style={tableCellRight}>{money(c.change_orders)}</td>
                                                        <td style={tableCellRight}>{money(c.committed_cost)}</td>
                                                        <td style={tableCellRight}>{money(c.actual_cost)}</td>
                                                        <td
                                                            style={{
                                                                ...tableCellRight,
                                                                color:
                                                                    Number(c.budget || 0) - Number(c.actual_cost || 0) < 0
                                                                        ? '#dc2626'
                                                                        : '#16a34a',
                                                                fontWeight: 600,
                                                            }}
                                                        >
                                                            {money(Number(c.budget || 0) - Number(c.actual_cost || 0))}
                                                        </td>
                                                        <td style={tableCellRight}>{money(c.invoiced)}</td>
                                                        <td style={tableCellRight}>{money(c.paid)}</td>
                                                    </tr>
                                                ))}

                                                {/* ADD SUBCATEGORY ROW */}
                                                {addingSubcategoryFor === parent.id ? (
                                                    <tr style={{ background: '#fafcff' }}>
                                                        <td style={tableCell}>-</td>
                                                        <td style={{ ...tableCell, paddingLeft: 28 }}>
                                                            <input
                                                                autoFocus
                                                                value={newSubcategoryName}
                                                                onChange={(e) => setNewSubcategoryName(e.target.value)}
                                                                onBlur={() => {
                                                                    if (newSubcategoryName.trim()) {
                                                                        saveNewSubcategory(parent.id);
                                                                    } else {
                                                                        setAddingSubcategoryFor(null);
                                                                        setNewSubcategoryName('');
                                                                    }
                                                                }}
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveNewSubcategory(parent.id);
                                                                    }
                                                                    if (e.key === 'Escape') {
                                                                        setAddingSubcategoryFor(null);
                                                                        setNewSubcategoryName('');
                                                                    }
                                                                }}
                                                                placeholder="Enter subcategory name"
                                                                style={{
                                                                    width: '100%',
                                                                    padding: 6,
                                                                    border: '1px solid #cbd5e1',
                                                                    borderRadius: 6,
                                                                }}
                                                            />
                                                        </td>
                                                        <td style={tableCellRight}>-</td>
                                                        <td style={tableCellRight}>-</td>
                                                        <td style={tableCellRight}>-</td>
                                                        <td style={tableCellRight}>-</td>
                                                        <td style={tableCellRight}>-</td>
                                                        <td style={tableCellRight}>-</td>
                                                        <td style={tableCellRight}>-</td>
                                                    </tr>
                                                ) : null}
                                            </Fragment>
                                        );
                                    })}

                                    {/* ADD CATEGORY ROW */}
                                    <tr style={{ background: '#fafcff' }}>
                                        <td style={{ ...tableCell, width: 110 }}>-</td>

                                        <td style={tableCellBold}>
                                            {addingCategory ? (
                                                <input
                                                    autoFocus
                                                    value={newCategoryName}
                                                    onChange={(e) => setNewCategoryName(e.target.value)}
                                                    onBlur={() => {
                                                        if (newCategoryName.trim()) {
                                                            saveNewCategory();
                                                        } else {
                                                            setAddingCategory(false);
                                                            setNewCategoryName('');
                                                        }
                                                    }}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter') {
                                                            saveNewCategory();
                                                        }
                                                        if (e.key === 'Escape') {
                                                            setAddingCategory(false);
                                                            setNewCategoryName('');
                                                        }
                                                    }}
                                                    placeholder="Enter category name"
                                                    style={{
                                                        width: '100%',
                                                        padding: 6,
                                                        border: '1px solid #cbd5e1',
                                                        borderRadius: 6,
                                                    }}
                                                />
                                            ) : (
                                                <span
                                                    onClick={() => {
                                                        setAddingCategory(true);
                                                        setNewCategoryName('');
                                                    }}
                                                    style={{
                                                        color: '#2563eb',
                                                        cursor: 'pointer',
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    + Add Category
                                                </span>
                                            )}
                                        </td>

                                        <td style={tableCellRight}>-</td>
                                        <td style={tableCellRight}>-</td>
                                        <td style={tableCellRight}>-</td>
                                        <td style={tableCellRight}>-</td>
                                        <td style={tableCellRight}>-</td>
                                        <td style={tableCellRight}>-</td>
                                        <td style={tableCellRight}>-</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        {contextMenu.visible && (
                            <div
                                style={{
                                    position: 'fixed',
                                    top: contextMenu.y,
                                    left: contextMenu.x,
                                    width: 210,
                                    background: '#ffffff',
                                    border: '1px solid #cbd5e1',
                                    borderRadius: 12,
                                    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                                    overflow: 'hidden',
                                    zIndex: 2000,
                                }}
                                onClick={(e) => e.stopPropagation()}
                            >
                                <div
                                    style={{
                                        padding: '12px 14px',
                                        cursor: 'pointer',
                                        borderBottom: '1px solid #e2e8f0',
                                    }}
                                    onClick={() => {
                                        setEditingCategoryId(contextMenu.rowId);
                                        setEditingCategoryName(contextMenu.rowName);
                                        setContextMenu((prev) => ({ ...prev, visible: false }));
                                    }}
                                >
                                    Edit
                                </div>

                                {contextMenu.rowType === 'category' && (
                                    <>
                                        <div
                                            style={{
                                                padding: '12px 14px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #e2e8f0',
                                            }}
                                            onClick={() => {
                                                copyCategory(contextMenu.rowId, contextMenu.rowName);
                                                setContextMenu((prev) => ({ ...prev, visible: false }));
                                            }}
                                        >
                                            Copy Category
                                        </div>

                                        <div
                                            style={{
                                                padding: '12px 14px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #e2e8f0',
                                            }}
                                            onClick={() => {
                                                setAddingSubcategoryFor(contextMenu.rowId);
                                                setNewSubcategoryName('');
                                                setContextMenu((prev) => ({ ...prev, visible: false }));
                                            }}
                                        >
                                            Add Subcategory
                                        </div>

                                        <div
                                            style={{
                                                padding: '12px 14px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #e2e8f0',
                                            }}
                                            onClick={() => {
                                                moveCategory(contextMenu.rowId, 'up');
                                                setContextMenu((prev) => ({ ...prev, visible: false }));
                                            }}
                                        >
                                            Move Category Up
                                        </div>

                                        <div
                                            style={{
                                                padding: '12px 14px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #e2e8f0',
                                            }}
                                            onClick={() => {
                                                moveCategory(contextMenu.rowId, 'down');
                                                setContextMenu((prev) => ({ ...prev, visible: false }));
                                            }}
                                        >
                                            Move Category Down
                                        </div>
                                    </>
                                )}

                                {contextMenu.rowType === 'subcategory' && (
                                    <>
                                        <div
                                            style={{
                                                padding: '12px 14px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #e2e8f0',
                                            }}
                                            onClick={() => {
                                                copySubcategory(contextMenu.parentId, contextMenu.rowName);
                                                setContextMenu((prev) => ({ ...prev, visible: false }));
                                            }}
                                        >
                                            Copy Subcategory
                                        </div>

                                        <div
                                            style={{
                                                padding: '12px 14px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #e2e8f0',
                                            }}
                                            onClick={() => {
                                                moveCategory(contextMenu.rowId, 'up');
                                                setContextMenu((prev) => ({ ...prev, visible: false }));
                                            }}
                                        >
                                            Move Subcategory Up
                                        </div>

                                        <div
                                            style={{
                                                padding: '12px 14px',
                                                cursor: 'pointer',
                                                borderBottom: '1px solid #e2e8f0',
                                            }}
                                            onClick={() => {
                                                moveCategory(contextMenu.rowId, 'down');
                                                setContextMenu((prev) => ({ ...prev, visible: false }));
                                            }}
                                        >
                                            Move Subcategory Down
                                        </div>
                                    </>
                                )}

                                <div
                                    style={{
                                        padding: '12px 14px',
                                        cursor: 'pointer',
                                        color: '#dc2626',
                                        fontWeight: 600,
                                    }}
                                    onClick={() => {
                                        deleteCategory(contextMenu.rowId);
                                        setContextMenu((prev) => ({ ...prev, visible: false }));
                                    }}
                                >
                                    Delete
                                </div>
                            </div>
                        )}
                    </Panel>
                </>
            )}
        </>
    );
}

