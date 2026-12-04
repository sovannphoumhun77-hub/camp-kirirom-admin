import { useEffect, useState } from 'react';
import {
  BedDouble,
  CalendarCheck,
  Camera,
  ClipboardList,
  DollarSign,
  Edit3,
  Layers,
  LayoutDashboard,
  Plus,
  Receipt,
  RefreshCw,
  UserPlus,
  Users,
} from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';
import { DonutPieChart, RevenueLineChart } from '../components/Charts';
import {
  adminService,
  auditService,
  mediaService,
  paymentService,
  reservationService,
  roomService,
} from '../services';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('overview');
  const [rooms, setRooms] = useState([]);
  const [roomTypes, setRoomTypes] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [payments, setPayments] = useState([]);
  const [users, setUsers] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [newRoom, setNewRoom] = useState({ roomTypeId: '', roomNumber: '', floorNumber: 1 });
  const [newType, setNewType] = useState({ typeName: '', description: '', baseRate: '', maxOccupancy: 2 });
  const [editingRoom, setEditingRoom] = useState(null);
  const [editingType, setEditingType] = useState(null);
  const [newStaff, setNewStaff] = useState({
    username: '',
    email: '',
    password: '',
    fullName: '',
    position: 'Receptionist',
    phone: '',
    role: 'RECEPTIONIST',
  });

  const loadAll = async () => {
    setError('');
    try {
      const [r, rt, res, pays, usr, stf, logs] = await Promise.all([
        roomService.getRooms(),
        roomService.getRoomTypes(),
        reservationService.getReservations(),
        paymentService.getPayments().catch(() => []),
        adminService.getUsers().catch(() => []),
        adminService.getStaff().catch(() => []),
        auditService.getLogs().catch(() => []),
      ]);
      setRooms(r);
      setRoomTypes(rt);
      setReservations(res);
      setPayments(pays);
      setUsers(usr);
      setStaffList(stf);
      setAuditLogs(logs);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateRoom = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await roomService.createRoom({
        roomTypeId: Number(newRoom.roomTypeId),
        roomNumber: newRoom.roomNumber,
        floorNumber: Number(newRoom.floorNumber),
      });
      setNewRoom({ roomTypeId: '', roomNumber: '', floorNumber: 1 });
      setMessage('បានបង្កើតបន្ទប់ថ្មីដោយជោគជ័យ!');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateType = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await roomService.createRoomType({
        typeName: newType.typeName,
        description: newType.description,
        baseRate: Number(newType.baseRate),
        maxOccupancy: Number(newType.maxOccupancy),
      });
      setNewType({ typeName: '', description: '', baseRate: '', maxOccupancy: 2 });
      setMessage('បានបង្កើតប្រភេទបន្ទប់ថ្មីដោយជោគជ័យ!');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveRoomEdit = async (e) => {
    e.preventDefault();
    try {
      await roomService.updateRoom(editingRoom.roomId, {
        roomTypeId: Number(editingRoom.roomTypeId),
        roomNumber: editingRoom.roomNumber,
        floorNumber: Number(editingRoom.floorNumber),
      });
      setEditingRoom(null);
      setMessage('បានកែប្រែព័ត៌មានបន្ទប់ដោយជោគជ័យ!');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const saveTypeEdit = async (e) => {
    e.preventDefault();
    try {
      await roomService.updateRoomType(editingType.roomTypeId, {
        typeName: editingType.typeName,
        description: editingType.description,
        baseRate: Number(editingType.baseRate),
        maxOccupancy: Number(editingType.maxOccupancy),
      });
      setEditingType(null);
      setMessage('បានកែប្រែប្រភេទបន្ទប់ដោយជោគជ័យ!');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoomPhotoUpload = async (roomId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await mediaService.uploadRoomPhoto(roomId, file);
      setMessage(`បានបង្ហោះរូបភាពបន្ទប់ #${roomId} ដោយជោគជ័យ!`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoomTypePhotoUpload = async (roomTypeId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      await mediaService.uploadRoomTypePhoto(roomTypeId, file);
      setMessage('បានបង្ហោះរូបភាពប្រភេទបន្ទប់ដោយជោគជ័យ!');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await adminService.createStaff(newStaff);
      setNewStaff({
        username: '',
        email: '',
        password: '',
        fullName: '',
        position: 'Receptionist',
        phone: '',
        role: 'RECEPTIONIST',
      });
      setMessage('បានបង្កើតគណនីបុគ្គលិកថ្មីដោយជោគជ័យ!');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleToggleUser = async (userId) => {
    try {
      await adminService.toggleUserActive(userId);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRoleChange = async (userId, role) => {
    try {
      await adminService.updateUserRole(userId, role);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const totalBookingRevenue = reservations
    .filter((r) => r.status !== 'CANCELLED')
    .reduce((sum, r) => sum + Number(r.totalAmount || 0), 0);

  const totalCashflow = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const availableRooms = rooms.filter((r) => r.status === 'AVAILABLE').length;

  const methodTotals = ['ONLINE', 'BANK_TRANSFER', 'CREDIT_CARD', 'CASH'].map((m) => ({
    label:
      m === 'ONLINE'
        ? 'ABA KHQR'
        : m === 'BANK_TRANSFER'
          ? 'ACLEDA Bank'
          : m === 'CREDIT_CARD'
            ? 'Visa / Card'
            : 'សាច់ប្រាក់ (Cash)',
    value: payments
      .filter((p) => p.paymentMethod === m)
      .reduce((s, p) => s + Number(p.amount || 0), 0),
  }));

  const dateMap = {};
  reservations.forEach((r) => {
    const key = r.checkInDate || 'Today';
    dateMap[key] = (dateMap[key] || 0) + Number(r.totalAmount || 0);
  });
  const lineData = Object.entries(dateMap)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([label, value]) => ({ label: label.slice(5), value }));

  const navSections = [
    {
      label: 'ទូទៅ (Overview)',
      items: [{ id: 'overview', label: 'ផ្ទាំងគ្រប់គ្រង (Dashboard)', icon: LayoutDashboard }],
    },
    {
      label: 'បន្ទប់ & ការកក់',
      items: [
        { id: 'rooms', label: 'បញ្ជីបន្ទប់ (Rooms)', icon: BedDouble },
        { id: 'room-types', label: 'ប្រភេទបន្ទប់ (Room Types)', icon: Layers },
        { id: 'reservations', label: 'ការកក់ទាំងអស់ (Bookings)', icon: CalendarCheck },
      ],
    },
    {
      label: 'ហិរញ្ញវត្ថុ & បុគ្គលិក',
      items: [
        { id: 'cashflow', label: 'របាយការណ៍សាច់ប្រាក់ (Cashflow)', icon: Receipt },
        { id: 'users', label: 'គ្រប់គ្រងអ្នកប្រើ & បុគ្គលិក', icon: Users },
        { id: 'audit', label: 'ប្រវត្តិកែប្រែ (Audit Log)', icon: ClipboardList },
      ],
    },
  ];

  return (
    <DashboardLayout
      title="ផ្ទាំងគ្រប់គ្រងទូទៅ (Admin Dashboard)"
      navSections={navSections}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      topAction={
        <button className="btn btn-gold btn-sm" onClick={loadAll}>
          <RefreshCw size={14} /> ទាញទិន្នន័យថ្មី
        </button>
      }
    >
      {message && <div className="badge badge-success" style={{ padding: '10px 14px', borderRadius: 10 }}>{message}</div>}
      {error && <div className="badge badge-danger" style={{ padding: '10px 14px', borderRadius: 10 }}>{error}</div>}

      {activeTab === 'overview' && (
        <>
          <div className="hero-banner">
            <div>
              <div style={{ fontSize: 13, color: '#f5d99b', fontWeight: 600 }}>
                លំហូរសាច់ប្រាក់សរុប (Total Cashflow)
              </div>
              <div style={{ fontSize: 36, fontWeight: 700, marginTop: 4 }}>${totalCashflow.toFixed(2)}</div>
              <div style={{ fontSize: 13, color: '#efe7e3', marginTop: 4 }}>
                ចំណូលការក់សរុប: ${totalBookingRevenue.toFixed(2)} | បន្ទប់ទំនេរ {availableRooms}/{rooms.length}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              {methodTotals.map((m) => (
                <div key={m.label} style={{ background: 'rgba(255,255,255,0.12)', padding: '12px 18px', borderRadius: 12 }}>
                  <div style={{ fontSize: 11, color: '#e5d8d2' }}>{m.label}</div>
                  <div style={{ fontSize: 18, fontWeight: 700 }}>${m.value.toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="kpi-grid">
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>អ្នកប្រើប្រាស់សរុប (Users)</span>
                <Users size={18} color="#78665f" />
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{users.length}</div>
            </div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>បន្ទប់ទំនេរ (Available)</span>
                <BedDouble size={18} color="#16804b" />
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6, color: 'var(--success)' }}>{availableRooms}</div>
            </div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>ការកក់សរុប (Bookings)</span>
                <CalendarCheck size={18} color="#c87a19" />
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{reservations.length}</div>
            </div>
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>ប្រតិបត្តិការទូទាត់</span>
                <DollarSign size={18} color="#c99e52" />
              </div>
              <div style={{ fontSize: 26, fontWeight: 700, marginTop: 6 }}>{payments.length}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 18 }}>
            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 10 }}>
                ១. ក្រាហ្វបន្ទាត់ចំណូលតាមថ្ងៃ (Revenue Line Graph)
              </h3>
              <RevenueLineChart data={lineData} />
            </div>
            <div className="card">
              <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 14 }}>
                ២. ស្ថិតិលំហូរសាច់ប្រាក់តាមធនាគារ (Cashflow Pie Chart)
              </h3>
              <DonutPieChart items={methodTotals} />
            </div>
          </div>
        </>
      )}

      {activeTab === 'rooms' && (
        <>
          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>បន្ថែមបន្ទប់ថ្មី (Add Room)</h3>
            <form onSubmit={handleCreateRoom} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
              <select className="input" required value={newRoom.roomTypeId} onChange={(e) => setNewRoom({ ...newRoom, roomTypeId: e.target.value })}>
                <option value="">-- ប្រភេទបន្ទប់ --</option>
                {roomTypes.map((rt) => (
                  <option key={rt.roomTypeId} value={rt.roomTypeId}>{rt.typeName} (${rt.baseRate})</option>
                ))}
              </select>
              <input className="input" required placeholder="លេខបន្ទប់ (e.g. 203)" value={newRoom.roomNumber} onChange={(e) => setNewRoom({ ...newRoom, roomNumber: e.target.value })} />
              <input className="input" type="number" min="0" required placeholder="ជាន់ទី" value={newRoom.floorNumber} onChange={(e) => setNewRoom({ ...newRoom, floorNumber: e.target.value })} />
              <button className="btn btn-primary" type="submit"><Plus size={16} /> បន្ថែមបន្ទប់</button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>បញ្ជីបន្ទប់ &amp; រូបភាព (Rooms &amp; Photos)</h3>
            {editingRoom && (
              <form onSubmit={saveRoomEdit} style={{ background: '#faf7f5', padding: 14, borderRadius: 12, marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
                <input className="input" required value={editingRoom.roomNumber} onChange={(e) => setEditingRoom({ ...editingRoom, roomNumber: e.target.value })} />
                <select className="input" value={editingRoom.roomTypeId} onChange={(e) => setEditingRoom({ ...editingRoom, roomTypeId: e.target.value })}>
                  {roomTypes.map((rt) => <option key={rt.roomTypeId} value={rt.roomTypeId}>{rt.typeName}</option>)}
                </select>
                <input className="input" type="number" value={editingRoom.floorNumber} onChange={(e) => setEditingRoom({ ...editingRoom, floorNumber: e.target.value })} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" type="submit">រក្សាទុក</button>
                  <button className="btn btn-outline btn-sm" type="button" onClick={() => setEditingRoom(null)}>បោះបង់</button>
                </div>
              </form>
            )}
            <div className="table-wrap">
              <table>
                <thead>
                  <tr><th>រូបភាព</th><th>លេខបន្ទប់</th><th>ប្រភេទ</th><th>តម្លៃ/យប់</th><th>ស្ថានភាព</th><th>សកម្មភាព</th></tr>
                </thead>
                <tbody>
                  {rooms.map((r) => (
                    <tr key={r.roomId}>
                      <td><img src={r.imageUrl || '/images/the-urban-siem-reap.jpg'} alt={r.roomNumber} style={{ width: 52, height: 38, objectFit: 'cover', borderRadius: 8 }} /></td>
                      <td><strong>{r.roomNumber}</strong></td>
                      <td>{r.typeName}</td>
                      <td>${r.baseRate}</td>
                      <td><span className="badge badge-info">{r.status}</span></td>
                      <td style={{ display: 'flex', gap: 8 }}>
                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                          <Camera size={14} /> បង្ហោះរូប
                          <input type="file" accept="image/*" hidden onChange={(e) => handleRoomPhotoUpload(r.roomId, e)} />
                        </label>
                        <button className="btn btn-outline btn-sm" onClick={() => setEditingRoom({ ...r })}><Edit3 size={14} /> កែប្រែ</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'room-types' && (
        <>
          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>បន្ថែមប្រភេទបន្ទប់ថ្មី (Add Room Type)</h3>
            <form onSubmit={handleCreateType} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 12 }}>
              <input className="input" required placeholder="ឈ្មោះប្រភេទបន្ទប់" value={newType.typeName} onChange={(e) => setNewType({ ...newType, typeName: e.target.value })} />
              <input className="input" type="number" step="0.01" required placeholder="តម្លៃ/យប់ ($)" value={newType.baseRate} onChange={(e) => setNewType({ ...newType, baseRate: e.target.value })} />
              <input className="input" type="number" min="1" required placeholder="ចំនួនភ្ញៀវ" value={newType.maxOccupancy} onChange={(e) => setNewType({ ...newType, maxOccupancy: e.target.value })} />
              <input className="input" placeholder="ការពិពណ៌នា" value={newType.description} onChange={(e) => setNewType({ ...newType, description: e.target.value })} />
              <button className="btn btn-primary" type="submit"><Plus size={16} /> បន្ថែមប្រភេទ</button>
            </form>
          </div>
          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>ប្រភេទបន្ទប់ទាំងអស់ (Room Types)</h3>
            {editingType && (
              <form onSubmit={saveTypeEdit} style={{ background: '#faf7f5', padding: 14, borderRadius: 12, marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 10 }}>
                <input className="input" required value={editingType.typeName} onChange={(e) => setEditingType({ ...editingType, typeName: e.target.value })} />
                <input className="input" type="number" step="0.01" required value={editingType.baseRate} onChange={(e) => setEditingType({ ...editingType, baseRate: e.target.value })} />
                <input className="input" type="number" required value={editingType.maxOccupancy} onChange={(e) => setEditingType({ ...editingType, maxOccupancy: e.target.value })} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary btn-sm" type="submit">រក្សាទុក</button>
                  <button className="btn btn-outline btn-sm" type="button" onClick={() => setEditingType(null)}>បោះបង់</button>
                </div>
              </form>
            )}
            <div className="table-wrap">
              <table>
                <thead><tr><th>រូបភាព</th><th>ឈ្មោះ</th><th>តម្លៃ/យប់</th><th>ចំនួនភ្ញៀវ</th><th>សកម្មភាព</th></tr></thead>
                <tbody>
                  {roomTypes.map((rt) => (
                    <tr key={rt.roomTypeId}>
                      <td><img src={rt.imageUrl || '/images/the-urban-siem-reap.jpg'} alt={rt.typeName} style={{ width: 54, height: 38, objectFit: 'cover', borderRadius: 8 }} /></td>
                      <td><strong>{rt.typeName}</strong></td>
                      <td>${rt.baseRate}</td>
                      <td>{rt.maxOccupancy} នាក់</td>
                      <td style={{ display: 'flex', gap: 8 }}>
                        <button className="btn btn-outline btn-sm" onClick={() => setEditingType({ ...rt })}><Edit3 size={13} /> កែប្រែ</button>
                        <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
                          <Camera size={13} /> រូបភាព
                          <input type="file" accept="image/*" hidden onChange={(e) => handleRoomTypePhotoUpload(rt.roomTypeId, e)} />
                        </label>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'reservations' && (
        <div className="card">
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>ការកក់បន្ទប់ទាំងអស់ (All Bookings)</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>ភ្ញៀវ</th><th>បន្ទប់</th><th>ថ្ងៃចូល</th><th>ថ្ងៃចេញ</th><th>សរុប</th><th>ស្ថានភាព</th></tr></thead>
              <tbody>
                {reservations.map((res) => (
                  <tr key={res.reservationId}>
                    <td>#{res.reservationId}</td>
                    <td>{res.guestName}</td>
                    <td><strong>{res.roomNumber}</strong></td>
                    <td>{res.checkInDate}</td>
                    <td>{res.checkOutDate}</td>
                    <td><strong>${res.totalAmount}</strong></td>
                    <td><span className="badge badge-info">{res.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'cashflow' && (
        <>
          <div className="kpi-grid">
            {methodTotals.map((m) => (
              <div key={m.label} className="card">
                <div style={{ fontSize: 13, color: 'var(--romdoul-muted)' }}>{m.label}</div>
                <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>${m.value.toFixed(2)}</div>
              </div>
            ))}
          </div>
          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>
              របាយការណ៍លំហូរសាច់ប្រាក់ និងប្រតិបត្តិការ (Cashflow &amp; Transactions)
            </h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>លេខប្រតិបត្តិការ</th><th>ភ្ញៀវ</th><th>បន្ទប់</th><th>ធនាគារ / វិធី</th><th>ទឹកប្រាក់</th><th>កាលបរិច្ឆេទ</th><th>ស្ថានភាព</th></tr></thead>
                <tbody>
                  {payments.length === 0 ? (
                    <tr><td colSpan="7" style={{ textAlign: 'center', color: 'var(--romdoul-muted)' }}>មិនទាន់មានប្រតិបត្តិការទូទាត់នៅឡើយទេ</td></tr>
                  ) : (
                    payments.map((p) => (
                      <tr key={p.paymentId}>
                        <td>#PAY-{p.paymentId}</td>
                        <td>{p.guestName}</td>
                        <td><strong>{p.roomNumber}</strong></td>
                        <td><span className="badge badge-info">{p.paymentMethod}</span></td>
                        <td><strong>${p.amount}</strong></td>
                        <td>{p.paymentDate?.replace('T', ' ').slice(0, 16)}</td>
                        <td><span className="badge badge-success">{p.status}</span></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'users' && (
        <>
          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>បន្ថែមគណនីបុគ្គលិកថ្មី (Create Staff Account)</h3>
            <form onSubmit={handleCreateStaff} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
              <input className="input" required placeholder="ឈ្មោះពេញ (Full Name)" value={newStaff.fullName} onChange={(e) => setNewStaff({ ...newStaff, fullName: e.target.value })} />
              <input className="input" required placeholder="ឈ្មោះគណនី (Username)" value={newStaff.username} onChange={(e) => setNewStaff({ ...newStaff, username: e.target.value })} />
              <input className="input" type="email" required placeholder="អ៊ីមែល (Email)" value={newStaff.email} onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })} />
              <input className="input" placeholder="លេខទូរស័ព្ទ (Phone)" value={newStaff.phone} onChange={(e) => setNewStaff({ ...newStaff, phone: e.target.value })} />
              <input className="input" required placeholder="តួនាទី (Position)" value={newStaff.position} onChange={(e) => setNewStaff({ ...newStaff, position: e.target.value })} />
              <select className="input" value={newStaff.role} onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}>
                <option value="RECEPTIONIST">RECEPTIONIST (Staff)</option>
                <option value="ADMIN">ADMIN (Manager)</option>
              </select>
              <input className="input" type="password" required placeholder="ពាក្យសម្ងាត់ (Password)" value={newStaff.password} onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })} />
              <button className="btn btn-primary" type="submit"><UserPlus size={16} /> បង្កើតបុគ្គលិក</button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>បញ្ជីបុគ្គលិក (Staff Directory - {staffList.length})</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>ឈ្មោះពេញ</th><th>Username</th><th>តួនាទី</th><th>អ៊ីមែល</th><th>ទូរស័ព្ទ</th><th>Role</th></tr></thead>
                <tbody>
                  {staffList.map((s) => (
                    <tr key={s.staffId}>
                      <td><strong>{s.fullName}</strong></td>
                      <td>{s.username}</td>
                      <td>{s.position}</td>
                      <td>{s.email}</td>
                      <td>{s.phone || '—'}</td>
                      <td><span className="badge badge-info">{s.role}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card">
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>គ្រប់គ្រងគណនីអ្នកប្រើប្រាស់ទាំងអស់ (All Users - {users.length})</h3>
            <div className="table-wrap">
              <table>
                <thead><tr><th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>ស្ថានភាព</th><th>សកម្មភាព</th></tr></thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.userId}>
                      <td>#{u.userId}</td>
                      <td><strong>{u.username}</strong></td>
                      <td>{u.email}</td>
                      <td>
                        <select className="input" style={{ padding: '5px 8px', fontSize: 12 }} value={u.role} onChange={(e) => handleRoleChange(u.userId, e.target.value)}>
                          <option value="GUEST">GUEST</option>
                          <option value="RECEPTIONIST">RECEPTIONIST</option>
                          <option value="ADMIN">ADMIN</option>
                        </select>
                      </td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-success' : 'badge-danger'}`}>
                          {u.isActive ? 'ACTIVE' : 'DISABLED'}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-outline btn-sm" onClick={() => handleToggleUser(u.userId)}>
                          {u.isActive ? 'បិទគណនី' : 'បើកគណនី'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {activeTab === 'audit' && (
        <div className="card">
          <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 14 }}>ប្រវត្តិកែប្រែទិន្នន័យ (Audit Log)</h3>
          <div className="table-wrap">
            <table>
              <thead><tr><th>ID</th><th>តារាង</th><th>សកម្មភាព</th><th>Record ID</th><th>អ្នកកែប្រែ</th><th>កាលបរិច្ឆេទ</th></tr></thead>
              <tbody>
                {auditLogs.length === 0 ? (
                  <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--romdoul-muted)' }}>មិនទាន់មានកំណត់ត្រា Audit នៅឡើយទេ</td></tr>
                ) : (
                  auditLogs.map((log) => (
                    <tr key={log.auditId}>
                      <td>#{log.auditId}</td>
                      <td>{log.tableName}</td>
                      <td><span className="badge badge-warning">{log.actionType}</span></td>
                      <td>{log.recordId}</td>
                      <td>{log.changedBy}</td>
                      <td>{log.changedAt}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
