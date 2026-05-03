import { useState, useEffect, useMemo } from 'react';
import {
  Heart,
  HeartHandshake,
  Plus,
  Search,
  ArrowLeft,
  Calendar,
  User,
  Stethoscope,
  ClipboardList,
  Image as ImageIcon,
  X,
  Edit3,
  CheckCircle2,
  RotateCcw,
  Download,
  BarChart3,
  Users,
  Activity,
  FileText,
  Trash2,
  Clock,
  AlertCircle,
  MapPin,
  TrendingUp,
  LogOut,
  UserPlus,
  ChevronDown,
  FileSpreadsheet,
  Bed,
} from 'lucide-react';

// ========== ÍCONO PULMÓN ==========
const Lung = ({ size = 24, className = '', strokeWidth = 2 }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="M12 3v18" />
    <path d="M12 7c0-1.5-1-3-3-3-2 0-4 1.5-4 5 0 2 .5 4 1 6 .5 1.5 1 3 1 5 0 1.5 1 3 3 3 1.5 0 2-1 2-2.5" />
    <path d="M12 7c0-1.5 1-3 3-3 2 0 4 1.5 4 5 0 2-.5 4-1 6-.5 1.5-1 3-1 5 0 1.5-1 3-3 3-1.5 0-2-1-2-2.5" />
  </svg>
);

// ========== CONSTANTES ==========
const SURGERY_TYPES = {
  cardiaca: {
    label: 'Cirugía cardíaca',
    short: 'Cardíaca',
    Icon: Heart,
    accent: '#9b1c2e',
    bg: '#fdf2f4',
    soft: '#f7d9de',
    text: '#7a1224',
  },
  torax: {
    label: 'Cirugía de tórax',
    short: 'Tórax',
    Icon: Lung,
    accent: '#0f6d7a',
    bg: '#ebf6f7',
    soft: '#c8e6e9',
    text: '#0a4a54',
  },
  trasplante: {
    label: 'Trasplante',
    short: 'Trasplante',
    Icon: HeartHandshake,
    accent: '#8a5a00',
    bg: '#faf3e3',
    soft: '#f0dfb5',
    text: '#5e3d00',
  },
};

const STATUSES = {
  preoperatorio: {
    label: 'Preoperatorio',
    short: 'Preop',
    dot: '#dc2626',
    bg: '#fef2f2',
    text: '#991b1b',
    border: '#fecaca',
  },
  postoperatorio: {
    label: 'Postoperatorio',
    short: 'Postop',
    dot: '#2563eb',
    bg: '#eff6ff',
    text: '#1e40af',
    border: '#bfdbfe',
  },
  alta: {
    label: 'Alta',
    short: 'Alta',
    dot: '#16a34a',
    bg: '#f0fdf4',
    text: '#15803d',
    border: '#bbf7d0',
  },
  reingreso: {
    label: 'Reingreso',
    short: 'Reingreso',
    dot: '#ea580c',
    bg: '#fff7ed',
    text: '#9a3412',
    border: '#fed7aa',
  },
};

const LOCATIONS = [
  '3A',
  '3C',
  'Hemodinamia',
  'TPQ',
  'TR',
  '6B',
  'Periféricos',
  'Otro',
];
const LOCATION_LABELS = {
  '3A': '3A',
  '3C': '3C',
  Hemodinamia: 'Hemodinamia',
  TPQ: 'Terapia post quirúrgica',
  TR: 'Terapia respiratoria',
  '6B': '6B',
  Periféricos: 'Periféricos',
  Otro: 'Otro',
};

const PROCEDURE_CATEGORIES = {
  cardiaca: [
    'Revascularización coronaria (CABG)',
    'Cirugía valvular aórtica',
    'Cirugía valvular mitral',
    'Cirugía valvular tricuspídea',
    'Cirugía valvular múltiple',
    'Cirugía valvular aórtica por mínima invasión',
    'Cirugía valvular mitral por mínima invasión',
    'Cirugía valvular tricuspídea por mínima invasión',
    'Cierre de CIA por mínima invasión',
    'Cirugía de aorta torácica',
    'Aneurisma aórtico',
    'Disección aórtica',
    'Cardiopatía congénita',
    'Pericardio',
    'Tumor cardíaco',
    'Tumor cardíaco por mínima invasión',
    'Asistencia circulatoria',
    'Otra cardíaca',
  ],
  torax: [
    'Lobectomía',
    'Neumonectomía',
    'Segmentectomía',
    'Resección en cuña',
    'Bullectomía',
    'Decorticación pleural',
    'Pleurodesis',
    'Broncoscopia flexible',
    'Broncoscopia rígida',
    'Tumor mediastínico',
    'Timectomía',
    'Cirugía traqueal',
    'Esofagectomía',
    'Pared torácica',
    'Otra torácica',
  ],
  trasplante: [
    'Trasplante cardíaco',
    'Trasplante pulmonar unilateral',
    'Trasplante pulmonar bilateral',
    'Trasplante cardiopulmonar',
    'Otro trasplante',
  ],
};

const RISK_SCORE_TYPES = ['EuroSCORE II', 'STS', 'Otro'];
const RESIDENT_LEVELS = [
  'R1',
  'R2',
  'R3',
  'R4',
  'R5',
  'R6',
  'Adscrito',
  'Otro',
];

// ========== HELPERS ==========
const PATIENTS_KEY = 'resiscct:patients:v2';
const USERS_KEY = 'resiscct:users:v1';
const CURRENT_USER_KEY = 'resiscct:current_user:v1';

const newId = (prefix = 'p') =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
const today = () => new Date().toISOString().slice(0, 10);

const daysBetween = (start, end) => {
  if (!start) return 0;
  const a = new Date(start),
    b = end ? new Date(end) : new Date();
  return Math.max(0, Math.floor((b - a) / 86400000));
};

