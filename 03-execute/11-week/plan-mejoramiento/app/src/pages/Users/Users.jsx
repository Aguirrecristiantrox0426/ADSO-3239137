import { useEffect, useMemo, useState } from 'react'
import { api } from '../../services/api'
import { useAuth } from '../../context/AuthContext'
import './Users.css'

const emptyForm = { name: '', email: '', password: '', role: 'advisor' }

function messageFor(error) {
  const details = Object.values(error?.errors ?? {}).flat()
  return details[0] || error?.message || 'No fue posible completar la operación.'
}

function Users() {
  const { user } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)

  const token = localStorage.getItem('rent-tools-token')

  const loadUsers = async () => {
    try {
      setLoading(true)
      setError('')
      const response = await api('/users', { token })
      setUsers(Array.isArray(response.data) ? response.data : [])
    } catch (requestError) {
      setError(messageFor(requestError))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return users
    return users.filter((record) =>
      `${record.name} ${record.email} ${record.role}`.toLowerCase().includes(term),
    )
  }, [search, users])

  const openCreate = () => {
    setEditing('new')
    setForm(emptyForm)
    setError('')
  }

  const openEdit = (record) => {
    setEditing(record)
    setForm({
      name: record.name ?? '',
      email: record.email ?? '',
      password: '',
      role: record.role ?? 'advisor',
    })
    setError('')
  }

  const closeForm = () => {
    setEditing(null)
    setForm(emptyForm)
    setError('')
  }

  const submit = async (event) => {
    event.preventDefault()
    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      role: form.role,
    }
    if (form.password) payload.password = form.password
    if (editing === 'new' && !payload.password) {
      setError('La contraseña es obligatoria al crear una cuenta.')
      return
    }

    try {
      setSaving(true)
      setError('')
      if (editing === 'new') {
        await api('/users', {
          token,
          method: 'POST',
          body: JSON.stringify(payload),
        })
        setNotice('Usuario creado correctamente.')
      } else {
        await api(`/users/${editing.id}`, {
          token,
          method: 'PUT',
          body: JSON.stringify(payload),
        })
        setNotice('Usuario actualizado correctamente.')
      }
      closeForm()
      await loadUsers()
    } catch (requestError) {
      setError(messageFor(requestError))
    } finally {
      setSaving(false)
    }
  }

  const deactivate = async (record) => {
    if (record.id === user?.id) {
      setError('No puedes desactivar la sesión con la que estás trabajando.')
      return
    }
    if (!window.confirm(`¿Desactivar la cuenta de ${record.name}?`)) return
    try {
      setError('')
      await api(`/users/${record.id}`, { token, method: 'DELETE' })
      setNotice('Usuario desactivado y sesiones revocadas.')
      await loadUsers()
    } catch (requestError) {
      setError(messageFor(requestError))
    }
  }

  return (
    <section className="users-page">
      <div className="users-heading">
        <div>
          <span>ADMINISTRACIÓN DE ACCESOS</span>
          <h1>Usuarios</h1>
          <p>Gestiona las cuentas internas, sus roles y su estado de acceso.</p>
        </div>
        <button className="users-primary" type="button" onClick={openCreate}>
          + Crear usuario
        </button>
      </div>

      {notice && <div className="users-notice" role="status">{notice}</div>}
      {error && !editing && <div className="users-error" role="alert">{error}</div>}

      <div className="users-toolbar">
        <input
          type="search"
          placeholder="Buscar por nombre, correo o rol..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span>{filteredUsers.length} cuenta(s)</span>
      </div>

      <div className="users-table-wrapper">
        <table>
          <thead><tr><th>USUARIO</th><th>ROL</th><th>ESTADO</th><th>ACCIONES</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan="4">Cargando usuarios...</td></tr> : null}
            {!loading && filteredUsers.length === 0 ? <tr><td colSpan="4">No se encontraron usuarios.</td></tr> : null}
            {!loading && filteredUsers.map((record) => (
              <tr key={record.id}>
                <td><strong>{record.name}</strong><small>{record.email}</small></td>
                <td>{record.role === 'administrator' ? 'Administrador' : 'Asesor'}</td>
                <td><span className={record.is_active ? 'users-active' : 'users-inactive'}>{record.is_active ? 'Activo' : 'Inactivo'}</span></td>
                <td>
                  <button type="button" onClick={() => openEdit(record)}>Editar</button>
                  {record.is_active && <button type="button" className="users-danger" onClick={() => deactivate(record)}>Desactivar</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editing && (
        <div className="users-modal-backdrop">
          <form className="users-modal" onSubmit={submit}>
            <div><span>CUENTA INTERNA</span><h2>{editing === 'new' ? 'Crear usuario' : 'Editar usuario'}</h2></div>
            {error && <div className="users-error" role="alert">{error}</div>}
            <label>Nombre completo<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
            <label>Correo electrónico<input required type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label>
            <label>Rol<select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}><option value="advisor">Asesor</option><option value="administrator">Administrador</option></select></label>
            <label>Contraseña {editing !== 'new' && <small>(dejar vacía para conservarla)</small>}<input type="password" minLength="8" required={editing === 'new'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} /></label>
            <div className="users-modal-actions"><button type="button" onClick={closeForm} disabled={saving}>Cancelar</button><button className="users-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button></div>
          </form>
        </div>
      )}
    </section>
  )
}

export default Users
