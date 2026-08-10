import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend, LineChart, Line } from 'recharts'
import './index.css'
import { TransactionService, UserService, CategoryService } from './services/api'


interface Categoria {
  id: number;
  nombre: string;
  color: string;
  tipo: 'INGRESO' | 'GASTO';
}

interface Transaccion {
  id: number;
  cantidad: number;
  descripcion: string;
  fechaTransaccion: string;
  tipo: 'INGRESO' | 'GASTO';
  category?: Categoria;
}

interface User {
  id: number;
  nombre: string;
  email: string;
}


const SetupScreen = ({ onSetupComplete }: { onSetupComplete: (u: User) => void }) => {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    UserService.register({ nombre, email, password })
      .then(userData => onSetupComplete(userData))
      .catch(() => setError('No se pudo configurar la cuenta.'));
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>MiGestor</h2>
        <h3 style={{ textAlign: 'center', marginBottom: '2rem', color: 'var(--text-secondary)', fontSize: '1rem' }}>Bienvenido. Crea tu Caja Fuerte.</h3>
        {error && <p style={{ color: 'var(--accent-expense)', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          <div className="form-group"><label>Tu Nombre</label><input type="text" className="form-control" required value={nombre} onChange={(e) => setNombre(e.target.value)} /></div>
          <div className="form-group"><label>Email</label><input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <div className="form-group" style={{ marginBottom: '2rem' }}><label>Contraseña Maestra</label><input type="password" className="form-control" required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Comenzar</button>
        </form>
      </div>
    </div>
  );
}


const UnlockScreen = ({ onUnlock, savedOwner }: { onUnlock: (u: User) => void, savedOwner: User | null }) => {
  const [email, setEmail] = useState(savedOwner ? savedOwner.email : '');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    UserService.login({ email, password })
      .then(userData => onUnlock(userData))
      .catch(() => setError('Contraseña incorrecta'));
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '1.5rem', color: 'var(--accent-primary)' }}>MiGestor</h2>
        <h3 style={{ textAlign: 'center', marginBottom: '2rem' }}>{savedOwner ? `Hola de nuevo, ${savedOwner.nombre} 👋` : 'Desbloquear'}</h3>
        {error && <p style={{ color: 'var(--accent-expense)', textAlign: 'center', marginBottom: '1rem' }}>{error}</p>}
        <form onSubmit={handleSubmit}>
          {!savedOwner && <div className="form-group"><label>Email</label><input type="email" className="form-control" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>}
          <div className="form-group" style={{ marginBottom: '2rem' }}><label>Contraseña</label><input type="password" className="form-control" required value={password} onChange={(e) => setPassword(e.target.value)} autoFocus /></div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Desbloquear Caja Fuerte</button>
        </form>
      </div>
    </div>
  );
}


