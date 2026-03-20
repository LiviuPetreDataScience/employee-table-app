import { useState, useEffect } from 'react'
import EmployeeTable from './components/EmployeeTable.jsx'

async function apiFetch(path, options = {}) {
  const res = await fetch(`/api${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  if (!res.ok) throw new Error(`Request failed: ${res.status}`)
  if (res.status === 204) return null
  return res.json()
}

export default function App() {
  const [employees, setEmployees] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    apiFetch('/employees')
      .then(setEmployees)
      .catch(() => setError('Could not load employees. Is the backend running?'))
  }, [])

  async function handleAdd(data) {
    const created = await apiFetch('/employees', { method: 'POST', body: JSON.stringify(data) })
    setEmployees(prev => [...prev, created])
  }

  async function handleUpdate(id, data) {
    const updated = await apiFetch(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) })
    setEmployees(prev => prev.map(e => e.id === id ? updated : e))
  }

  async function handleDelete(id) {
    await apiFetch(`/employees/${id}`, { method: 'DELETE' })
    setEmployees(prev => prev.filter(e => e.id !== id))
  }

  return (
    <div>
      <header style={styles.header}>
        <img
          src="https://stefanini.com/en/wp-content/uploads/sites/2/2022/06/Logo_StefaniniGroup_2020_White-1.png"
          alt="Stefanini"
          style={styles.logo}
        />
      </header>
      <main style={styles.main}>
        <h1 style={styles.heading}>Employees</h1>
        {error
          ? <p style={styles.error}>{error}</p>
          : <EmployeeTable
              employees={employees}
              onAdd={handleAdd}
              onUpdate={handleUpdate}
              onDelete={handleDelete}
            />
        }
      </main>
    </div>
  )
}

const styles = {
  header: {
    background: '#1c2241',
    padding: '14px 32px',
    display: 'flex',
    alignItems: 'center',
  },
  logo: {
    height: '38px',
    objectFit: 'contain',
  },
  main: {
    padding: '32px',
  },
  heading: {
    fontSize: '22px',
    fontWeight: 700,
    color: '#121d42',
    letterSpacing: '0.03em',
    textTransform: 'uppercase',
    marginBottom: '20px',
  },
  error: {
    color: '#fe6c61',
    fontWeight: 500,
  },
}
