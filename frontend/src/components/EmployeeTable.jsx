import { useState, useMemo } from 'react'

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'age', label: 'Age' },
  { key: 'position', label: 'Position' },
]

const EMPTY_NEW_ROW = { name: '', age: '', position: '' }

function SortIcon({ direction }) {
  if (!direction) return <span style={styles.sortIcon}>⇅</span>
  return <span style={styles.sortIcon}>{direction === 'asc' ? '↑' : '↓'}</span>
}

export default function EmployeeTable({ employees, onAdd, onUpdate, onDelete }) {
  const [sort, setSort] = useState({ key: null, direction: null })
  const [filters, setFilters] = useState({ name: '', age: '', position: '' })
  const [editingId, setEditingId] = useState(null)
  const [editDraft, setEditDraft] = useState({})
  const [newRow, setNewRow] = useState(EMPTY_NEW_ROW)

  function handleSortClick(key) {
    setSort(prev => {
      if (prev.key !== key) return { key, direction: 'asc' }
      if (prev.direction === 'asc') return { key, direction: 'desc' }
      return { key: null, direction: null }
    })
  }

  function handleFilterChange(key, value) {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const displayed = useMemo(() => {
    let rows = [...employees]

    for (const { key } of COLUMNS) {
      const f = filters[key].trim().toLowerCase()
      if (f) {
        rows = rows.filter(r => String(r[key]).toLowerCase().includes(f))
      }
    }

    if (sort.key) {
      rows.sort((a, b) => {
        const av = sort.key === 'age' ? Number(a[sort.key]) : String(a[sort.key]).toLowerCase()
        const bv = sort.key === 'age' ? Number(b[sort.key]) : String(b[sort.key]).toLowerCase()
        if (av < bv) return sort.direction === 'asc' ? -1 : 1
        if (av > bv) return sort.direction === 'asc' ? 1 : -1
        return 0
      })
    }

    return rows
  }, [employees, filters, sort])

  function startEdit(employee) {
    setEditingId(employee.id)
    setEditDraft({ name: employee.name, age: employee.age, position: employee.position })
  }

  function cancelEdit() {
    setEditingId(null)
    setEditDraft({})
  }

  function commitEdit(id) {
    if (!editDraft.name.trim() || !editDraft.position.trim() || editDraft.age === '') return
    onUpdate(id, { name: editDraft.name.trim(), age: Number(editDraft.age), position: editDraft.position.trim() })
    setEditingId(null)
    setEditDraft({})
  }

  function commitAdd() {
    if (!newRow.name.trim() || !newRow.position.trim() || newRow.age === '') return
    onAdd({ name: newRow.name.trim(), age: Number(newRow.age), position: newRow.position.trim() })
    setNewRow(EMPTY_NEW_ROW)
  }

  function handleNewRowKeyDown(e) {
    if (e.key === 'Enter') commitAdd()
  }

  function handleEditKeyDown(e, id) {
    if (e.key === 'Enter') commitEdit(id)
    if (e.key === 'Escape') cancelEdit()
  }

  return (
    <div style={styles.wrapper}>
      <table style={styles.table}>
        <thead>
          <tr>
            {COLUMNS.map(col => (
              <th key={col.key} style={styles.th}>
                <div style={styles.thContent} onClick={() => handleSortClick(col.key)}>
                  <span>{col.label}</span>
                  <SortIcon direction={sort.key === col.key ? sort.direction : null} />
                </div>
                <input
                  style={styles.filterInput}
                  placeholder="Filter…"
                  value={filters[col.key]}
                  onChange={e => handleFilterChange(col.key, e.target.value)}
                  onClick={e => e.stopPropagation()}
                />
              </th>
            ))}
            <th style={{ ...styles.th, width: 90, minWidth: 'unset' }} />
          </tr>
        </thead>
        <tbody>
          {displayed.map((emp, i) => (
            <tr
              key={emp.id}
              style={{ ...styles.tr, background: i % 2 === 0 ? '#ffffff' : '#f4f4f4' }}
            >
              {editingId === emp.id ? (
                <>
                  <td style={styles.td}>
                    <input
                      style={styles.cellInput}
                      value={editDraft.name}
                      onChange={e => setEditDraft(d => ({ ...d, name: e.target.value }))}
                      onKeyDown={e => handleEditKeyDown(e, emp.id)}
                      autoFocus
                    />
                  </td>
                  <td style={styles.td}>
                    <input
                      style={styles.cellInput}
                      type="number"
                      value={editDraft.age}
                      onChange={e => setEditDraft(d => ({ ...d, age: e.target.value }))}
                      onKeyDown={e => handleEditKeyDown(e, emp.id)}
                    />
                  </td>
                  <td style={styles.td}>
                    <input
                      style={styles.cellInput}
                      value={editDraft.position}
                      onChange={e => setEditDraft(d => ({ ...d, position: e.target.value }))}
                      onKeyDown={e => handleEditKeyDown(e, emp.id)}
                    />
                  </td>
                  <td style={styles.td}>
                    <button style={styles.saveBtn} title="Save" onClick={() => commitEdit(emp.id)}>✓</button>
                    <button style={styles.cancelBtn} title="Cancel" onClick={cancelEdit}>✕</button>
                  </td>
                </>
              ) : (
                <>
                  <td style={styles.td}>{emp.name}</td>
                  <td style={styles.td}>{emp.age}</td>
                  <td style={styles.td}>{emp.position}</td>
                  <td style={styles.td}>
                    <button style={styles.iconBtn} title="Edit" onClick={() => startEdit(emp)}>✎</button>
                    <button style={styles.iconBtn} title="Delete" onClick={() => onDelete(emp.id)}>🗑</button>
                  </td>
                </>
              )}
            </tr>
          ))}
          <tr style={{ ...styles.tr, background: '#ffffff', borderTop: '2px solid #e5e7eb' }}>
            <td style={styles.td}>
              <input
                style={styles.cellInput}
                placeholder="Name"
                value={newRow.name}
                onChange={e => setNewRow(r => ({ ...r, name: e.target.value }))}
                onKeyDown={handleNewRowKeyDown}
              />
            </td>
            <td style={styles.td}>
              <input
                style={styles.cellInput}
                type="number"
                placeholder="Age"
                value={newRow.age}
                onChange={e => setNewRow(r => ({ ...r, age: e.target.value }))}
                onKeyDown={handleNewRowKeyDown}
              />
            </td>
            <td style={styles.td}>
              <input
                style={styles.cellInput}
                placeholder="Position"
                value={newRow.position}
                onChange={e => setNewRow(r => ({ ...r, position: e.target.value }))}
                onKeyDown={handleNewRowKeyDown}
              />
            </td>
            <td style={styles.td}>
              <button style={styles.addBtn} title="Add" onClick={commitAdd}>+ ADD</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

const styles = {
  wrapper: {
    background: '#ffffff',
    borderRadius: '6px',
    boxShadow: '0 1px 6px rgba(18,29,66,0.10)',
    overflow: 'hidden',
    display: 'inline-block',
    minWidth: '600px',
    maxWidth: '100%',
  },
  table: {
    borderCollapse: 'collapse',
    width: '100%',
  },
  th: {
    textAlign: 'left',
    padding: '10px 12px 8px',
    borderBottom: '3px solid #FF8038',
    background: '#ffffff',
    userSelect: 'none',
    minWidth: '160px',
  },
  thContent: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: '12px',
    letterSpacing: '1px',
    textTransform: 'uppercase',
    color: '#121d42',
    marginBottom: '6px',
  },
  sortIcon: {
    color: '#FF8038',
    fontSize: '13px',
  },
  filterInput: {
    width: '100%',
    padding: '4px 8px',
    border: '1px solid #e0e0e0',
    borderRadius: '3px',
    fontSize: '12px',
    background: '#f4f4f4',
    color: '#313131',
    outline: 'none',
  },
  tr: {
    borderBottom: '1px solid #e5e7eb',
  },
  td: {
    padding: '9px 12px',
    verticalAlign: 'middle',
    color: '#313131',
    fontSize: '14px',
  },
  cellInput: {
    width: '100%',
    padding: '5px 8px',
    border: '1px solid #d1d5db',
    borderRadius: '3px',
    fontSize: '14px',
    outline: 'none',
    color: '#313131',
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '3px 6px',
    fontSize: '15px',
    color: '#6b7280',
    borderRadius: '3px',
  },
  saveBtn: {
    background: '#111d41',
    border: 'none',
    cursor: 'pointer',
    padding: '4px 10px',
    fontSize: '13px',
    color: '#ffffff',
    borderRadius: '3px',
    marginRight: '4px',
    fontWeight: 300,
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  cancelBtn: {
    background: '#f4f4f4',
    border: '1px solid #d1d5db',
    cursor: 'pointer',
    padding: '4px 10px',
    fontSize: '13px',
    color: '#313131',
    borderRadius: '3px',
    fontWeight: 300,
    letterSpacing: '1px',
    textTransform: 'uppercase',
  },
  addBtn: {
    background: '#111d41',
    border: 'none',
    cursor: 'pointer',
    padding: '6px 14px',
    fontSize: '13px',
    color: '#ffffff',
    borderRadius: '3px',
    fontWeight: 300,
    letterSpacing: '1px',
    textTransform: 'uppercase',
    whiteSpace: 'nowrap',
  },
}