const Navbar = ({ onLock }: { onLock: () => void }) => {
  const location = useLocation();
  return (
    <nav className="glass" style={{ padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--accent-primary)' }}>MiGestor</h1>
      <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
        <Link to="/" style={{ color: location.pathname === '/' ? 'var(--text-primary)' : 'var(--text-secondary)', textDecoration: 'none', fontWeight: location.pathname === '/' ? '600' : '400' }}>Inicio</Link>
        <Link to="/movimientos" style={{ color: location.pathname === '/movimientos' ? 'var(--text-primary)' : 'var(--text-secondary)', textDecoration: 'none', fontWeight: location.pathname === '/movimientos' ? '600' : '400' }}>Movimientos</Link>
        <button className="btn btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }} onClick={onLock}>🔒 Bloquear</button>
      </div>
    </nav>
  );
}


const Home = ({ user }: { user: User }) => {
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [balance, setBalance] = useState(0);
  const [cargando, setCargando] = useState(true);


  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ cantidad: '', descripcion: '', tipo: 'GASTO', categoryId: '', fechaTransaccion: '' });

  useEffect(() => {

    Promise.all([
      TransactionService.getByUserId(user.id),
      CategoryService.getByUserId(user.id)
    ]).then(([txs, cats]) => {
      setTransacciones(txs);
      setCategorias(cats);

      const total = txs.reduce((acumulador: number, t: Transaccion) => {
        return t.tipo === 'INGRESO' ? acumulador + t.cantidad : acumulador - t.cantidad;
      }, 0);
      setBalance(total);
    })
      .catch(error => console.error("Error trayendo datos:", error))
      .finally(() => setCargando(false));
  }, [user.id]);


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nuevaTransaccion = {
      cantidad: parseFloat(formData.cantidad),
      descripcion: formData.descripcion,
      tipo: formData.tipo,
      fechaTransaccion: formData.fechaTransaccion || undefined,
      user: { id: user.id },
      category: formData.categoryId ? { id: parseInt(formData.categoryId) } : null
    };

    const request = editingTransactionId
      ? TransactionService.updateTransaction(editingTransactionId, nuevaTransaccion)
      : TransactionService.createTransaction(nuevaTransaccion);

    request
      .then(() => {

        TransactionService.getByUserId(user.id).then(datos => {
          setTransacciones(datos);
          const total = datos.reduce((acumulador: number, t: Transaccion) => t.tipo === 'INGRESO' ? acumulador + t.cantidad : acumulador - t.cantidad, 0);
          setBalance(total);
        });
        setIsModalOpen(false);
        setEditingTransactionId(null);
        setFormData({ cantidad: '', descripcion: '', tipo: 'GASTO', categoryId: '', fechaTransaccion: '' });
      })
      .catch(() => alert("Error al guardar la transacción"));
  };

  const openNewModal = () => {
    setEditingTransactionId(null);
    setFormData({ cantidad: '', descripcion: '', tipo: 'GASTO', categoryId: '', fechaTransaccion: '' });
    setIsModalOpen(true);
  };


  const gastosPorCategoria = transacciones
    .filter(t => t.tipo === 'GASTO' && t.category)
    .reduce((acc: any, t) => {
      const catName = t.category!.nombre;
      if (!acc[catName]) acc[catName] = { name: catName, value: 0, color: t.category!.color };
      acc[catName].value += t.cantidad;
      return acc;
    }, {});

  const chartData = Object.values(gastosPorCategoria);


  const currentMonth = new Date().toISOString().slice(0, 7);
  const currentMonthStats = transacciones
    .filter(t => t.fechaTransaccion && t.fechaTransaccion.startsWith(currentMonth))
    .reduce((acc, t) => {
      if (t.tipo === 'INGRESO') acc.ingresos += t.cantidad;
      if (t.tipo === 'GASTO') acc.gastos += t.cantidad;
      return acc;
    }, { name: 'Mes Actual', ingresos: 0, gastos: 0 });

  const barChartData = [currentMonthStats];


  const currentYear = new Date().getFullYear();
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const lineChartData = meses.map((mes, index) => {
    const monthStr = `${currentYear}-${String(index + 1).padStart(2, '0')}`;
    const txsMes = transacciones.filter(t => t.fechaTransaccion && t.fechaTransaccion.startsWith(monthStr));
    const balanceMes = txsMes.reduce((acc, t) => t.tipo === 'INGRESO' ? acc + t.cantidad : acc - t.cantidad, 0);
    return { name: mes, balance: balanceMes };
  });

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Hola, {user.nombre} 👋</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Aquí tienes el resumen de tus finanzas.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem' }}>
        {/* Balance */}
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '0.5rem' }}>Balance Total</h3>
          <p style={{ fontSize: '2.5rem', fontWeight: '700', color: balance < 0 ? 'var(--accent-expense)' : 'var(--text-primary)' }}>
            {balance.toFixed(2)} €
          </p>
          <button className="btn btn-primary" style={{ marginTop: '1.5rem', width: '100%' }} onClick={openNewModal}>
            + Nuevo Movimiento
          </button>
        </div>

        {/* Gráfico Analítico */}
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Tus Gastos (Distribución)</h3>
          {chartData.length === 0 ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '150px', color: 'var(--text-muted)' }}>
              No hay datos suficientes para la gráfica
            </div>
          ) : (
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={chartData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {chartData.map((entry: any, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any) => `${Number(value).toFixed(2)} €`}
                    contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Gráfico Comparativo Mensual */}
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Ingresos vs Gastos (Este Mes)</h3>
          <div style={{ width: '100%', height: '220px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(value) => `${value}€`} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '8px' }} formatter={(value: any) => `${Number(value).toFixed(2)} €`} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="ingresos" name="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} barSize={40} />
                <Bar dataKey="gastos" name="Gastos" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Últimos Movimientos */}
        <div className="card">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Últimos Movimientos</h3>
          {cargando ? (
            <p style={{ color: 'var(--text-muted)' }}>Cargando transacciones...</p>
          ) : transacciones.length === 0 ? (
            <p style={{ color: 'var(--text-muted)' }}>Aún no tienes movimientos.</p>
          ) : (
            transacciones.slice(0, 5).map((t) => (
              <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  {t.category && (
                    <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: t.category.color }} />
                  )}
                  <div>
                    <p style={{ fontWeight: '600' }}>{t.descripcion}</p>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      {t.category ? t.category.nombre : 'Sin categoría'}
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <p className={t.tipo === 'INGRESO' ? 'text-income' : 'text-expense'} style={{ fontWeight: '600', fontSize: '1.1rem' }}>
                    {t.tipo === 'INGRESO' ? '+' : '-'} {t.cantidad.toFixed(2)} €
                  </p>
                </div>

              </div>
            ))
          )}
        </div>

        {/* Gráfico Evolución Anual */}
        <div className="card card-span-2">
          <h3 style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>Evolución Anual (Saldo Neto por Mes)</h3>
          <div style={{ width: '100%', height: '250px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={lineChartData} margin={{ top: 10, right: 20, left: 10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={12} />
                <YAxis stroke="var(--text-muted)" fontSize={12} tickFormatter={(value) => `${value}€`} />
                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '8px' }} formatter={(value: any) => `${Number(value).toFixed(2)} €`} />
                <Line type="monotone" dataKey="balance" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }} activeDot={{ r: 6 }} name="Saldo Neto" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* MODAL PARA CREAR/EDITAR MOVIMIENTO */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>{editingTransactionId ? 'Editar Movimiento' : 'Registrar Movimiento'}</h2>
            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Fecha del Movimiento (opcional)</label>
                <input type="date" className="form-control" value={formData.fechaTransaccion} onChange={(e) => setFormData({ ...formData, fechaTransaccion: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <input type="text" className="form-control" placeholder="Ej. Supermercado" required value={formData.descripcion} onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Cantidad (€)</label>
                <input type="number" step="0.01" className="form-control" required value={formData.cantidad} onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Tipo</label>
                <select className="form-control" value={formData.tipo} onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'GASTO' | 'INGRESO' })}>
                  <option value="GASTO">Gasto (Resta)</option>
                  <option value="INGRESO">Ingreso (Suma)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Categoría</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select className="form-control" value={formData.categoryId} onChange={(e) => {
                    if (e.target.value === 'NEW') {
                      const nombre = prompt('Nombre de la nueva categoría (ej. Gasolina):');
                      if (nombre) {
                        CategoryService.createCategory({ nombre, tipo: formData.tipo, color: '#3b82f6', user: { id: user.id } })
                          .then(() => CategoryService.getByUserId(user.id))
                          .then(cats => setCategorias(cats))
                          .catch(() => alert('Error al crear categoría'));
                      }
                    } else {
                      setFormData({ ...formData, categoryId: e.target.value });
                    }
                  }}>
                    <option value="">Selecciona una categoría...</option>
                    {categorias.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                    ))}
                    <option value="NEW" style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>+ Crear nueva categoría...</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}