const fmtDate = (iso) => {
  if (!iso) return '—';
  return new Date(iso + 'T00:00:00').toLocaleDateString('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const fmtMonth = (iso) => {
  if (!iso) return '';
  return new Date(iso + 'T00:00:00').toLocaleDateString('es-MX', {
    month: 'short',
    year: 'numeric',
  });
};

// Migración v1 → v2
const migratePatient = (p) => {
  let estado = p.estado;
  if (estado === 'activo')
    estado = p.fechaCirugia ? 'postoperatorio' : 'preoperatorio';
  if (!STATUSES[estado]) estado = 'preoperatorio';
  return {
    ubicacion: 'Otro',
    cama: '',
    riesgo: { tipo: '', valor: '', notas: '' },
    categoriaProcedimiento: '',
    createdBy: null,
    ...p,
    estado,
  };
};

// ========== STORAGE (adaptativo: window.storage en Claude, localStorage afuera) ==========
const hasWindowStorage =
  typeof window !== 'undefined' && typeof window.storage !== 'undefined';

const loadJSON = async (key, fallback) => {
  try {
    if (hasWindowStorage) {
      const r = await window.storage.get(key);
      return r ? JSON.parse(r.value) : fallback;
    }
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const saveJSON = async (key, val) => {
  try {
    const json = JSON.stringify(val);
    if (hasWindowStorage) await window.storage.set(key, json);
    else localStorage.setItem(key, json);
  } catch (e) {
    console.error(e);
  }
};
const removeKey = async (key) => {
  try {
    if (hasWindowStorage) await window.storage.delete(key);
    else localStorage.removeItem(key);
  } catch {}
};

// ========== APP ==========
export default function ResisCCT() {
  const [view, setView] = useState('list');
  const [patients, setPatients] = useState([]);
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [editingPatient, setEditingPatient] = useState(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('todos');
  const [filterStatus, setFilterStatus] = useState('activos');
  const [filterLocation, setFilterLocation] = useState('todas');
  const [filterMine, setFilterMine] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showCensoModal, setShowCensoModal] = useState(false);

  // Cargar datos
  useEffect(() => {
    (async () => {
      // Migración v1 → v2 (solo aplica si existe data antigua)
      try {
        const oldData = await loadJSON('resiscct:patients:v1', null);
        if (oldData && Array.isArray(oldData)) {
          const newData = await loadJSON(PATIENTS_KEY, null);
          if (!newData) {
            const migrated = oldData.map(migratePatient);
            await saveJSON(PATIENTS_KEY, migrated);
            await removeKey('resiscct:patients:v1');
          }
        }
      } catch {}

      const [pts, usrs, cur] = await Promise.all([
        loadJSON(PATIENTS_KEY, []),
        loadJSON(USERS_KEY, []),
        loadJSON(CURRENT_USER_KEY, null),
      ]);
      setPatients(pts.map(migratePatient));
      setUsers(usrs);
      if (cur && usrs.find((u) => u.id === cur))
        setCurrentUser(usrs.find((u) => u.id === cur));
      setLoading(false);
    })();
  }, []);

  // Fuentes
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Geist:wght@300;400;500;600;700&display=swap';
    document.head.appendChild(link);
    return () => {
      try {
        document.head.removeChild(link);
      } catch {}
    };
  }, []);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  };
  const persist = async (next) => {
    setPatients(next);
    await saveJSON(PATIENTS_KEY, next);
  };

  // Usuarios
  const createUser = async (nombre, nivel) => {
    const u = { id: newId('u'), nombre, nivel, createdAt: today() };
    const next = [...users, u];
    setUsers(next);
    await saveJSON(USERS_KEY, next);
    setCurrentUser(u);
    await saveJSON(CURRENT_USER_KEY, u.id);
    showToast(`Bienvenido, ${nombre.split(' ')[0]}`);
  };
  const switchUser = async (userId) => {
    const u = users.find((x) => x.id === userId);
    if (u) {
      setCurrentUser(u);
      await saveJSON(CURRENT_USER_KEY, u.id);
      setShowUserMenu(false);
      showToast(`Sesión: ${u.nombre.split(' ')[0]}`);
    }
  };
  const logout = async () => {
    setCurrentUser(null);
    await removeKey(CURRENT_USER_KEY);
    setShowUserMenu(false);
    setView('list');
  };

  // Pacientes
  const upsertPatient = async (p) => {
    const exists = patients.find((x) => x.id === p.id);
    let next;
    if (exists) {
      next = patients.map((x) => (x.id === p.id ? p : x));
      showToast('Paciente actualizado');
    } else {
      const withMeta = { ...p, createdBy: currentUser?.id || null };
      next = [...patients, withMeta];
      showToast('Paciente registrado');
    }
    await persist(next);
  };
  const deletePatient = async (id) => {
    await persist(patients.filter((x) => x.id !== id));
    showToast('Paciente eliminado');
    setView('list');
  };
  const dischargePatient = async (id) => {
    const next = patients.map((x) =>
      x.id === id
        ? {
            ...x,
            estado: 'alta',
            fechaAlta: today(),
            historial: [
              ...(x.historial || []),
              { tipo: 'alta', fecha: today(), nota: 'Alta hospitalaria' },
            ],
          }
        : x
    );
    await persist(next);
    showToast('Paciente dado de alta');
  };
  const readmitPatient = async (id) => {
    const next = patients.map((x) =>
      x.id === id
        ? {
            ...x,
            estado: 'reingreso',
            fechaIngreso: today(),
            fechaAlta: null,
            fechaCirugia: null,
            historial: [
              ...(x.historial || []),
              { tipo: 'reingreso', fecha: today(), nota: 'Reingreso' },
            ],
          }
        : x
    );
    await persist(next);
    showToast('Paciente reingresado');
  };

  // Exports
  const downloadCSV = (filename, headers, rows) => {
    const csv = [headers, ...rows]
      .map((r) =>
        r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportFull = () => {
    const headers = [
      'Nombre',
      'NSS',
      'Edad',
      'Tipo',
      'Categoría',
      'Diagnostico',
      'Procedimiento',
      'Ubicacion',
      'Cama',
      'Ingreso',
      'Cirugia',
      'Alta',
      'Dias estancia',
      'POD',
      'Cirujano',
      'Residentes',
      'Estado',
      'Riesgo tipo',
      'Riesgo valor',
      'Notas',
    ];
    const rows = patients.map((p) => [
      p.nombre,
      p.nss,
      p.edad,
      SURGERY_TYPES[p.tipo]?.label || '',
      p.categoriaProcedimiento || '',
      p.diagnostico,
      p.procedimiento,
      LOCATION_LABELS[p.ubicacion] || p.ubicacion,
      p.cama,
      p.fechaIngreso,
      p.fechaCirugia || '',
      p.fechaAlta || '',
      daysBetween(p.fechaIngreso, p.fechaAlta),
      p.fechaCirugia ? daysBetween(p.fechaCirugia, p.fechaAlta) : '',
      p.cirujano,
      p.residentes,
      STATUSES[p.estado]?.label || p.estado,
      p.riesgo?.tipo || '',
      p.riesgo?.valor || '',
      p.notas || '',
    ]);
    downloadCSV(`ResisCCT_completo_${today()}.csv`, headers, rows);
    showToast('Exportado completo');
  };

  const exportCenso = (filters = {}) => {
    const {
      period = 'hoy',
      from = '',
      to = '',
      tipo = 'todos',
      categoria = '',
      diagnostico = '',
      includeAltas = false,
    } = filters;

    // Calcular rango de fechas
    const now = today();
    let rangeFrom = now,
      rangeTo = now;
    if (period === 'semana') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      rangeFrom = d.toISOString().slice(0, 10);
    } else if (period === 'mes') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      rangeFrom = d.toISOString().slice(0, 10);
    } else if (period === 'custom') {
      rangeFrom = from || now;
      rangeTo = to || now;
    }

    const list = patients
      .filter((p) => {
        const ingreso = p.fechaIngreso || '';
        const alta = p.fechaAlta || '';
        if (period === 'hoy') {
          // Censo de 24h: pacientes en servicio HOY (no egresados, o egresados hoy)
          return p.estado !== 'alta' || alta === now;
        }
        // Estancia se cruza con el rango
        if (ingreso && ingreso > rangeTo) return false;
        if (alta && alta < rangeFrom) return false;
        if (!includeAltas && p.estado === 'alta' && alta < now) return false;
        return true;
      })
      .filter((p) => (tipo === 'todos' ? true : p.tipo === tipo))
      .filter((p) =>
        categoria ? p.categoriaProcedimiento === categoria : true
      )
      .filter((p) =>
        diagnostico
          ? (p.diagnostico || '')
              .toLowerCase()
              .includes(diagnostico.toLowerCase())
          : true
      )
      .sort(
        (a, b) =>
          (a.ubicacion || '').localeCompare(b.ubicacion || '') ||
          (a.cama || '').localeCompare(b.cama || '')
      );

    const headers = [
      'Cama',
      'Edad',
      'NSS',
      'Nombre',
      'Diagnóstico',
      'Procedimiento',
      'Ingreso',
      'Días estancia',
      'Operación',
      'POD',
      'Cirujano a cargo',
      'Residentes',
    ];
    const rows = list.map((p) => [
      `${p.ubicacion || ''} ${p.cama || ''}`.trim(),
      p.edad,
      p.nss,
      p.nombre,
      p.diagnostico,
      p.procedimiento,
      p.fechaIngreso,
      daysBetween(p.fechaIngreso, p.fechaAlta),
      p.fechaCirugia || '',
      p.fechaCirugia ? daysBetween(p.fechaCirugia, p.fechaAlta) : '',
      p.cirujano,
      p.residentes,
    ]);

    const periodLabel =
      { hoy: '24h', semana: '7dias', mes: '30dias', custom: 'rango' }[period] ||
      'censo';
    const tipoLabel = tipo === 'todos' ? 'completo' : tipo;
    downloadCSV(`Censo_${tipoLabel}_${periodLabel}_${now}.csv`, headers, rows);
    showToast(`Censo exportado (${list.length} pacientes)`);
    return list.length;
  };

  // Vista previa de cuántos pacientes coinciden (sin descargar)
  const previewCenso = (filters) => {
    const {
      period = 'hoy',
      from = '',
      to = '',
      tipo = 'todos',
      categoria = '',
      diagnostico = '',
      includeAltas = false,
    } = filters;
    const now = today();
    let rangeFrom = now,
      rangeTo = now;
    if (period === 'semana') {
      const d = new Date();
      d.setDate(d.getDate() - 7);
      rangeFrom = d.toISOString().slice(0, 10);
    } else if (period === 'mes') {
      const d = new Date();
      d.setDate(d.getDate() - 30);
      rangeFrom = d.toISOString().slice(0, 10);
    } else if (period === 'custom') {
      rangeFrom = from || now;
      rangeTo = to || now;
    }
    return patients
      .filter((p) => {
        const ingreso = p.fechaIngreso || '';
        const alta = p.fechaAlta || '';
        if (period === 'hoy') return p.estado !== 'alta' || alta === now;
        if (ingreso && ingreso > rangeTo) return false;
        if (alta && alta < rangeFrom) return false;
        if (!includeAltas && p.estado === 'alta' && alta < now) return false;
        return true;
      })
      .filter((p) => (tipo === 'todos' ? true : p.tipo === tipo))
      .filter((p) =>
        categoria ? p.categoriaProcedimiento === categoria : true
      )
      .filter((p) =>
        diagnostico
          ? (p.diagnostico || '')
              .toLowerCase()
              .includes(diagnostico.toLowerCase())
          : true
      ).length;
  };

  // Filtros
  const filtered = useMemo(() => {
    return patients
      .filter((p) => {
        if (filterStatus === 'todos') return true;
        if (filterStatus === 'activos') return p.estado !== 'alta';
        return p.estado === filterStatus;
      })
      .filter((p) => (filterType === 'todos' ? true : p.tipo === filterType))
      .filter((p) =>
        filterLocation === 'todas' ? true : p.ubicacion === filterLocation
      )
      .filter((p) =>
        filterMine && currentUser ? p.createdBy === currentUser.id : true
      )
      .filter((p) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return [
          p.nombre,
          p.nss,
          p.diagnostico,
          p.procedimiento,
          p.cirujano,
          p.cama,
        ].some((f) => f?.toLowerCase().includes(q));
      })
      .sort((a, b) =>
        (b.fechaIngreso || '').localeCompare(a.fechaIngreso || '')
      );
  }, [
    patients,
    search,
    filterType,
    filterStatus,
    filterLocation,
    filterMine,
    currentUser,
  ]);

  const selected = patients.find((p) => p.id === selectedId);

  if (loading)
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{
          background: '#f7f5f0',
          fontFamily: '"Geist", sans-serif',
          color: '#6b6558',
        }}
      >
        Cargando...
      </div>
    );

  if (!currentUser)
    return (
      <ProfileSetup users={users} onCreate={createUser} onSwitch={switchUser} />
    );

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background: '#f7f5f0',
        fontFamily: '"Geist", -apple-system, sans-serif',
        color: '#1a1d23',
      }}
    >
      <style>{`
        .serif { font-family: "Instrument Serif", Georgia, serif; }
        .grain { background-image: radial-gradient(circle at 1px 1px, rgba(0,0,0,0.025) 1px, transparent 0); background-size: 24px 24px; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease-out; }
        @keyframes slideIn { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .slide-in { animation: slideIn 0.3s ease-out; }
      `}</style>

      <header
        className="sticky top-0 z-20 border-b grain"
        style={{
          background: '#f7f5f0ee',
          backdropFilter: 'blur(8px)',
          borderColor: '#e6e1d4',
        }}
      >
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: '#1a1d23' }}
            >
              <Heart size={18} style={{ color: '#f7f5f0' }} fill="#f7f5f0" />
            </div>
            <div>
              <div
                className="serif text-2xl leading-none"
                style={{ color: '#1a1d23' }}
              >
                ResisCCT
              </div>
              <div
                className="text-xs tracking-wide"
                style={{ color: '#6b6558' }}
              >
                Cirugía Cardiotorácica
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <NavBtn
              active={view === 'list'}
              onClick={() => setView('list')}
              icon={Users}
              label="Pacientes"
            />
            <NavBtn
              active={view === 'stats'}
              onClick={() => setView('stats')}
              icon={BarChart3}
              label="Stats"
            />
            <UserMenu
              user={currentUser}
              users={users}
              open={showUserMenu}
              onToggle={() => setShowUserMenu((v) => !v)}
              onSwitch={switchUser}
              onLogout={logout}
            />
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 pb-28 pt-6">
        {view === 'list' ? (
          <ListView
            patients={filtered}
            allCount={patients.length}
            search={search}
            setSearch={setSearch}
            filterType={filterType}
            setFilterType={setFilterType}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterLocation={filterLocation}
            setFilterLocation={setFilterLocation}
            filterMine={filterMine}
            setFilterMine={setFilterMine}
            currentUser={currentUser}
            onSelect={(id) => {
              setSelectedId(id);
              setView('detail');
            }}
            onAdd={() => {
              setEditingPatient(null);
              setView('form');
            }}
            onExportFull={exportFull}
            onExportCenso={() => setShowCensoModal(true)}
          />
        ) : view === 'form' ? (
          <PatientForm
            initial={editingPatient}
            onCancel={() => setView(editingPatient ? 'detail' : 'list')}
            onSave={async (p) => {
              await upsertPatient(p);
              setSelectedId(p.id);
              setView('detail');
            }}
          />
        ) : view === 'detail' && selected ? (
          <DetailView
            patient={selected}
            users={users}
            onBack={() => setView('list')}
            onEdit={() => {
              setEditingPatient(selected);
              setView('form');
            }}
            onDischarge={() => dischargePatient(selected.id)}
            onReadmit={() => readmitPatient(selected.id)}
            onDelete={() => {
              if (
                confirm(
                  '¿Eliminar este paciente del registro? No se puede deshacer.'
                )
              )
                deletePatient(selected.id);
            }}
            onAddImage={async (img) => {
              const next = patients.map((x) =>
                x.id === selected.id
                  ? { ...x, imagenes: [...(x.imagenes || []), img] }
                  : x
              );
              await persist(next);
              showToast('Imagen adjuntada');
            }}
            onRemoveImage={async (imgId) => {
              const next = patients.map((x) =>
                x.id === selected.id
                  ? {
                      ...x,
                      imagenes: (x.imagenes || []).filter(
                        (i) => i.id !== imgId
                      ),
                    }
                  : x
              );
              await persist(next);
            }}
            onChangeStatus={async (newStatus) => {
              const next = patients.map((x) =>
                x.id === selected.id
                  ? {
                      ...x,
                      estado: newStatus,
                      ...(newStatus === 'alta' && !x.fechaAlta
                        ? { fechaAlta: today() }
                        : {}),
                      historial: [
                        ...(x.historial || []),
                        {
                          tipo: 'cambio_estado',
                          fecha: today(),
                          nota: `Estado: ${STATUSES[newStatus].label}`,
                        },
                      ],
                    }
                  : x
              );
              await persist(next);
              showToast('Estado actualizado');
            }}
          />
        ) : view === 'stats' ? (
          <StatsView
            patients={patients}
            onExportCenso={() => setShowCensoModal(true)}
          />
        ) : (
          <div className="text-center py-20" style={{ color: '#6b6558' }}>
            Paciente no encontrado.{' '}
            <button onClick={() => setView('list')} className="underline">
              Volver
            </button>
          </div>
        )}
      </main>

      {view === 'list' && (
        <button
          onClick={() => {
            setEditingPatient(null);
            setView('form');
          }}
          className="fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
          style={{ background: '#1a1d23', color: '#f7f5f0' }}
        >
          <Plus size={24} />
        </button>
      )}

      {showCensoModal && (
        <CensoModal
          onClose={() => setShowCensoModal(false)}
          onExport={(filters) => {
            exportCenso(filters);
            setShowCensoModal(false);
          }}
          previewCount={previewCenso}
        />
      )}

      {toast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 px-5 py-3 rounded-full text-sm shadow-lg slide-in z-30 flex items-center gap-2"
          style={{ background: '#1a1d23', color: '#f7f5f0' }}
        >
          <CheckCircle2 size={16} />
          {toast}
        </div>
      )}
    </div>
  );
}

