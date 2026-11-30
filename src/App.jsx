import { useEffect, useMemo, useState } from 'react'
import { NavLink, Routes, Route, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, ArrowLeftRight, CalendarDays, ChartNoAxesColumnIncreasing,
  PiggyBank, Settings, LogOut, Search, Bell, ChevronDown, ChevronLeft,
  Wallet, CreditCard, TrendingUp, Plus, Trash2, Pencil, X, Menu, Utensils,
  Bus, ShoppingBag, House, MoreHorizontal, Target, Lightbulb, ArrowUpRight,
  CircleDollarSign, Check, Sparkles
} from 'lucide-react'
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell
} from 'recharts'
import { initialTransactions, categories } from './data'

const money = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
const navItems = [
  { label: 'Dashboard', path: '/', icon: LayoutDashboard },
  { label: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
  { label: 'Budget', path: '/budget', icon: CalendarDays },
  { label: 'Analytics', path: '/analytics', icon: ChartNoAxesColumnIncreasing },
  { label: 'Savings Goals', path: '/savings', icon: PiggyBank },
  { label: 'Settings', path: '/settings', icon: Settings },
]
const chartData = [
  { day: 'Apr 1', amount: 7000 }, { day: 'Apr 4', amount: 14500 },
  { day: 'Apr 7', amount: 13000 }, { day: 'Apr 10', amount: 20000 },
  { day: 'Apr 13', amount: 12800 }, { day: 'Apr 16', amount: 16000 },
  { day: 'Apr 19', amount: 14500 }, { day: 'Apr 22', amount: 19500 },
  { day: 'Apr 25', amount: 22000 }, { day: 'Apr 28', amount: 21500 },
  { day: 'Apr 30', amount: 32500 },
]
const pieColors = ['#079669', '#3185e8', '#f5a524', '#9854e8', '#93a4bd']
const categoryIcons = { Food: Utensils, Travel: Bus, Shopping: ShoppingBag, Bills: House, Others: MoreHorizontal, Income: Wallet }

function App() {
  const [transactions, setTransactions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('smartspend-transactions')) || initialTransactions }
    catch { return initialTransactions }
  })
  const [income, setIncome] = useState(() => Number(localStorage.getItem('smartspend-income')) || 50000)
  const [dailyLimit, setDailyLimit] = useState(() => Number(localStorage.getItem('smartspend-daily')) || 300)
  const [goal, setGoal] = useState(() => Number(localStorage.getItem('smartspend-goal')) || 50000)
  const [goalSaved, setGoalSaved] = useState(() => Number(localStorage.getItem('smartspend-saved')) || 25000)
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [query, setQuery] = useState('')
  const [notice, setNotice] = useState('')
  const location = useLocation()

  useEffect(() => localStorage.setItem('smartspend-transactions', JSON.stringify(transactions)), [transactions])
  useEffect(() => localStorage.setItem('smartspend-income', income), [income])
  useEffect(() => localStorage.setItem('smartspend-daily', dailyLimit), [dailyLimit])
  useEffect(() => localStorage.setItem('smartspend-goal', goal), [goal])
  useEffect(() => localStorage.setItem('smartspend-saved', goalSaved), [goalSaved])

  const expenses = transactions.filter(t => t.type === 'expense')
  const totalExpenses = expenses.reduce((s, t) => s + Number(t.amount), 0)
  const balance = income - totalExpenses
  const todaySpent = 180
  const categoryData = categories.map(name => ({
    name,
    value: expenses.filter(t => t.category === name).reduce((s, t) => s + Number(t.amount), 0)
  })).filter(x => x.value > 0)
  const filtered = transactions.filter(t =>
    `${t.description} ${t.category} ${t.date}`.toLowerCase().includes(query.toLowerCase())
  )
  const title = navItems.find(n => n.path === location.pathname)?.label || 'Dashboard'

  function saveTransaction(item) {
    if (editing) setTransactions(prev => prev.map(t => t.id === editing.id ? { ...item, id: editing.id } : t))
    else setTransactions(prev => [{ ...item, id: Date.now() }, ...prev])
    setModalOpen(false); setEditing(null)
  }
  function deleteTransaction(id) {
    if (window.confirm('Delete this transaction?')) setTransactions(prev => prev.filter(t => t.id !== id))
  }
  function simulatePayment() {
    const sample = [
      { description: 'Cafe Coffee Day', category: 'Food', amount: 180 },
      { description: 'Local Train Ticket', category: 'Travel', amount: 35 },
      { description: 'Book Store', category: 'Shopping', amount: 260 },
    ]
    const item = sample[Math.floor(Math.random() * sample.length)]
    setTransactions(prev => [{ ...item, id: Date.now(), date: new Date().toISOString().slice(0, 10), type: 'expense' }, ...prev])
    setNotice('Demo transaction imported successfully.')
    setTimeout(() => setNotice(''), 2800)
  }

  return <div className="app-shell">
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark"><span>◢</span><i>◢</i></div>
        {!collapsed && <div><div className="brand-name">SmartSpend</div><div className="brand-tag">Track · Plan · Save</div></div>}
        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar"><ChevronLeft size={18}/></button>
      </div>
      <nav className="side-nav">
        {navItems.map(({label,path,icon:Icon}) => <NavLink key={path} to={path} end={path === '/'} onClick={() => setMobileOpen(false)} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`} title={collapsed ? label : ''}>
          <Icon size={19}/>{!collapsed && <span>{label}</span>}
        </NavLink>)}
      </nav>
      {!collapsed && <div className="side-promo">
        <div className="piggy">🐷</div>
        <strong>Small steps today,<br/>big savings tomorrow!</strong>
        <NavLink to="/savings" className="goal-btn">Set a Goal <ArrowUpRight size={15}/></NavLink>
      </div>}
      <button className="logout" onClick={() => { setNotice('You are using the SmartSpend demo.'); setTimeout(() => setNotice(''), 2500) }}>
        <LogOut size={19}/>{!collapsed && <span>Logout</span>}
      </button>
    </aside>

    <main className="main-area">
      <header className="topbar">
        <button className="mobile-menu" onClick={() => setMobileOpen(!mobileOpen)}><Menu/></button>
        <div className="search-box"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search transactions..."/></div>
        <div className="top-actions"><button className="icon-btn notification" onClick={() => setNotice('You are all caught up!')}><Bell size={20}/><span>2</span></button><div className="avatar">ZA</div><div className="profile-name">Zoya Ansari<ChevronDown size={15}/></div></div>
      </header>
      <div className="content">
        {notice && <div className="toast"><Check size={16}/>{notice}<button onClick={() => setNotice('')}><X size={15}/></button></div>}
        <div className="page-heading">
          <div><h1>{location.pathname === '/' ? <>Welcome back, Zoya! <span className="wave">👋</span></> : title}</h1><p>{location.pathname === '/' ? "Let's manage your finances smartly." : `Review and manage your ${title.toLowerCase()} in one place.`}</p></div>
          <button className="date-select"><CalendarDays size={17}/> April 2025 <ChevronDown size={15}/></button>
        </div>

        <Routes>
          <Route path="/" element={<Dashboard transactions={transactions} expenses={expenses} totalExpenses={totalExpenses} income={income} balance={balance} todaySpent={todaySpent} dailyLimit={dailyLimit} categoryData={categoryData} goal={goal} goalSaved={goalSaved} onAdd={() => {setEditing(null);setModalOpen(true)}} onSimulate={simulatePayment} onEdit={t => {setEditing(t);setModalOpen(true)}} onDelete={deleteTransaction}/>}/>
          <Route path="/transactions" element={<Transactions transactions={filtered} onAdd={() => {setEditing(null);setModalOpen(true)}} onEdit={t => {setEditing(t);setModalOpen(true)}} onDelete={deleteTransaction} onSimulate={simulatePayment}/>}/>
          <Route path="/budget" element={<Budget dailyLimit={dailyLimit} setDailyLimit={setDailyLimit} income={income} setIncome={setIncome} totalExpenses={totalExpenses}/>}/>
          <Route path="/analytics" element={<Analytics expenses={expenses} totalExpenses={totalExpenses} categoryData={categoryData}/>}/>
          <Route path="/savings" element={<Savings goal={goal} setGoal={setGoal} goalSaved={goalSaved} setGoalSaved={setGoalSaved}/>}/>
          <Route path="/settings" element={<SettingsPage income={income} setIncome={setIncome} dailyLimit={dailyLimit} setDailyLimit={setDailyLimit}/>}/>
          <Route path="*" element={<Dashboard transactions={transactions} expenses={expenses} totalExpenses={totalExpenses} income={income} balance={balance} todaySpent={todaySpent} dailyLimit={dailyLimit} categoryData={categoryData} goal={goal} goalSaved={goalSaved} onAdd={() => setModalOpen(true)} onSimulate={simulatePayment} onEdit={t => {setEditing(t);setModalOpen(true)}} onDelete={deleteTransaction}/>}/>
        </Routes>
      </div>
    </main>
    {modalOpen && <TransactionModal initial={editing} onClose={() => {setModalOpen(false);setEditing(null)}} onSave={saveTransaction}/>}
  </div>
}

function Dashboard({transactions, expenses, totalExpenses, income, balance, todaySpent, dailyLimit, categoryData, goal, goalSaved, onAdd, onSimulate, onEdit, onDelete}) {
  const recent = transactions.slice(0, 4)
  const percent = Math.min(100, Math.round(todaySpent / Math.max(dailyLimit, 1) * 100))
  return <>
    <section className="summary-grid">
      <SummaryCard title="Total Income" value={money(income)} trend="8%" icon={Wallet} tone="green"/>
      <SummaryCard title="Total Expenses" value={money(totalExpenses)} trend="12%" icon={CreditCard} tone="red"/>
      <SummaryCard title="Available Balance" value={money(balance)} trend="5%" icon={TrendingUp} tone="green"/>
    </section>
    <section className="middle-grid">
      <div className="panel allowance-panel">
        <div className="panel-heading"><h3><CalendarDays/>Daily Allowance</h3><span>Today · Apr 26, 2025</span></div>
        <div className="allowance-numbers"><div><strong>{money(dailyLimit)}</strong><span>Daily Limit</span></div><div className="remaining"><strong>{money(Math.max(0,dailyLimit-todaySpent))}</strong><span>Remaining</span></div></div>
        <div className="progress-track"><div className="progress-fill" style={{width: `${percent}%`}}/></div>
        <strong className="spent-label">{money(todaySpent)} spent ({percent}%)</strong>
        {percent >= 100 && <p className="warning-text">You have reached your daily allowance.</p>}
      </div>
      <div className="panel chart-panel">
        <div className="panel-heading"><h3><ChartNoAxesColumnIncreasing/>Monthly Spending Overview</h3><select aria-label="Chart period"><option>This Month</option><option>Last Month</option></select></div>
        <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{top: 12,right: 8,left: -18,bottom: 0}}><defs><linearGradient id="areaGreen" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#0a9669" stopOpacity={0.22}/><stop offset="100%" stopColor="#0a9669" stopOpacity={0.015}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#e8edf2"/><XAxis dataKey="day" tick={{fontSize:11,fill:'#667085'}} axisLine={false} tickLine={false}/><YAxis tickFormatter={v => `${v/1000}k`} tick={{fontSize:11,fill:'#667085'}} axisLine={false} tickLine={false}/><Tooltip formatter={v => money(v)}/><Area type="monotone" dataKey="amount" stroke="#078b61" strokeWidth={2.5} fill="url(#areaGreen)" activeDot={{r:5}}/></AreaChart></ResponsiveContainer></div>
      </div>
    </section>
    <section className="lower-grid">
      <div className="panel category-panel">
        <div className="panel-heading"><h3>Category-wise Expenses</h3></div>
        {categoryData.length ? <div className="category-content"><div className="donut-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" innerRadius="57%" outerRadius="88%" paddingAngle={2}><Cell fill={pieColors[0]}/>{categoryData.slice(1).map((x,i)=><Cell key={x.name} fill={pieColors[(i+1)%pieColors.length]}/>)}</Pie><Tooltip formatter={v => money(v)}/></PieChart></ResponsiveContainer><div className="donut-center"><b>{money(totalExpenses)}</b><span>Total</span></div></div><div className="legend">{categoryData.map((c,i)=><div className="legend-row" key={c.name}><i style={{background:pieColors[i%pieColors.length]}}/><span>{c.name}</span><b>{Math.round(c.value / Math.max(totalExpenses,1)*100)}%</b></div>)}</div></div> : <Empty text="Add expenses to see your category breakdown."/>}
      </div>
      <div className="panel recent-panel">
        <div className="panel-heading"><h3><ArrowLeftRight/>Recent Transactions</h3><NavLink to="/transactions" className="view-all">View All <ArrowUpRight size={15}/></NavLink></div>
        <TransactionTable transactions={recent} onEdit={onEdit} onDelete={onDelete}/>
        <div className="table-actions"><button className="secondary-btn" onClick={onSimulate}><Sparkles size={15}/> Simulate payment</button><button className="primary-btn" onClick={onAdd}><Plus size={15}/> Add expense</button></div>
      </div>
    </section>
    <section className="bottom-grid">
      <div className="panel savings-card"><div className="panel-heading"><h3><Target/>Savings Goal</h3><NavLink to="/savings" className="round-edit"><Pencil size={15}/></NavLink></div><div className="savings-body"><div><b>Laptop Fund</b><div className="progress-track"><div className="progress-fill" style={{width:`${Math.min(100,goalSaved/Math.max(goal,1)*100)}%`}}/></div><div className="goal-amount">{money(goalSaved)} <span>/ {money(goal)}</span><b>{Math.round(goalSaved/Math.max(goal,1)*100)}%</b></div></div><div className="laptop">💻</div></div></div>
      <div className="tip-banner"><div className="bulb">💡</div><div><h3>Smart Tip!</h3><p>Try to save at least 20% of your monthly income for a better future.</p></div><NavLink to="/savings" className="tip-link">Learn More <ArrowUpRight size={16}/></NavLink><span className="leaf-decoration">✦</span></div>
    </section>
  </>
}

function SummaryCard({title,value,trend,icon:Icon,tone}) {
  return <div className={`summary-card ${tone}`}><div className="summary-icon"><Icon size={23}/></div><div className="summary-info"><span>{title}</span><strong>{value}</strong><small>↗ {trend} <em>vs last month</em></small></div><div className="sparkline">⌁</div></div>
}
function TransactionTable({transactions,onEdit,onDelete}) {
  if (!transactions.length) return <Empty text="No transactions found yet."/>
  return <div className="table-scroll"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th>Action</th></tr></thead><tbody>{transactions.map(t=>{const Icon=categoryIcons[t.category]||MoreHorizontal;return <tr key={t.id}><td>{new Date(t.date+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})}</td><td><span className="description-cell"><Icon size={15}/>{t.description}</span></td><td><span className={`category-pill ${t.category.toLowerCase()}`}><Icon size={13}/>{t.category}</span></td><td className={t.type==='income'?'income-amount':'expense-amount'}>{t.type==='income'?'+':'-'}{money(t.amount)}</td><td><div className="row-actions"><button onClick={()=>onEdit(t)} title="Edit"><Pencil size={14}/></button><button onClick={()=>onDelete(t.id)} title="Delete"><Trash2 size={14}/></button></div></td></tr>})}</tbody></table></div>
}
function Transactions({transactions,onAdd,onEdit,onDelete,onSimulate}) {
  return <div className="panel page-panel"><div className="panel-heading"><h3>All Transactions</h3><div className="inline-actions"><button className="secondary-btn" onClick={onSimulate}><Sparkles size={15}/> Simulate payment</button><button className="primary-btn" onClick={onAdd}><Plus size={15}/> Add transaction</button></div></div><TransactionTable transactions={transactions} onEdit={onEdit} onDelete={onDelete}/><p className="helper-text">Tip: use the search box in the top bar to find a transaction by name, category or date.</p></div>
}
function Budget({dailyLimit,setDailyLimit,income,setIncome,totalExpenses}) {
  const [monthly,setMonthly]=useState(9000)
  return <div className="two-column"><div className="panel page-panel"><div className="panel-heading"><h3>Budget settings</h3></div><label className="field-label">Monthly income (₹)<input type="number" min="0" value={income} onChange={e=>setIncome(Number(e.target.value))}/></label><label className="field-label">Daily spending allowance (₹)<input type="number" min="0" value={dailyLimit} onChange={e=>setDailyLimit(Number(e.target.value))}/></label><label className="field-label">Monthly spending budget (₹)<input type="number" min="0" value={monthly} onChange={e=>setMonthly(Number(e.target.value))}/><small>Demo setting: this value is kept for this page session.</small></label><div className="budget-summary"><span>Monthly expenses recorded</span><b>{money(totalExpenses)}</b><div className="progress-track"><div className="progress-fill" style={{width:`${Math.min(100,totalExpenses/Math.max(monthly,1)*100)}%`}}/></div><small>{Math.round(totalExpenses/Math.max(monthly,1)*100)}% of your monthly budget used</small></div></div><div className="panel page-panel"><div className="panel-heading"><h3>Budget tips</h3></div><div className="tip-list"><p><Check/> Set a realistic daily allowance based on your monthly income.</p><p><Check/> Review your spending categories every week.</p><p><Check/> Keep a small buffer for unexpected expenses.</p></div></div></div>
}
function Analytics({expenses,totalExpenses,categoryData}) {
  return <div className="analytics-grid"><div className="panel page-panel"><div className="panel-heading"><h3>Spending by category</h3></div>{categoryData.length?<div className="analytics-chart"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={categoryData} dataKey="value" nameKey="name" outerRadius="78%" label>{categoryData.map((c,i)=><Cell key={c.name} fill={pieColors[i%pieColors.length]}/>)}</Pie><Tooltip formatter={v=>money(v)}/></PieChart></ResponsiveContainer></div>:<Empty text="Add expenses to view analytics."/>}</div><div className="panel page-panel"><div className="panel-heading"><h3>Spending summary</h3></div><div className="big-stat">{money(totalExpenses)}<span>Total expenses</span></div>{categoryData.map(c=><div className="analytics-row" key={c.name}><span>{c.name}</span><b>{money(c.value)}</b><small>{Math.round(c.value/Math.max(totalExpenses,1)*100)}%</small></div>)}</div></div>
}
function Savings({goal,setGoal,goalSaved,setGoalSaved}) {
  const pct=Math.min(100,Math.round(goalSaved/Math.max(goal,1)*100))
  return <div className="two-column"><div className="panel page-panel"><div className="panel-heading"><h3><Target/> Laptop Fund</h3></div><div className="goal-visual">💻</div><div className="goal-progress"><strong>{pct}%</strong><span>of your goal completed</span></div><div className="progress-track"><div className="progress-fill" style={{width:`${pct}%`}}/></div><p className="goal-amount">{money(goalSaved)} saved of {money(goal)}</p><label className="field-label">Savings target (₹)<input type="number" min="1" value={goal} onChange={e=>setGoal(Number(e.target.value))}/></label><label className="field-label">Amount saved (₹)<input type="number" min="0" value={goalSaved} onChange={e=>setGoalSaved(Number(e.target.value))}/></label></div><div className="panel page-panel"><div className="panel-heading"><h3>Keep going!</h3></div><p className="muted-copy">Small, consistent contributions can help you reach your savings goal. Update your saved amount as you put money aside.</p><div className="savings-milestone"><span>Remaining to save</span><b>{money(Math.max(0,goal-goalSaved))}</b></div></div></div>
}
function SettingsPage({income,setIncome,dailyLimit,setDailyLimit}) {
  return <div className="panel page-panel settings-form"><div className="panel-heading"><h3>Personal preferences</h3></div><label className="field-label">Display name<input defaultValue="Zoya Ansari"/></label><label className="field-label">Monthly income (₹)<input type="number" value={income} onChange={e=>setIncome(Number(e.target.value))}/></label><label className="field-label">Daily allowance (₹)<input type="number" value={dailyLimit} onChange={e=>setDailyLimit(Number(e.target.value))}/><small>Changes are saved automatically in this browser.</small></label><div className="notice-box"><Lightbulb/> This college-project demo stores data locally in your browser. It does not connect to a real bank account.</div></div>
}
function Empty({text}) { return <div className="empty-state"><CircleDollarSign size={28}/><p>{text}</p></div> }
function TransactionModal({initial,onClose,onSave}) {
  const [form,setForm]=useState(initial||{description:'',category:'Food',amount:'',date:new Date().toISOString().slice(0,10),type:'expense'})
  const update=(key,value)=>setForm(prev=>({...prev,[key]:value}))
  function submit(e){e.preventDefault();if(!form.description.trim()||Number(form.amount)<=0)return;onSave({...form,amount:Number(form.amount)})}
  return <div className="modal-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose()}}><form className="modal" onSubmit={submit}><div className="modal-heading"><div><h2>{initial?'Edit transaction':'Add transaction'}</h2><p>Enter the details below.</p></div><button type="button" className="icon-btn" onClick={onClose}><X/></button></div><label className="field-label">Description<input autoFocus required value={form.description} onChange={e=>update('description',e.target.value)} placeholder="e.g. Lunch"/></label><div className="form-row"><label className="field-label">Amount (₹)<input required type="number" min="1" value={form.amount} onChange={e=>update('amount',e.target.value)} placeholder="150"/></label><label className="field-label">Type<select value={form.type} onChange={e=>update('type',e.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select></label></div><div className="form-row"><label className="field-label">Category<select value={form.category} onChange={e=>update('category',e.target.value)}>{[...categories,'Income'].map(c=><option key={c}>{c}</option>)}</select></label><label className="field-label">Date<input required type="date" value={form.date} onChange={e=>update('date',e.target.value)}/></label></div><div className="modal-actions"><button type="button" className="secondary-btn" onClick={onClose}>Cancel</button><button className="primary-btn" type="submit"><Check size={15}/> Save transaction</button></div></form></div>
}

export default App