const MovimientosPage = ({ user }: { user: User }) => {
  const [transacciones, setTransacciones] = useState<Transaccion[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);


  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTransactionId, setEditingTransactionId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ cantidad: '', descripcion: '', tipo: 'GASTO', categoryId: '', fechaTransaccion: '' });


  const [mesFiltro, setMesFiltro] = useState<string>('');
  const [isCategorySettingsOpen, setIsCategorySettingsOpen] = useState(false);
  const [categoryFormData, setCategoryFormData] = useState<Categoria | null>(null);

  useEffect(() => {
    Promise.all([
      TransactionService.getByUserId(user.id),
      CategoryService.getByUserId(user.id)
    ]).then(([txs, cats]) => {
      setTransacciones(txs);
      setCategorias(cats);
    });
  }, [user.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nuevaTransaccion = {
      cantidad: parseFloat(formData.cantidad),
      descripcion: formData.descripcion,
      tipo: formData.tipo,
      fechaTransaccion: formData.fechaTransaccion || undefined,
      user: { id: user.id },
      category: formData.categoryId ? { id: parseInt(formData.categoryId) } : null
    };

    const request = editingTransactionId
      ? TransactionService.updateTransaction(editingTransactionId, nuevaTransaccion)
      : TransactionService.createTransaction(nuevaTransaccion);

    request
      .then(() => {
        TransactionService.getByUserId(user.id).then(datos => setTransacciones(datos));
        setIsModalOpen(false);
        setEditingTransactionId(null);
        setFormData({ cantidad: '', descripcion: '', tipo: 'GASTO', categoryId: '', fechaTransaccion: '' });
      })
      .catch(() => alert("Error al guardar la transacción"));
  };

  const openEditModal = (t: Transaccion) => {
    setEditingTransactionId(t.id);
    setFormData({
      cantidad: t.cantidad.toString(),
      descripcion: t.descripcion,
      tipo: t.tipo,
      categoryId: t.category ? t.category.id.toString() : '',
      fechaTransaccion: t.fechaTransaccion ? t.fechaTransaccion.toString() : ''
    });
    setIsModalOpen(true);
  };

  const transaccionesFiltradas = mesFiltro
    ? transacciones.filter(t => t.fechaTransaccion && t.fechaTransaccion.startsWith(mesFiltro))
    : transacciones;

  return (
    <div className="container">
      <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: '2rem' }}>Historial Completo</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <input
            type="month"
            className="form-control"
            value={mesFiltro}
            onChange={(e) => setMesFiltro(e.target.value)}
            style={{ width: 'auto' }}
          />
          <button className="btn btn-secondary" onClick={() => setIsCategorySettingsOpen(true)}>⚙️ Ajustes Categorías</button>
        </div>
      </header>
      <div className="card">
        {transaccionesFiltradas.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No hay movimientos para este filtro.</p>}
        {transaccionesFiltradas.map(t => (
          <div key={t.id} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>

            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              {t.category && <div style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: t.category.color }} />}
              <div>
                <p style={{ fontWeight: '600' }}>{t.descripcion}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {t.fechaTransaccion} • {t.category ? t.category.nombre : 'Sin categoría'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <p className={t.tipo === 'INGRESO' ? 'text-income' : 'text-expense'} style={{ fontWeight: '600', fontSize: '1.1rem' }}>
                {t.tipo === 'INGRESO' ? '+' : '-'} {t.cantidad.toFixed(2)} €
              </p>
              <button onClick={() => openEditModal(t)} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '1.2rem', padding: '0 0.5rem' }}>
                ✏️
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* MODAL PARA EDITAR MOVIMIENTO */}
      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Editar Movimiento</h2>
            <form onSubmit={handleSubmit}>

              <div className="form-group">
                <label>Fecha del Movimiento (opcional)</label>
                <input type="date" className="form-control" value={formData.fechaTransaccion} onChange={(e) => setFormData({ ...formData, fechaTransaccion: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Descripción</label>
                <input type="text" className="form-control" placeholder="Ej. Supermercado" required value={formData.descripcion} onChange={(e) => setFormData({ ...formData, descripcion: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Cantidad (€)</label>
                <input type="number" step="0.01" className="form-control" required value={formData.cantidad} onChange={(e) => setFormData({ ...formData, cantidad: e.target.value })} />
              </div>

              <div className="form-group">
                <label>Tipo</label>
                <select className="form-control" value={formData.tipo} onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'GASTO' | 'INGRESO' })}>
                  <option value="GASTO">Gasto (Resta)</option>
                  <option value="INGRESO">Ingreso (Suma)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Categoría</label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <select className="form-control" value={formData.categoryId} onChange={(e) => {
                    if (e.target.value === 'NEW') {
                      const nombre = prompt('Nombre de la nueva categoría (ej. Gasolina):');
                      if (nombre) {
                        CategoryService.createCategory({ nombre, tipo: formData.tipo, color: '#3b82f6', user: { id: user.id } })
                          .then(() => CategoryService.getByUserId(user.id))
                          .then(cats => setCategorias(cats))
                          .catch(() => alert('Error al crear categoría'));
                      }
                    } else {
                      setFormData({ ...formData, categoryId: e.target.value });
                    }
                  }}>
                    <option value="">Selecciona una categoría...</option>
                    {categorias.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                    ))}
                    <option value="NEW" style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>+ Crear nueva categoría...</option>
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={() => setIsModalOpen(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Guardar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL PARA AJUSTES DE CATEGORÍA */}
      {isCategorySettingsOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem' }}>Ajustes de Categorías</h2>

            <div className="form-group">
              <label>Selecciona una categoría para editar</label>
              <select
                className="form-control"
                value={categoryFormData ? categoryFormData.id : ''}
                onChange={(e) => {
                  const cat = categorias.find(c => c.id.toString() === e.target.value);
                  setCategoryFormData(cat || null);
                }}
              >
                <option value="">Seleccionar...</option>
                {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>

            {categoryFormData && (
              <div style={{ marginTop: '1rem', padding: '1rem', backgroundColor: 'var(--bg-card)', borderRadius: '8px' }}>
                <div className="form-group">
                  <label>Nombre</label>
                  <input type="text" className="form-control" value={categoryFormData.nombre} onChange={e => setCategoryFormData({ ...categoryFormData, nombre: e.target.value })} />
                </div>

                <div className="form-group">
                  <label>Tipo</label>
                  <select className="form-control" value={categoryFormData.tipo} onChange={e => setCategoryFormData({ ...categoryFormData, tipo: e.target.value as 'GASTO' | 'INGRESO' })}>
                    <option value="GASTO">Gasto (Resta)</option>
                    <option value="INGRESO">Ingreso (Suma)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Color</label>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <input type="color" value={categoryFormData.color || '#3b82f6'} onChange={e => setCategoryFormData({ ...categoryFormData, color: e.target.value })} style={{ width: '50px', height: '40px', padding: '0', border: 'none', borderRadius: '4px', cursor: 'pointer' }} />
                    <span style={{ fontFamily: 'monospace' }}>{categoryFormData.color || '#3b82f6'}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                  <button className="btn btn-primary" style={{ flex: 1 }} onClick={() => {
                    CategoryService.updateCategory(categoryFormData.id, categoryFormData)
                      .then(() => CategoryService.getByUserId(user.id))
                      .then(cats => {
                        setCategorias(cats);

                        return TransactionService.getByUserId(user.id);
                      })
                      .then(txs => setTransacciones(txs))
                      .then(() => {
                        setCategoryFormData(null);
                        alert("Categoría actualizada!");
                      });
                  }}>Guardar Cambios</button>
                  <button className="btn btn-secondary" style={{ flex: 1, backgroundColor: 'var(--accent-expense)' }} onClick={() => {
                    if (confirm(`¿Seguro que quieres borrar ${categoryFormData.nombre}?`)) {
                      CategoryService.deleteCategory(categoryFormData.id)
                        .then(() => CategoryService.getByUserId(user.id))
                        .then(cats => setCategorias(cats))
                        .then(() => {
                          setCategoryFormData(null);
                          return TransactionService.getByUserId(user.id);
                        })
                        .then(txs => setTransacciones(txs));
                    }
                  }}>🗑️ Borrar</button>
                </div>
              </div>
            )}

            <button type="button" className="btn btn-secondary" style={{ width: '100%', marginTop: '2rem' }} onClick={() => {
              setIsCategorySettingsOpen(false);
              setCategoryFormData(null);
            }}>Cerrar Ajustes</button>
          </div>
        </div>
      )}

    </div>
  );
}


const App = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isVirgin, setIsVirgin] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);

  const savedUserStr = localStorage.getItem('gestorOwner');
  const [owner, setOwner] = useState<User | null>(savedUserStr ? JSON.parse(savedUserStr) : null);

  useEffect(() => {
    UserService.checkSetupStatus()
      .then((hasOwner: boolean) => setIsVirgin(!hasOwner))
      .catch(() => console.error("Error conectando con backend"))
      .finally(() => setIsLoading(false));
  }, []);

  const handleUnlock = (user: User) => {
    setOwner(user);
    setIsUnlocked(true);
    setIsVirgin(false);
    localStorage.setItem('gestorOwner', JSON.stringify({ id: user.id, nombre: user.nombre, email: user.email }));
  };

  if (isLoading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Cargando MiGestor...</div>
  if (isVirgin) return <SetupScreen onSetupComplete={handleUnlock} />
  if (!isUnlocked) return <UnlockScreen savedOwner={owner} onUnlock={handleUnlock} />

  return (
    <BrowserRouter>
      <Navbar onLock={() => setIsUnlocked(false)} />
      <Routes>
        <Route path="/" element={<Home user={owner!} />} />
        <Route path="/movimientos" element={<MovimientosPage user={owner!} />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