// ========== PROFILE SETUP ==========
function ProfileSetup({ users, onCreate, onSwitch }) {
  const [mode, setMode] = useState(users.length > 0 ? 'select' : 'create');
  const [nombre, setNombre] = useState('');
  const [nivel, setNivel] = useState('R3');

  return (
    <div
      className="min-h-screen flex items-center justify-center p-5"
      style={{ background: '#f7f5f0', fontFamily: '"Geist", sans-serif' }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif&family=Geist:wght@400;500;600&display=swap');
        .serif { font-family: "Instrument Serif", Georgia, serif; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-up { animation: fadeUp 0.4s ease-out; }
      `}</style>
      <div className="w-full max-w-md fade-up">
        <div className="text-center mb-8">
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: '#1a1d23' }}
          >
            <Heart size={24} style={{ color: '#f7f5f0' }} fill="#f7f5f0" />
          </div>
          <h1 className="serif text-4xl mb-1" style={{ color: '#1a1d23' }}>
            ResisCCT
          </h1>
          <p className="text-sm" style={{ color: '#6b6558' }}>
            {mode === 'create'
              ? 'Crear perfil de residente'
              : 'Selecciona tu perfil'}
          </p>
        </div>

        <div
          className="rounded-2xl p-6 border"
          style={{ background: '#fff', borderColor: '#e6e1d4' }}
        >
          {mode === 'select' && users.length > 0 ? (
            <>
              <div className="space-y-2 mb-4">
                {users.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => onSwitch(u.id)}
                    className="w-full p-3 rounded-xl border flex items-center gap-3 transition-colors hover:bg-stone-50"
                    style={{
                      borderColor: '#e6e1d4',
                      background: '#fff',
                      color: '#1a1d23',
                    }}
                  >
                    <div
                      className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold"
                      style={{ background: '#1a1d23', color: '#f7f5f0' }}
                    >
                      {u.nombre
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((s) => s[0]?.toUpperCase())
                        .join('')}
                    </div>
                    <div className="text-left flex-1">
                      <div className="text-sm font-medium">{u.nombre}</div>
                      <div className="text-xs" style={{ color: '#6b6558' }}>
                        {u.nivel}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
              <button
                onClick={() => setMode('create')}
                className="w-full py-2.5 rounded-xl border text-sm flex items-center justify-center gap-2"
                style={{ borderColor: '#e6e1d4', color: '#6b6558' }}
              >
                <UserPlus size={14} /> Crear nuevo perfil
              </button>
            </>
          ) : (
            <>
              <label className="block mb-4">
                <span
                  className="text-xs block mb-1.5"
                  style={{ color: '#6b6558' }}
                >
                  Nombre completo
                </span>
                <input
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Dr. / Dra. ..."
                  className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
                  style={{ background: '#fff', borderColor: '#e6e1d4' }}
                />
              </label>
              <label className="block mb-5">
                <span
                  className="text-xs block mb-1.5"
                  style={{ color: '#6b6558' }}
                >
                  Nivel
                </span>
                <select
                  value={nivel}
                  onChange={(e) => setNivel(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
                  style={{ background: '#fff', borderColor: '#e6e1d4' }}
                >
                  {RESIDENT_LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </label>
              <button
                onClick={() => nombre.trim() && onCreate(nombre.trim(), nivel)}
                disabled={!nombre.trim()}
                className="w-full py-3 rounded-xl text-sm font-medium disabled:opacity-40"
                style={{ background: '#1a1d23', color: '#f7f5f0' }}
              >
                Continuar
              </button>
              {users.length > 0 && (
                <button
                  onClick={() => setMode('select')}
                  className="w-full py-2 mt-2 text-xs"
                  style={{ color: '#6b6558' }}
                >
                  ← Volver a perfiles existentes
                </button>
              )}
            </>
          )}
        </div>

        <p
          className="text-[11px] text-center mt-5 px-4"
          style={{ color: '#8a8275' }}
        >
          <AlertCircle size={11} className="inline mr-1 mb-0.5" />
          Sistema de perfiles del prototipo. La versión final tendrá login real
          con contraseña y servidor.
        </p>
      </div>
    </div>
  );
}

// ========== USER MENU ==========
function UserMenu({ user, users, open, onToggle, onSwitch, onLogout }) {
  const ini = user.nombre
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase())
    .join('');
  return (
    <div className="relative">
      <button
        onClick={onToggle}
        className="w-9 h-9 rounded-full flex items-center justify-center text-[11px] font-semibold ml-1"
        style={{ background: '#1a1d23', color: '#f7f5f0' }}
      >
        {ini}
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={onToggle} />
          <div
            className="absolute right-0 mt-2 w-64 rounded-xl border shadow-lg z-40 p-2"
            style={{ background: '#fff', borderColor: '#e6e1d4' }}
          >
            <div
              className="px-3 py-2 border-b mb-1"
              style={{ borderColor: '#f0ebe0' }}
            >
              <div className="text-sm font-medium" style={{ color: '#1a1d23' }}>
                {user.nombre}
              </div>
              <div className="text-xs" style={{ color: '#6b6558' }}>
                {user.nivel}
              </div>
            </div>
            {users.filter((u) => u.id !== user.id).length > 0 && (
              <>
                <div
                  className="text-[10px] uppercase tracking-wider px-3 py-1.5"
                  style={{ color: '#8a8275' }}
                >
                  Cambiar perfil
                </div>
                {users
                  .filter((u) => u.id !== user.id)
                  .map((u) => (
                    <button
                      key={u.id}
                      onClick={() => onSwitch(u.id)}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm hover:bg-stone-50"
                      style={{ color: '#1a1d23' }}
                    >
                      {u.nombre}{' '}
                      <span className="text-xs" style={{ color: '#6b6558' }}>
                        · {u.nivel}
                      </span>
                    </button>
                  ))}
              </>
            )}
            <button
              onClick={onLogout}
              className="w-full text-left px-3 py-2 rounded-lg text-sm flex items-center gap-2 hover:bg-stone-50 mt-1 border-t pt-2.5"
              style={{ color: '#9b1c2e', borderColor: '#f0ebe0' }}
            >
              <LogOut size={14} /> Cerrar sesión
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ========== NAV ==========
function NavBtn({ active, onClick, icon: Icon, label }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-2 rounded-full text-sm flex items-center gap-1.5 transition-colors"
      style={{
        background: active ? '#1a1d23' : 'transparent',
        color: active ? '#f7f5f0' : '#6b6558',
      }}
    >
      <Icon size={16} />
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}

// ========== LIST VIEW ==========
function ListView({
  patients,
  allCount,
  search,
  setSearch,
  filterType,
  setFilterType,
  filterStatus,
  setFilterStatus,
  filterLocation,
  setFilterLocation,
  filterMine,
  setFilterMine,
  currentUser,
  onSelect,
  onAdd,
  onExportFull,
  onExportCenso,
}) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  return (
    <div className="fade-up">
      <div className="mb-6">
        <h1
          className="serif text-4xl leading-tight"
          style={{ color: '#1a1d23' }}
        >
          Pacientes en seguimiento
        </h1>
        <p className="text-sm mt-1" style={{ color: '#6b6558' }}>
          {allCount === 0
            ? 'Aún no hay pacientes registrados.'
            : `${patients.length} de ${allCount} en la vista actual.`}
        </p>
      </div>

      <div
        className="flex items-center gap-2 px-4 py-2.5 rounded-xl mb-3 border"
        style={{ background: '#fff', borderColor: '#e6e1d4' }}
      >
        <Search size={18} style={{ color: '#6b6558' }} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar nombre, NSS, diagnóstico, cama, cirujano..."
          className="flex-1 bg-transparent outline-none text-sm"
        />
        {search && (
          <button onClick={() => setSearch('')}>
            <X size={16} style={{ color: '#6b6558' }} />
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 mb-2">
        <Chip
          active={filterStatus === 'activos'}
          onClick={() => setFilterStatus('activos')}
        >
          Activos
        </Chip>
        {Object.entries(STATUSES).map(([k, s]) => (
          <Chip
            key={k}
            active={filterStatus === k}
            onClick={() => setFilterStatus(k)}
            color={s.dot}
          >
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: filterStatus === k ? '#fff' : s.dot }}
            />
            {s.short}
          </Chip>
        ))}
        <Chip
          active={filterStatus === 'todos'}
          onClick={() => setFilterStatus('todos')}
        >
          Todos
        </Chip>
      </div>

      <button
        onClick={() => setShowAdvanced((v) => !v)}
        className="text-xs mb-3 flex items-center gap-1"
        style={{ color: '#6b6558' }}
      >
        <ChevronDown
          size={12}
          className={`transition-transform ${showAdvanced ? 'rotate-180' : ''}`}
        />
        Más filtros
      </button>

      {showAdvanced && (
        <div className="space-y-2 mb-4 fade-up">
          <div className="flex flex-wrap gap-2">
            <Chip
              active={filterType === 'todos'}
              onClick={() => setFilterType('todos')}
            >
              Todo tipo
            </Chip>
            {Object.entries(SURGERY_TYPES).map(([k, t]) => (
              <Chip
                key={k}
                active={filterType === k}
                onClick={() => setFilterType(k)}
                color={t.accent}
              >
                <t.Icon size={12} />
                {t.short}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip
              active={filterLocation === 'todas'}
              onClick={() => setFilterLocation('todas')}
            >
              Todas ubicaciones
            </Chip>
            {LOCATIONS.map((loc) => (
              <Chip
                key={loc}
                active={filterLocation === loc}
                onClick={() => setFilterLocation(loc)}
              >
                <MapPin size={11} />
                {loc}
              </Chip>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <Chip active={filterMine} onClick={() => setFilterMine((v) => !v)}>
              {filterMine ? '✓ ' : ''}Solo mis pacientes
            </Chip>
          </div>
        </div>
      )}

      {patients.length === 0 ? (
        <div
          className="rounded-2xl p-10 text-center border-2 border-dashed"
          style={{ borderColor: '#d9d3c4', color: '#6b6558' }}
        >
          {allCount === 0 ? (
            <>
              <ClipboardList size={32} className="mx-auto mb-3 opacity-50" />
              <p className="serif text-xl mb-1" style={{ color: '#1a1d23' }}>
                Empieza tu registro
              </p>
              <p className="text-sm mb-5">
                Agrega tu primer paciente al servicio.
              </p>
              <button
                onClick={onAdd}
                className="px-5 py-2.5 rounded-full text-sm inline-flex items-center gap-2"
                style={{ background: '#1a1d23', color: '#f7f5f0' }}
              >
                <Plus size={16} /> Nuevo paciente
              </button>
            </>
          ) : (
            <p className="text-sm">No hay resultados con esos filtros.</p>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {patients.map((p) => (
            <PatientCard
              key={p.id}
              patient={p}
              onClick={() => onSelect(p.id)}
            />
          ))}
        </div>
      )}

      {allCount > 0 && (
        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            onClick={onExportCenso}
            className="py-3 rounded-xl border text-sm flex items-center justify-center gap-2 transition-colors"
            style={{
              borderColor: '#e6e1d4',
              color: '#1a1d23',
              background: '#fff',
            }}
          >
            <FileSpreadsheet size={16} />
            Censo (Excel)
          </button>
          <button
            onClick={onExportFull}
            className="py-3 rounded-xl border text-sm flex items-center justify-center gap-2 transition-colors"
            style={{ borderColor: '#e6e1d4', color: '#6b6558' }}
          >
            <Download size={16} />
            Exportar todo
          </button>
        </div>
      )}
    </div>
  );
}

function Chip({ active, onClick, children, color }) {
  return (
    <button
      onClick={onClick}
      className="px-3 py-1.5 rounded-full text-xs flex items-center gap-1.5 border transition-all"
      style={{
        background: active ? color || '#1a1d23' : '#fff',
        color: active ? '#fff' : '#6b6558',
        borderColor: active ? color || '#1a1d23' : '#e6e1d4',
      }}
    >
      {children}
    </button>
  );
}

// ========== PATIENT CARD ==========
function PatientCard({ patient, onClick }) {
  const t = SURGERY_TYPES[patient.tipo] || SURGERY_TYPES.cardiaca;
  const s = STATUSES[patient.estado] || STATUSES.preoperatorio;
  const dias = daysBetween(patient.fechaIngreso, patient.fechaAlta);
  const pod =
    patient.fechaCirugia && patient.estado !== 'alta'
      ? daysBetween(patient.fechaCirugia, null)
      : null;

  return (
    <button
      onClick={onClick}
      className="w-full text-left rounded-2xl p-4 border transition-all hover:shadow-sm active:scale-[0.99]"
      style={{ background: '#fff', borderColor: '#e6e1d4' }}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ background: t.bg, color: t.accent }}
          >
            <t.Icon size={22} />
          </div>
          <div
            className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full border-2"
            style={{ background: s.dot, borderColor: '#fff' }}
          />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-0.5">
            <h3 className="font-medium truncate" style={{ color: '#1a1d23' }}>
              {patient.nombre}
            </h3>
            <span
              className="text-[10px] px-2 py-0.5 rounded-full flex-shrink-0 border"
              style={{ background: s.bg, color: s.text, borderColor: s.border }}
            >
              {s.short}
            </span>
          </div>
          <p className="text-xs truncate mb-1.5" style={{ color: '#6b6558' }}>
            {patient.diagnostico || 'Sin diagnóstico'}
          </p>
          <div
            className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]"
            style={{ color: '#8a8275' }}
          >
            {patient.ubicacion && patient.ubicacion !== 'Otro' && (
              <span className="font-medium" style={{ color: '#1a1d23' }}>
                <MapPin size={10} className="inline mr-0.5 mb-0.5" />
                {patient.ubicacion}
                {patient.cama ? `-${patient.cama}` : ''}
              </span>
            )}
            <span>NSS {patient.nss || '—'}</span>
            <span>{patient.edad}a</span>
            <span style={{ color: t.text }}>{t.short}</span>
            {pod !== null && (
              <span style={{ color: t.accent, fontWeight: 500 }}>
                POD {pod}
              </span>
            )}
            <span>{dias}d</span>
          </div>
        </div>
      </div>
    </button>
  );
}

// ========== FORM ==========
function PatientForm({ initial, onCancel, onSave }) {
  const [form, setForm] = useState(
    initial || {
      id: newId(),
      nombre: '',
      nss: '',
      edad: '',
      tipo: 'cardiaca',
      estado: 'preoperatorio',
      diagnostico: '',
      procedimiento: '',
      categoriaProcedimiento: '',
      ubicacion: 'Otro',
      cama: '',
      fechaIngreso: today(),
      fechaCirugia: '',
      fechaAlta: null,
      cirujano: '',
      residentes: '',
      riesgo: { tipo: '', valor: '', notas: '' },
      notas: '',
      imagenes: [],
      historial: [{ tipo: 'ingreso', fecha: today(), nota: 'Ingreso inicial' }],
    }
  );

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setRiesgo = (k, v) =>
    setForm((f) => ({ ...f, riesgo: { ...f.riesgo, [k]: v } }));

  const handleCirugiaChange = (v) => {
    setForm((f) => ({
      ...f,
      fechaCirugia: v,
      estado: v && f.estado === 'preoperatorio' ? 'postoperatorio' : f.estado,
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.nombre.trim()) {
      alert('El nombre del paciente es obligatorio.');
      return;
    }
    onSave({ ...form, edad: Number(form.edad) || 0 });
  };

  const procedureOptions = PROCEDURE_CATEGORIES[form.tipo] || [];

  return (
    <form onSubmit={submit} className="fade-up">
      <button
        type="button"
        onClick={onCancel}
        className="flex items-center gap-2 text-sm mb-4"
        style={{ color: '#6b6558' }}
      >
        <ArrowLeft size={16} /> Cancelar
      </button>

      <h1 className="serif text-3xl mb-6" style={{ color: '#1a1d23' }}>
        {initial ? 'Editar paciente' : 'Nuevo paciente'}
      </h1>

      <Section title="Tipo de cirugía">
        <div className="grid grid-cols-3 gap-2">
          {Object.entries(SURGERY_TYPES).map(([key, t]) => {
            const sel = form.tipo === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  set('tipo', key);
                  set('categoriaProcedimiento', '');
                }}
                className="p-3 rounded-xl border-2 flex flex-col items-center gap-1.5 transition-all"
                style={{
                  borderColor: sel ? t.accent : '#e6e1d4',
                  background: sel ? t.bg : '#fff',
                  color: sel ? t.text : '#6b6558',
                }}
              >
                <t.Icon size={26} />
                <span className="text-[11px] text-center leading-tight">
                  {t.short}
                </span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Estado actual">
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(STATUSES).map(([key, s]) => {
            const sel = form.estado === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => set('estado', key)}
                className="p-2.5 rounded-xl border-2 flex items-center gap-2 transition-all"
                style={{
                  borderColor: sel ? s.dot : '#e6e1d4',
                  background: sel ? s.bg : '#fff',
                  color: sel ? s.text : '#6b6558',
                }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ background: s.dot }}
                />
                <span className="text-xs font-medium">{s.label}</span>
              </button>
            );
          })}
        </div>
      </Section>

      <Section title="Datos del paciente">
        <Field label="Nombre completo *">
          <Input
            value={form.nombre}
            onChange={(v) => set('nombre', v)}
            placeholder="Apellido Apellido Nombre"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="NSS">
            <Input
              value={form.nss}
              onChange={(v) => set('nss', v)}
              placeholder="11 dígitos"
            />
          </Field>
          <Field label="Edad">
            <Input
              type="number"
              value={form.edad}
              onChange={(v) => set('edad', v)}
              placeholder="años"
            />
          </Field>
        </div>
      </Section>

      <Section title="Ubicación hospitalaria">
        <Field label="Servicio / Piso">
          <select
            value={form.ubicacion}
            onChange={(e) => set('ubicacion', e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
            style={{ background: '#fff', borderColor: '#e6e1d4' }}
          >
            {LOCATIONS.map((l) => (
              <option key={l} value={l}>
                {LOCATION_LABELS[l]}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Cama">
          <Input
            value={form.cama}
            onChange={(v) => set('cama', v)}
            placeholder="Ej. 12, 305-B"
          />
        </Field>
      </Section>

      <Section title="Diagnóstico y procedimiento">
        <Field label="Diagnóstico">
          <Textarea
            value={form.diagnostico}
            onChange={(v) => set('diagnostico', v)}
            placeholder="Ej. Estenosis aórtica severa sintomática"
          />
        </Field>
        <Field label="Categoría del procedimiento">
          <select
            value={form.categoriaProcedimiento}
            onChange={(e) => set('categoriaProcedimiento', e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
            style={{ background: '#fff', borderColor: '#e6e1d4' }}
          >
            <option value="">— Selecciona —</option>
            {procedureOptions.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Procedimiento específico (descripción libre)">
          <Textarea
            value={form.procedimiento}
            onChange={(v) => set('procedimiento', v)}
            placeholder="Ej. RVA mecánica + revascularización (LAD-mamaria izq)"
          />
        </Field>
      </Section>

      <Section title="Score de riesgo">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Tipo">
            <select
              value={form.riesgo?.tipo || ''}
              onChange={(e) => setRiesgo('tipo', e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
              style={{ background: '#fff', borderColor: '#e6e1d4' }}
            >
              <option value="">— No aplica —</option>
              {RISK_SCORE_TYPES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Valor (%)">
            <Input
              value={form.riesgo?.valor || ''}
              onChange={(v) => setRiesgo('valor', v)}
              placeholder="Ej. 2.45"
            />
          </Field>
        </div>
        {form.riesgo?.tipo && (
          <Field label="Notas del riesgo">
            <Input
              value={form.riesgo?.notas || ''}
              onChange={(v) => setRiesgo('notas', v)}
              placeholder="Variables relevantes, fecha de cálculo..."
            />
          </Field>
        )}
      </Section>

      <Section title="Fechas">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Día de ingreso">
            <Input
              type="date"
              value={form.fechaIngreso}
              onChange={(v) => set('fechaIngreso', v)}
            />
          </Field>
          <Field label="Día de cirugía">
            <Input
              type="date"
              value={form.fechaCirugia || ''}
              onChange={handleCirugiaChange}
            />
          </Field>
        </div>
        {form.fechaIngreso && (
          <p className="text-xs mt-1" style={{ color: '#6b6558' }}>
            Estancia actual: {daysBetween(form.fechaIngreso, form.fechaAlta)}{' '}
            días
            {form.fechaCirugia &&
              ` · POD ${daysBetween(form.fechaCirugia, null)}`}
          </p>
        )}
      </Section>

      <Section title="Equipo quirúrgico">
        <Field label="Cirujano a cargo">
          <Input
            value={form.cirujano}
            onChange={(v) => set('cirujano', v)}
            placeholder="Dr. / Dra."
          />
        </Field>
        <Field label="Residentes quirúrgicos">
          <Input
            value={form.residentes}
            onChange={(v) => set('residentes', v)}
            placeholder="Separa con comas"
          />
        </Field>
      </Section>

      <Section title="Notas adicionales">
        <Textarea
          value={form.notas}
          onChange={(v) => set('notas', v)}
          placeholder="Comorbilidades, evolución, pendientes..."
          rows={4}
        />
      </Section>

      <div className="flex gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 py-3 rounded-xl border text-sm"
          style={{ borderColor: '#e6e1d4', color: '#6b6558' }}
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="flex-[2] py-3 rounded-xl text-sm font-medium"
          style={{ background: '#1a1d23', color: '#f7f5f0' }}
        >
          {initial ? 'Guardar cambios' : 'Registrar paciente'}
        </button>
      </div>
    </form>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-5">
      <h2
        className="text-[11px] uppercase tracking-widest mb-2.5"
        style={{ color: '#8a8275' }}
      >
        {title}
      </h2>
      <div className="space-y-3">{children}</div>
    </div>
  );
}
function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs block mb-1" style={{ color: '#6b6558' }}>
        {label}
      </span>
      {children}
    </label>
  );
}
function Input({ value, onChange, ...props }) {
  return (
    <input
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:border-gray-800 transition-colors"
      style={{ background: '#fff', borderColor: '#e6e1d4', color: '#1a1d23' }}
      {...props}
    />
  );
}
function Textarea({ value, onChange, rows = 2, ...props }) {
  return (
    <textarea
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none focus:border-gray-800 transition-colors resize-none"
      style={{ background: '#fff', borderColor: '#e6e1d4', color: '#1a1d23' }}
      {...props}
    />
  );
}

// ========== DETAIL VIEW ==========
function DetailView({
  patient,
  users,
  onBack,
  onEdit,
  onDischarge,
  onReadmit,
  onDelete,
  onAddImage,
  onRemoveImage,
  onChangeStatus,
}) {
  const t = SURGERY_TYPES[patient.tipo] || SURGERY_TYPES.cardiaca;
  const s = STATUSES[patient.estado] || STATUSES.preoperatorio;
  const dias = daysBetween(patient.fechaIngreso, patient.fechaAlta);
  const pod = patient.fechaCirugia
    ? daysBetween(patient.fechaCirugia, patient.fechaAlta)
    : null;
  const [imagePreview, setImagePreview] = useState(null);
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const creator = users.find((u) => u.id === patient.createdBy);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      alert('Imagen muy grande (máx 2 MB en este prototipo).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (ev) =>
      onAddImage({
        id: newId('img'),
        name: file.name,
        type: file.type,
        dataUrl: ev.target.result,
        addedAt: today(),
      });
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="fade-up">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm mb-4"
        style={{ color: '#6b6558' }}
      >
        <ArrowLeft size={16} /> Volver
      </button>

      <div
        className="rounded-2xl p-6 mb-5 border"
        style={{ background: t.bg, borderColor: t.soft }}
      >
        <div className="flex items-start gap-4 mb-4">
          <div
            className="w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0"
            style={{ background: '#fff', color: t.accent }}
          >
            <t.Icon size={32} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span
                className="text-[10px] uppercase tracking-widest"
                style={{ color: t.text }}
              >
                {t.label}
              </span>
              <button
                onClick={() => setShowStatusMenu((v) => !v)}
                className="text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1"
                style={{
                  background: s.bg,
                  color: s.text,
                  borderColor: s.border,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full"
                  style={{ background: s.dot }}
                />
                {s.label}
                <ChevronDown size={10} />
              </button>
            </div>
            <h1
              className="serif text-3xl leading-tight"
              style={{ color: '#1a1d23' }}
            >
              {patient.nombre}
            </h1>
            <p className="text-sm mt-1" style={{ color: t.text }}>
              {patient.edad} años · NSS {patient.nss || '—'}
              {patient.ubicacion !== 'Otro' && (
                <>
                  {' '}
                  · {patient.ubicacion}
                  {patient.cama ? `-${patient.cama}` : ''}
                </>
              )}
            </p>
          </div>
        </div>

        <div
          className="grid grid-cols-3 gap-2 pt-4 border-t"
          style={{ borderColor: t.soft }}
        >
          <Metric label="Estancia" value={`${dias}d`} accent={t.text} />
          <Metric
            label="POD"
            value={pod !== null ? pod : '—'}
            accent={t.text}
          />
          <Metric
            label="Riesgo"
            value={patient.riesgo?.valor ? `${patient.riesgo.valor}%` : '—'}
            accent={t.text}
            sub={patient.riesgo?.tipo}
          />
        </div>

        {showStatusMenu && (
          <div
            className="mt-3 p-2 rounded-xl border"
            style={{ background: '#fff', borderColor: t.soft }}
          >
            <div
              className="text-[10px] uppercase tracking-wider px-2 py-1"
              style={{ color: '#8a8275' }}
            >
              Cambiar estado
            </div>
            {Object.entries(STATUSES).map(([key, st]) => (
              <button
                key={key}
                onClick={() => {
                  onChangeStatus(key);
                  setShowStatusMenu(false);
                }}
                disabled={key === patient.estado}
                className="w-full text-left px-2 py-1.5 rounded-lg text-sm flex items-center gap-2 hover:bg-stone-50 disabled:opacity-40"
              >
                <span
                  className="w-2 h-2 rounded-full"
                  style={{ background: st.dot }}
                />
                <span style={{ color: '#1a1d23' }}>{st.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-2 mb-5">
        <button
          onClick={onEdit}
          className="flex-1 py-2.5 rounded-xl border text-sm flex items-center justify-center gap-1.5"
          style={{
            borderColor: '#e6e1d4',
            background: '#fff',
            color: '#1a1d23',
          }}
        >
          <Edit3 size={14} /> Editar
        </button>
        {patient.estado !== 'alta' ? (
          <button
            onClick={onDischarge}
            className="flex-1 py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
            style={{ background: '#1a1d23', color: '#f7f5f0' }}
          >
            <CheckCircle2 size={14} /> Dar de alta
          </button>
        ) : (
          <button
            onClick={onReadmit}
            className="flex-1 py-2.5 rounded-xl text-sm flex items-center justify-center gap-1.5"
            style={{ background: '#1a1d23', color: '#f7f5f0' }}
          >
            <RotateCcw size={14} /> Reingresar
          </button>
        )}
      </div>

      <DetailBlock icon={ClipboardList} title="Diagnóstico">
        {patient.diagnostico || (
          <em style={{ color: '#8a8275' }}>Sin información</em>
        )}
      </DetailBlock>
      {patient.categoriaProcedimiento && (
        <DetailBlock icon={Activity} title="Categoría" compact>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: t.accent }}
            />
            {patient.categoriaProcedimiento}
          </span>
        </DetailBlock>
      )}
      <DetailBlock icon={Activity} title="Procedimiento">
        {patient.procedimiento || (
          <em style={{ color: '#8a8275' }}>Sin información</em>
        )}
      </DetailBlock>

      {(patient.riesgo?.tipo || patient.riesgo?.valor) && (
        <DetailBlock icon={TrendingUp} title="Score de riesgo">
          <div className="flex items-baseline gap-2">
            <span className="serif text-2xl" style={{ color: t.accent }}>
              {patient.riesgo.valor || '—'}
              {patient.riesgo.valor && '%'}
            </span>
            <span className="text-xs" style={{ color: '#6b6558' }}>
              {patient.riesgo.tipo}
            </span>
          </div>
          {patient.riesgo.notas && (
            <p className="text-xs mt-1" style={{ color: '#6b6558' }}>
              {patient.riesgo.notas}
            </p>
          )}
        </DetailBlock>
      )}

      {patient.ubicacion !== 'Otro' && (
        <DetailBlock icon={Bed} title="Ubicación" compact>
          {LOCATION_LABELS[patient.ubicacion]}
          {patient.cama ? ` · Cama ${patient.cama}` : ''}
        </DetailBlock>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
        <DetailBlock icon={Calendar} title="Ingreso" compact>
          {fmtDate(patient.fechaIngreso)}
        </DetailBlock>
        <DetailBlock icon={Calendar} title="Cirugía" compact>
          {fmtDate(patient.fechaCirugia)}
        </DetailBlock>
        {patient.fechaAlta && (
          <DetailBlock icon={Calendar} title="Alta" compact>
            {fmtDate(patient.fechaAlta)}
          </DetailBlock>
        )}
      </div>

      <DetailBlock icon={Stethoscope} title="Cirujano a cargo">
        {patient.cirujano || (
          <em style={{ color: '#8a8275' }}>Sin información</em>
        )}
      </DetailBlock>
      <DetailBlock icon={User} title="Residentes quirúrgicos">
        {patient.residentes || (
          <em style={{ color: '#8a8275' }}>Sin información</em>
        )}
      </DetailBlock>

      {patient.notas && (
        <DetailBlock icon={FileText} title="Notas">
          <span className="whitespace-pre-wrap">{patient.notas}</span>
        </DetailBlock>
      )}

      <div
        className="rounded-2xl p-5 mb-3 border"
        style={{ background: '#fff', borderColor: '#e6e1d4' }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <ImageIcon size={16} style={{ color: '#6b6558' }} />
            <h3 className="text-sm font-medium" style={{ color: '#1a1d23' }}>
              Estudios de imagen
            </h3>
            <span className="text-xs" style={{ color: '#8a8275' }}>
              ({(patient.imagenes || []).length})
            </span>
          </div>
          <label
            className="text-xs px-3 py-1.5 rounded-full cursor-pointer flex items-center gap-1"
            style={{ background: '#1a1d23', color: '#f7f5f0' }}
          >
            <Plus size={12} /> Adjuntar
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              className="hidden"
            />
          </label>
        </div>
        {(patient.imagenes || []).length === 0 ? (
          <p className="text-xs text-center py-6" style={{ color: '#8a8275' }}>
            No hay estudios adjuntos.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {patient.imagenes.map((img) => (
              <div key={img.id} className="relative group">
                <button
                  onClick={() => setImagePreview(img)}
                  className="block w-full aspect-square rounded-lg overflow-hidden border"
                  style={{ borderColor: '#e6e1d4' }}
                >
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <button
                  onClick={() => onRemoveImage(img.id)}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: '#1a1d23', color: '#fff' }}
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {patient.historial?.length > 0 && (
        <div
          className="rounded-2xl p-5 mb-3 border"
          style={{ background: '#fff', borderColor: '#e6e1d4' }}
        >
          <div className="flex items-center gap-2 mb-3">
            <Clock size={16} style={{ color: '#6b6558' }} />
            <h3 className="text-sm font-medium" style={{ color: '#1a1d23' }}>
              Historial
            </h3>
          </div>
          <ul className="space-y-2">
            {patient.historial
              .slice()
              .reverse()
              .map((h, i) => (
                <li key={i} className="flex items-start gap-3 text-xs">
                  <span
                    className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0"
                    style={{ background: t.accent }}
                  />
                  <div>
                    <span className="font-medium" style={{ color: '#1a1d23' }}>
                      {h.nota}
                    </span>
                    <span className="ml-2" style={{ color: '#8a8275' }}>
                      {fmtDate(h.fecha)}
                    </span>
                  </div>
                </li>
              ))}
          </ul>
        </div>
      )}

      {creator && (
        <p
          className="text-[10px] text-center mt-3"
          style={{ color: '#8a8275' }}
        >
          Registrado por {creator.nombre} ({creator.nivel})
        </p>
      )}

      <button
        onClick={onDelete}
        className="w-full py-2.5 mt-2 rounded-xl text-xs flex items-center justify-center gap-1.5"
        style={{ color: '#9b1c2e', background: 'transparent' }}
      >
        <Trash2 size={12} /> Eliminar paciente del registro
      </button>

      {imagePreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(26, 29, 35, 0.92)' }}
          onClick={() => setImagePreview(null)}
        >
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center"
            style={{ background: '#fff' }}
          >
            <X size={20} />
          </button>
          <img
            src={imagePreview.dataUrl}
            alt={imagePreview.name}
            className="max-w-full max-h-full rounded-lg"
          />
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, accent, sub }) {
  return (
    <div>
      <div
        className="text-[10px] uppercase tracking-wider mb-0.5"
        style={{ color: accent, opacity: 0.7 }}
      >
        {label}
      </div>
      <div className="serif text-2xl leading-none" style={{ color: accent }}>
        {value}
      </div>
      {sub && (
        <div
          className="text-[10px] mt-0.5"
          style={{ color: accent, opacity: 0.7 }}
        >
          {sub}
        </div>
      )}
    </div>
  );
}

function DetailBlock({ icon: Icon, title, children, compact }) {
  return (
    <div
      className={`rounded-2xl border mb-3 ${compact ? 'p-4' : 'p-5'}`}
      style={{ background: '#fff', borderColor: '#e6e1d4' }}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <Icon size={14} style={{ color: '#8a8275' }} />
        <span
          className="text-[11px] uppercase tracking-widest"
          style={{ color: '#8a8275' }}
        >
          {title}
        </span>
      </div>
      <div className="text-sm" style={{ color: '#1a1d23' }}>
        {children}
      </div>
    </div>
  );
}

// ========== CENSO MODAL ==========
function CensoModal({ onClose, onExport, previewCount }) {
  const [period, setPeriod] = useState('hoy');
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [tipo, setTipo] = useState('todos');
  const [categoria, setCategoria] = useState('');
  const [diagnostico, setDiagnostico] = useState('');
  const [includeAltas, setIncludeAltas] = useState(false);

  const filters = {
    period,
    from,
    to,
    tipo,
    categoria,
    diagnostico,
    includeAltas,
  };
  const count = previewCount(filters);

  // Reset categoría cuando cambia tipo
  useEffect(() => {
    setCategoria('');
  }, [tipo]);

  const categoryOptions =
    tipo === 'todos'
      ? Object.values(PROCEDURE_CATEGORIES).flat()
      : PROCEDURE_CATEGORIES[tipo] || [];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ background: 'rgba(26, 29, 35, 0.6)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl sm:rounded-2xl border max-h-[92vh] overflow-y-auto slide-in"
        style={{ background: '#f7f5f0', borderColor: '#e6e1d4' }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="sticky top-0 px-5 py-4 border-b flex items-center justify-between"
          style={{ background: '#f7f5f0', borderColor: '#e6e1d4' }}
        >
          <div>
            <h2
              className="serif text-2xl leading-tight"
              style={{ color: '#1a1d23' }}
            >
              Exportar censo
            </h2>
            <p className="text-xs" style={{ color: '#6b6558' }}>
              Configura los filtros
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center"
            style={{ background: '#fff', border: '1px solid #e6e1d4' }}
          >
            <X size={16} style={{ color: '#6b6558' }} />
          </button>
        </div>

        <div className="p-5 space-y-5">
          {/* Periodo */}
          <div>
            <h3
              className="text-[11px] uppercase tracking-widest mb-2"
              style={{ color: '#8a8275' }}
            >
              Periodo
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['hoy', '24 horas', 'Activos hoy'],
                ['semana', 'Última semana', '7 días'],
                ['mes', 'Último mes', '30 días'],
                ['custom', 'Rango...', 'Personalizado'],
              ].map(([k, lbl, sub]) => (
                <button
                  key={k}
                  onClick={() => setPeriod(k)}
                  className="p-2.5 rounded-xl border-2 text-left transition-all"
                  style={{
                    borderColor: period === k ? '#1a1d23' : '#e6e1d4',
                    background: period === k ? '#1a1d23' : '#fff',
                    color: period === k ? '#f7f5f0' : '#1a1d23',
                  }}
                >
                  <div className="text-sm font-medium">{lbl}</div>
                  <div className="text-[10px] opacity-70">{sub}</div>
                </button>
              ))}
            </div>
            {period === 'custom' && (
              <div className="grid grid-cols-2 gap-2 mt-3">
                <label className="block">
                  <span
                    className="text-xs block mb-1"
                    style={{ color: '#6b6558' }}
                  >
                    Desde
                  </span>
                  <input
                    type="date"
                    value={from}
                    onChange={(e) => setFrom(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                    style={{ background: '#fff', borderColor: '#e6e1d4' }}
                  />
                </label>
                <label className="block">
                  <span
                    className="text-xs block mb-1"
                    style={{ color: '#6b6558' }}
                  >
                    Hasta
                  </span>
                  <input
                    type="date"
                    value={to}
                    onChange={(e) => setTo(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border text-sm outline-none"
                    style={{ background: '#fff', borderColor: '#e6e1d4' }}
                  />
                </label>
              </div>
            )}
          </div>

          {/* Tipo de cirugía */}
          <div>
            <h3
              className="text-[11px] uppercase tracking-widest mb-2"
              style={{ color: '#8a8275' }}
            >
              Tipo de cirugía
            </h3>
            <div className="flex flex-wrap gap-2">
              <Chip active={tipo === 'todos'} onClick={() => setTipo('todos')}>
                Todos
              </Chip>
              {Object.entries(SURGERY_TYPES).map(([k, t]) => (
                <Chip
                  key={k}
                  active={tipo === k}
                  onClick={() => setTipo(k)}
                  color={t.accent}
                >
                  <t.Icon size={12} />
                  {t.short}
                </Chip>
              ))}
            </div>
          </div>

          {/* Categoría */}
          <div>
            <h3
              className="text-[11px] uppercase tracking-widest mb-2"
              style={{ color: '#8a8275' }}
            >
              Categoría de procedimiento (opcional)
            </h3>
            <select
              value={categoria}
              onChange={(e) => setCategoria(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
              style={{ background: '#fff', borderColor: '#e6e1d4' }}
            >
              <option value="">— Todas las categorías —</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Diagnóstico */}
          <div>
            <h3
              className="text-[11px] uppercase tracking-widest mb-2"
              style={{ color: '#8a8275' }}
            >
              Filtro por diagnóstico (opcional)
            </h3>
            <input
              type="text"
              value={diagnostico}
              onChange={(e) => setDiagnostico(e.target.value)}
              placeholder="Ej. estenosis, neoplasia, ..."
              className="w-full px-3 py-2.5 rounded-lg border text-sm outline-none"
              style={{ background: '#fff', borderColor: '#e6e1d4' }}
            />
          </div>

          {/* Incluir egresados */}
          {period !== 'hoy' && (
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={includeAltas}
                onChange={(e) => setIncludeAltas(e.target.checked)}
                className="w-4 h-4 rounded"
              />
              <span className="text-sm" style={{ color: '#1a1d23' }}>
                Incluir pacientes ya egresados del periodo
              </span>
            </label>
          )}

          {/* Preview */}
          <div
            className="rounded-xl p-4 border-2 border-dashed text-center"
            style={{ borderColor: '#d9d3c4' }}
          >
            <div
              className="serif text-3xl leading-none mb-1"
              style={{ color: '#1a1d23' }}
            >
              {count}
            </div>
            <div className="text-xs" style={{ color: '#6b6558' }}>
              {count === 1 ? 'paciente coincide' : 'pacientes coinciden'} con
              los filtros
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="sticky bottom-0 p-5 border-t flex gap-2"
          style={{ background: '#f7f5f0', borderColor: '#e6e1d4' }}
        >
          <button
            onClick={onClose}
            className="flex-1 py-3 rounded-xl border text-sm"
            style={{
              borderColor: '#e6e1d4',
              color: '#6b6558',
              background: '#fff',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={() => onExport(filters)}
            disabled={count === 0}
            className="flex-[2] py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-40"
            style={{ background: '#1a1d23', color: '#f7f5f0' }}
          >
            <FileSpreadsheet size={16} /> Exportar a Excel
          </button>
        </div>
      </div>
    </div>
  );
}

// ========== STATS VIEW ==========
function StatsView({ patients, onExportCenso }) {
  const [period, setPeriod] = useState('mes');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');

  const { from, to, label } = useMemo(() => {
    const now = new Date(),
      y = now.getFullYear(),
      m = now.getMonth();
    if (period === 'mes')
      return {
        from: new Date(y, m, 1).toISOString().slice(0, 10),
        to: today(),
        label: fmtMonth(today()),
      };
    if (period === 'trimestre') {
      const q = Math.floor(m / 3);
      return {
        from: new Date(y, q * 3, 1).toISOString().slice(0, 10),
        to: today(),
        label: `Q${q + 1} ${y}`,
      };
    }
    if (period === 'anio')
      return {
        from: new Date(y, 0, 1).toISOString().slice(0, 10),
        to: today(),
        label: `${y}`,
      };
    if (period === 'todo')
      return { from: '0000-01-01', to: '9999-12-31', label: 'Todo el tiempo' };
    return {
      from: customFrom || '0000-01-01',
      to: customTo || '9999-12-31',
      label: 'Rango personalizado',
    };
  }, [period, customFrom, customTo]);

  const inRange = (iso) => iso && iso >= from && iso <= to;

  const stats = useMemo(() => {
    const inP = patients.filter((p) => inRange(p.fechaIngreso));
    const operados = patients.filter((p) => inRange(p.fechaCirugia));
    const byType = { cardiaca: 0, torax: 0, trasplante: 0 };
    const byStatus = {
      preoperatorio: 0,
      postoperatorio: 0,
      alta: 0,
      reingreso: 0,
    };
    const byCategory = {};
    const bySurgeon = {};
    const riskByType = {};
    let totalEstancia = 0;

    inP.forEach((p) => {
      byType[p.tipo] = (byType[p.tipo] || 0) + 1;
      byStatus[p.estado] = (byStatus[p.estado] || 0) + 1;
      totalEstancia += daysBetween(p.fechaIngreso, p.fechaAlta);

      // Score de riesgo (estadística)
      if (p.riesgo?.tipo && p.riesgo?.valor) {
        const v = parseFloat(p.riesgo.valor);
        if (!isNaN(v)) {
          if (!riskByType[p.riesgo.tipo]) {
            riskByType[p.riesgo.tipo] = {
              count: 0,
              sum: 0,
              min: Infinity,
              max: -Infinity,
              values: [],
            };
          }
          const r = riskByType[p.riesgo.tipo];
          r.count++;
          r.sum += v;
          r.min = Math.min(r.min, v);
          r.max = Math.max(r.max, v);
          r.values.push(v);
        }
      }
    });

    // Calcular promedios y distribución de riesgo
    Object.values(riskByType).forEach((r) => {
      r.avg = r.sum / r.count;
      r.bajo = r.values.filter((v) => v < 2).length;
      r.medio = r.values.filter((v) => v >= 2 && v < 5).length;
      r.alto = r.values.filter((v) => v >= 5).length;
    });

    operados.forEach((p) => {
      const cat = p.categoriaProcedimiento || 'Sin categoría';
      byCategory[cat] = (byCategory[cat] || 0) + 1;
      if (p.cirujano) bySurgeon[p.cirujano] = (bySurgeon[p.cirujano] || 0) + 1;
    });

    return {
      totalIngresos: inP.length,
      totalOperados: operados.length,
      byType,
      byStatus,
      byCategory,
      bySurgeon,
      riskByType,
      promedioEstancia: inP.length ? Math.round(totalEstancia / inP.length) : 0,
    };
  }, [patients, from, to]);

  const exportBitacora = () => {
    const operados = patients.filter((p) => inRange(p.fechaCirugia));
    const headers = [
      'Fecha cirugía',
      'Paciente',
      'Edad',
      'NSS',
      'Tipo',
      'Categoría',
      'Diagnóstico',
      'Procedimiento',
      'Cirujano',
      'Residentes',
      'Riesgo',
    ];
    const rows = operados
      .sort((a, b) =>
        (a.fechaCirugia || '').localeCompare(b.fechaCirugia || '')
      )
      .map((p) => [
        p.fechaCirugia,
        p.nombre,
        p.edad,
        p.nss,
        SURGERY_TYPES[p.tipo]?.label || '',
        p.categoriaProcedimiento || '',
        p.diagnostico,
        p.procedimiento,
        p.cirujano,
        p.residentes,
        p.riesgo?.valor ? `${p.riesgo.tipo} ${p.riesgo.valor}%` : '',
      ]);
    const csv = [headers, ...rows]
      .map((r) =>
        r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')
      )
      .join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Bitacora_${label.replace(/\s/g, '_')}_${today()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sortedCategories = Object.entries(stats.byCategory).sort(
    (a, b) => b[1] - a[1]
  );
  const sortedSurgeons = Object.entries(stats.bySurgeon)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  return (
    <div className="fade-up">
      <h1 className="serif text-4xl mb-1" style={{ color: '#1a1d23' }}>
        Estadísticas del servicio
      </h1>
      <p className="text-sm mb-5" style={{ color: '#6b6558' }}>
        Periodo: {label}
      </p>

      <div className="flex flex-wrap gap-2 mb-3">
        {[
          ['mes', 'Este mes'],
          ['trimestre', 'Trimestre'],
          ['anio', 'Este año'],
          ['todo', 'Todo'],
          ['custom', 'Rango...'],
        ].map(([k, lbl]) => (
          <Chip key={k} active={period === k} onClick={() => setPeriod(k)}>
            {lbl}
          </Chip>
        ))}
      </div>
      {period === 'custom' && (
        <div className="grid grid-cols-2 gap-3 mb-4">
          <Field label="Desde">
            <Input type="date" value={customFrom} onChange={setCustomFrom} />
          </Field>
          <Field label="Hasta">
            <Input type="date" value={customTo} onChange={setCustomTo} />
          </Field>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 mb-5">
        <StatCard label="Ingresos en periodo" value={stats.totalIngresos} />
        <StatCard label="Cirugías realizadas" value={stats.totalOperados} />
        <StatCard
          label="Promedio estancia"
          value={`${stats.promedioEstancia}d`}
        />
        <StatCard
          label="Activos hoy"
          value={patients.filter((p) => p.estado !== 'alta').length}
        />
      </div>

      <h2
        className="text-[11px] uppercase tracking-widest mb-3 mt-7"
        style={{ color: '#8a8275' }}
      >
        Distribución por estado
      </h2>
      <div
        className="rounded-2xl p-4 border mb-5"
        style={{ background: '#fff', borderColor: '#e6e1d4' }}
      >
        <div className="grid grid-cols-4 gap-2">
          {Object.entries(STATUSES).map(([k, st]) => (
            <div key={k} className="text-center">
              <div
                className="serif text-2xl leading-none"
                style={{ color: st.dot }}
              >
                {stats.byStatus[k] || 0}
              </div>
              <div
                className="text-[10px] uppercase tracking-wide mt-1"
                style={{ color: '#6b6558' }}
              >
                {st.short}
              </div>
            </div>
          ))}
        </div>
      </div>

      <h2
        className="text-[11px] uppercase tracking-widest mb-3"
        style={{ color: '#8a8275' }}
      >
        Por tipo de cirugía
      </h2>
      <div className="space-y-2.5 mb-5">
        {Object.entries(SURGERY_TYPES).map(([key, t]) => {
          const count = stats.byType[key] || 0;
          const pct = stats.totalIngresos
            ? (count / stats.totalIngresos) * 100
            : 0;
          return (
            <div
              key={key}
              className="rounded-2xl p-4 border"
              style={{ background: '#fff', borderColor: '#e6e1d4' }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center"
                    style={{ background: t.bg, color: t.accent }}
                  >
                    <t.Icon size={18} />
                  </div>
                  <span className="text-sm" style={{ color: '#1a1d23' }}>
                    {t.label}
                  </span>
                </div>
                <span className="serif text-2xl" style={{ color: t.accent }}>
                  {count}
                </span>
              </div>
              <div
                className="h-1.5 rounded-full overflow-hidden"
                style={{ background: '#f0ebe0' }}
              >
                <div
                  className="h-full rounded-full transition-all"
                  style={{ width: `${pct}%`, background: t.accent }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {sortedCategories.length > 0 && (
        <>
          <h2
            className="text-[11px] uppercase tracking-widest mb-3"
            style={{ color: '#8a8275' }}
          >
            Procedimientos realizados
          </h2>
          <div
            className="rounded-2xl border mb-5 overflow-hidden"
            style={{ background: '#fff', borderColor: '#e6e1d4' }}
          >
            {sortedCategories.map(([cat, count], i) => {
              const pct = stats.totalOperados
                ? (count / stats.totalOperados) * 100
                : 0;
              return (
                <div
                  key={cat}
                  className={`p-3 flex items-center gap-3 ${
                    i > 0 ? 'border-t' : ''
                  }`}
                  style={{ borderColor: '#f0ebe0' }}
                >
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-sm truncate"
                      style={{ color: '#1a1d23' }}
                    >
                      {cat}
                    </div>
                    <div
                      className="h-1 rounded-full overflow-hidden mt-1.5"
                      style={{ background: '#f0ebe0' }}
                    >
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, background: '#1a1d23' }}
                      />
                    </div>
                  </div>
                  <span
                    className="serif text-xl flex-shrink-0"
                    style={{ color: '#1a1d23' }}
                  >
                    {count}
                  </span>
                </div>
              );
            })}
          </div>
        </>
      )}

      {sortedSurgeons.length > 0 && (
        <>
          <h2
            className="text-[11px] uppercase tracking-widest mb-3"
            style={{ color: '#8a8275' }}
          >
            Cirujanos más activos
          </h2>
          <div
            className="rounded-2xl border mb-5 overflow-hidden"
            style={{ background: '#fff', borderColor: '#e6e1d4' }}
          >
            {sortedSurgeons.map(([name, count], i) => (
              <div
                key={name}
                className={`p-3 flex items-center justify-between ${
                  i > 0 ? 'border-t' : ''
                }`}
                style={{ borderColor: '#f0ebe0' }}
              >
                <span className="text-sm" style={{ color: '#1a1d23' }}>
                  {name}
                </span>
                <span className="text-sm" style={{ color: '#6b6558' }}>
                  {count} cirugía{count !== 1 && 's'}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {Object.keys(stats.riskByType).length > 0 && (
        <>
          <h2
            className="text-[11px] uppercase tracking-widest mb-3"
            style={{ color: '#8a8275' }}
          >
            Score de riesgo
          </h2>
          <div className="space-y-2.5 mb-5">
            {Object.entries(stats.riskByType).map(([tipo, data]) => (
              <div
                key={tipo}
                className="rounded-2xl p-4 border"
                style={{ background: '#fff', borderColor: '#e6e1d4' }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div
                      className="text-sm font-medium"
                      style={{ color: '#1a1d23' }}
                    >
                      {tipo}
                    </div>
                    <div className="text-xs" style={{ color: '#6b6558' }}>
                      n = {data.count} paciente{data.count !== 1 && 's'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="serif text-3xl leading-none"
                      style={{ color: '#1a1d23' }}
                    >
                      {data.avg.toFixed(2)}%
                    </div>
                    <div
                      className="text-[10px] uppercase tracking-wider mt-1"
                      style={{ color: '#8a8275' }}
                    >
                      Promedio
                    </div>
                  </div>
                </div>
                <div
                  className="grid grid-cols-3 gap-2 text-center pt-3 border-t"
                  style={{ borderColor: '#f0ebe0' }}
                >
                  <div>
                    <div
                      className="serif text-xl leading-none"
                      style={{ color: '#16a34a' }}
                    >
                      {data.bajo}
                    </div>
                    <div
                      className="text-[10px] mt-1"
                      style={{ color: '#6b6558' }}
                    >
                      Bajo &lt;2%
                    </div>
                  </div>
                  <div>
                    <div
                      className="serif text-xl leading-none"
                      style={{ color: '#ea580c' }}
                    >
                      {data.medio}
                    </div>
                    <div
                      className="text-[10px] mt-1"
                      style={{ color: '#6b6558' }}
                    >
                      Medio 2–5%
                    </div>
                  </div>
                  <div>
                    <div
                      className="serif text-xl leading-none"
                      style={{ color: '#dc2626' }}
                    >
                      {data.alto}
                    </div>
                    <div
                      className="text-[10px] mt-1"
                      style={{ color: '#6b6558' }}
                    >
                      Alto ≥5%
                    </div>
                  </div>
                </div>
                <div
                  className="text-[10px] mt-2.5 text-center"
                  style={{ color: '#8a8275' }}
                >
                  Rango: {data.min.toFixed(2)}% – {data.max.toFixed(2)}%
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="grid grid-cols-2 gap-2 mt-6">
        <button
          onClick={exportBitacora}
          className="py-3 rounded-xl text-sm flex items-center justify-center gap-2"
          style={{ background: '#1a1d23', color: '#f7f5f0' }}
        >
          <FileText size={16} /> Bitácora del periodo
        </button>
        <button
          onClick={onExportCenso}
          className="py-3 rounded-xl border text-sm flex items-center justify-center gap-2"
          style={{
            borderColor: '#e6e1d4',
            color: '#1a1d23',
            background: '#fff',
          }}
        >
          <FileSpreadsheet size={16} /> Censo
        </button>
      </div>

      {patients.length === 0 && (
        <div
          className="mt-6 rounded-2xl p-6 text-center border-2 border-dashed"
          style={{ borderColor: '#d9d3c4', color: '#6b6558' }}
        >
          <AlertCircle size={24} className="mx-auto mb-2 opacity-50" />
          <p className="text-sm">
            Agrega pacientes para ver estadísticas reales.
          </p>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }) {
  return (
    <div
      className="rounded-2xl p-4 border"
      style={{ background: '#fff', borderColor: '#e6e1d4' }}
    >
      <div
        className="text-[10px] uppercase tracking-widest mb-1"
        style={{ color: '#8a8275' }}
      >
        {label}
      </div>
      <div className="serif text-3xl leading-none" style={{ color: '#1a1d23' }}>
        {value}
      </div>
    </div>
  );
}
