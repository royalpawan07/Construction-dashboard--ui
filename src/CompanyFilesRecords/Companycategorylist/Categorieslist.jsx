import { Fragment, useEffect, useMemo, useState } from 'react';

export default function Categorieslist() {
    const [lists, setLists] = useState([]);
    const [selectedList, setSelectedList] = useState(null);
    const [rows, setRows] = useState([]);
    const [editingRows, setEditingRows] = useState({});
    const [search, setSearch] = useState('');
    const [newListName, setNewListName] = useState('');

    useEffect(() => {
        loadLists();
    }, []);

    useEffect(() => {
        if (selectedList?.id) {
            loadRows(selectedList.id);
        }
    }, [selectedList]);

    async function loadLists() {
        const res = await fetch('http://localhost:3000/api/company-category-lists');
        const data = await res.json();
        setLists(data || []);
    }

    async function loadRows(listId) {
        const res = await fetch(
            `http://localhost:3000/api/company-category-master?list_id=${listId}`
        );
        const data = await res.json();
        setRows(data || []);
    }

    async function createList() {
        if (!newListName.trim()) {
            alert('Enter list name');
            return;
        }

        const res = await fetch('http://localhost:3000/api/company-category-lists', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ list_name: newListName.trim() }),
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error creating list');
            return;
        }

        setNewListName('');
        await loadLists();
    }

    async function setDefaultList(id) {
        await fetch(`http://localhost:3000/api/company-category-lists/${id}/set-default`, {
            method: 'PUT',
        });

        await loadLists();
    }

    function updateLocalRow(id, field, value) {
        setEditingRows((prev) => ({
            ...prev,
            [id]: {
                ...(prev[id] || rows.find((r) => r.id === id)),
                [field]: value,
            },
        }));
    }

    async function saveRow(id) {
        const originalRow = rows.find((r) => r.id === id);
        const editedRow = editingRows[id];

        if (!originalRow && !editedRow) return;

        const row = {
            ...originalRow,
            ...editedRow,
        };

        try {
            const res = await fetch(`http://localhost:3000/api/company-category-master/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(row),
            });

            const data = await res.json();

            if (!res.ok) {
                console.error('SAVE FAILED:', data);
                alert(data.message || 'Save failed');
                return;
            }

            setRows((prev) => prev.map((r) => (r.id === id ? data.row : r)));

            setEditingRows((prev) => {
                const copy = { ...prev };
                delete copy[id];
                return copy;
            });
        } catch (err) {
            console.error('Save failed:', err);
            alert('Save failed');
        }
    }

    async function handleAddCategory() {
        if (!selectedList?.id) return;

        const res = await fetch('http://localhost:3000/api/company-category-master/category', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                list_id: selectedList.id,
                division: '',
                category_name: 'New Category',
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error adding category');
            return;
        }

        await loadRows(selectedList.id);
    }

    async function handleAddSubcategory(parentId) {
        const res = await fetch('http://localhost:3000/api/company-category-master/subcategory', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                parent_id: parentId,
                subcategory_name: '',
                cost_code: '',
                unit: '',
                notes: '',
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message || 'Error adding subcategory');
            return;
        }

        await loadRows(selectedList.id);
    }

    const filteredRows = useMemo(() => {
        const text = search.toLowerCase();

        return rows.filter((row) => {
            if (!text) return true;

            return (
                (row.division || '').toLowerCase().includes(text) ||
                (row.category_name || '').toLowerCase().includes(text) ||
                (row.subcategory_name || '').toLowerCase().includes(text) ||
                (row.cost_code || '').toLowerCase().includes(text) ||
                (row.unit || '').toLowerCase().includes(text) ||
                (row.notes || '').toLowerCase().includes(text)
            );
        });
    }, [rows, search]);

    function getDisplayRow(row) {
        return editingRows[row.id] || row;
    }

    if (!selectedList) {
        return (
            <div style={page}>
                <h2 style={{ marginTop: 0 }}>Categories List</h2>

                <div style={topBar}>
                    <input
                        style={searchInput}
                        placeholder="New category list name..."
                        value={newListName}
                        onChange={(e) => setNewListName(e.target.value)}
                    />

                    <button style={primaryBtn} onClick={createList}>
                        + Create New List
                    </button>
                </div>

                <div style={fileGrid}>
                    {lists.map((list) => (
                        <div
                            key={list.id}
                            style={fileCard}
                            onClick={() => setSelectedList(list)}
                        >
                            <div style={{ fontSize: 34 }}>📄</div>

                            <div style={{ flex: 1 }}>
                                <div style={{ fontWeight: 900 }}>{list.list_name}</div>
                                <div style={{ fontSize: 12, color: '#64748b' }}>
                                    {list.is_default ? 'Default list' : 'Category list file'}
                                </div>
                            </div>

                            {!list.is_default && (
                                <button
                                    style={secondaryBtn}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        setDefaultList(list.id);
                                    }}
                                >
                                    Make Default
                                </button>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    const categories = filteredRows.filter((row) => !row.parent_id);

    return (
        <div style={page}>
            <button style={secondaryBtn} onClick={() => setSelectedList(null)}>
                ← Back to Category Lists
            </button>

            <h2>{selectedList.list_name}</h2>

            <div style={topBar}>
                <input
                    style={searchInput}
                    placeholder="Search division, category, subcategory, cost code..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div style={{ display: 'flex', gap: 10 }}>
                    <button style={primaryBtn} onClick={handleAddCategory}>
                        + Add Category
                    </button>
                    <button style={secondaryBtn}>Import</button>
                    <button style={secondaryBtn}>Export Excel</button>
                </div>
            </div>

            <div style={tableWrap}>
                <table style={table}>
                    <thead>
                        <tr>
                            <th style={{ ...th, width: 90 }}>Division</th>
                            <th style={{ ...th, width: 420 }}>Categories</th>
                            <th style={{ ...th, width: 420 }}>Sub Categories</th>
                            <th style={{ ...th, width: 120 }}>Cost Code</th>
                            <th style={{ ...th, width: 80 }}>Unit</th>
                            <th style={th}>Notes</th>
                        </tr>
                    </thead>

                    <tbody>
                        {categories.map((category) => {
                            const cat = getDisplayRow(category);
                            const subcategories = filteredRows.filter(
                                (row) => row.parent_id === category.id
                            );

                            const rowSpan = Math.max(subcategories.length + 1, 1);

                            return (
                                <Fragment key={category.id}>
                                    {subcategories.length > 0 ? (
                                        <>
                                            {subcategories.map((sub, index) => {
                                                const currentSub = getDisplayRow(sub);

                                                return (
                                                    <tr key={sub.id}>
                                                        {index === 0 && (
                                                            <>
                                                                <td style={td} rowSpan={rowSpan}>
                                                                    <input
                                                                        style={{ ...cellInput, textAlign: 'right' }}
                                                                        value={cat.division || ''}
                                                                        onChange={(e) =>
                                                                            updateLocalRow(category.id, 'division', e.target.value)
                                                                        }
                                                                        onBlur={() => saveRow(category.id)}
                                                                    />
                                                                </td>

                                                                <td style={categoryCell} rowSpan={rowSpan}>
                                                                    <input
                                                                        style={categoryInput}
                                                                        value={cat.category_name || ''}
                                                                        onChange={(e) =>
                                                                            updateLocalRow(category.id, 'category_name', e.target.value)
                                                                        }
                                                                        onBlur={() => saveRow(category.id)}
                                                                    />
                                                                </td>
                                                            </>
                                                        )}

                                                        <td style={td}>
                                                            <input
                                                                style={cellInput}
                                                                value={currentSub.subcategory_name || ''}
                                                                onChange={(e) =>
                                                                    updateLocalRow(sub.id, 'subcategory_name', e.target.value)
                                                                }
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveRow(sub.id);
                                                                    }
                                                                }}
                                                                onBlur={() => saveRow(sub.id)}
                                                            />
                                                        </td>

                                                        <td style={td}>
                                                            <input
                                                                style={cellInput}
                                                                value={currentSub.cost_code || ''}
                                                                onChange={(e) =>
                                                                    updateLocalRow(sub.id, 'cost_code', e.target.value)
                                                                }
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveRow(sub.id);
                                                                    }
                                                                }}
                                                                onBlur={() => saveRow(sub.id)}
                                                            />
                                                        </td>

                                                        <td style={td}>
                                                            <input
                                                                style={cellInput}
                                                                value={currentSub.unit || ''}
                                                                onChange={(e) =>
                                                                    updateLocalRow(sub.id, 'unit', e.target.value)
                                                                }
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveRow(sub.id);
                                                                    }
                                                                }}
                                                                onBlur={() => saveRow(sub.id)}
                                                            />
                                                        </td>

                                                        <td style={td}>
                                                            <input
                                                                style={cellInput}
                                                                value={currentSub.notes || ''}
                                                                onChange={(e) =>
                                                                    updateLocalRow(sub.id, 'notes', e.target.value)
                                                                }
                                                                onKeyDown={(e) => {
                                                                    if (e.key === 'Enter') {
                                                                        saveRow(sub.id);
                                                                    }
                                                                }}
                                                                onBlur={() => saveRow(sub.id)}
                                                            />
                                                        </td>
                                                    </tr>
                                                );
                                            })}

                                            <tr>
                                                <td
                                                    style={addCell}
                                                    onClick={() => handleAddSubcategory(category.id)}
                                                >
                                                    (add sub cat)
                                                </td>
                                                <td style={td}></td>
                                                <td style={td}></td>
                                                <td style={td}></td>
                                                <td style={td}></td>
                                            </tr>
                                        </>
                                    ) : (
                                        <tr>
                                            <td style={td}>
                                                <input
                                                    style={{ ...cellInput, textAlign: 'right' }}
                                                    value={cat.division || ''}
                                                    onChange={(e) =>
                                                        updateLocalRow(category.id, 'division', e.target.value)
                                                    }
                                                    onBlur={() => saveRow(category.id)}
                                                />
                                            </td>

                                            <td style={categoryCell}>
                                                <input
                                                    style={categoryInput}
                                                    value={cat.category_name || ''}
                                                    onChange={(e) =>
                                                        updateLocalRow(category.id, 'category_name', e.target.value)
                                                    }
                                                    onBlur={() => saveRow(category.id)}
                                                />
                                            </td>

                                            <td
                                                style={addCell}
                                                onClick={() => handleAddSubcategory(category.id)}
                                            >
                                                (add sub cat)
                                            </td>

                                            <td style={td}></td>
                                            <td style={td}></td>
                                            <td style={td}></td>
                                        </tr>
                                    )}
                                </Fragment>
                            );
                        })}

                        <tr>
                            <td style={td}></td>
                            <td style={addCategoryCell} onClick={handleAddCategory}>
                                (add category)
                            </td>
                            <td style={td}></td>
                            <td style={td}></td>
                            <td style={td}></td>
                            <td style={td}></td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    );
}

const page = { width: '100%' };

const topBar = {
    display: 'flex',
    justifyContent: 'space-between',
    gap: 12,
    alignItems: 'center',
    marginBottom: 14,
    flexWrap: 'wrap',
};

const searchInput = {
    width: 360,
    padding: 8,
    borderRadius: 8,
    border: '1px solid #cbd5e1',
};

const fileGrid = {
    background: '#ffffff',
    borderRadius: 14,
    padding: 20,
    display: 'grid',
    gap: 12,
    boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
};

const fileCard = {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: 12,
    border: '1px solid #cbd5e1',
    cursor: 'pointer',
    background: '#ffffff',
};

const tableWrap = {
    background: '#ffffff',
    borderRadius: 12,
    overflowX: 'auto',
    boxShadow: '0 4px 12px rgba(15,23,42,0.06)',
};

const table = {
    width: '100%',
    minWidth: 1200,
    borderCollapse: 'collapse',
};

const th = {
    padding: 8,
    border: '1px solid #222',
    background: '#f8fafc',
    textAlign: 'left',
    fontWeight: 900,
    fontSize: 15,
};

const td = {
    padding: 0,
    border: '1px solid #222',
    verticalAlign: 'top',
};

const categoryCell = {
    ...td,
    verticalAlign: 'middle',
    textAlign: 'center',
};

const cellInput = {
    width: '100%',
    height: 30,
    border: 'none',
    padding: '4px 8px',
    fontSize: 14,
    boxSizing: 'border-box',
    background: 'transparent',
    outline: 'none',
};

const categoryInput = {
    ...cellInput,
    textAlign: 'center',
    fontWeight: 800,
    fontSize: 16,
};

const addCell = {
    ...td,
    padding: '6px 10px',
    cursor: 'pointer',
    fontStyle: 'italic',
};

const addCategoryCell = {
    ...td,
    padding: '6px 22px',
    cursor: 'pointer',
    fontStyle: 'italic',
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