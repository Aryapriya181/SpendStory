import { useEffect, useMemo, useState } from "react";

type SavingsGoal = {
  id: number;
  name: string;
  targetAmount: number;
  savedAmount: number;
  deadline: string;
};

type Transaction = {
  id: number;
  title: string;
  category: string;
  date: string;
  amount: number;
  kind: "expense" | "income";
};

const startingTransactions: Transaction[] = [
  { id: 1, title: "Coffee & breakfast", category: "Food", date: "Today", amount: 185, kind: "expense" },
  { id: 2, title: "Metro recharge", category: "Travel", date: "Today", amount: 300, kind: "expense" },
  { id: 3, title: "Monthly allowance", category: "Income", date: "Yesterday", amount: 5000, kind: "income" },
  { id: 4, title: "Notebook", category: "Study", date: "Yesterday", amount: 120, kind: "expense" }
];


function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (quoted) {
      if (char === '"' && text[index + 1] === '"') { cell += '"'; index += 1; }
      else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"' && cell.length === 0) quoted = true;
    else if (char === ",") { row.push(cell); cell = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index += 1;
      row.push(cell); cell = "";
      if (row.some((value) => value.length > 0)) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell);
  if (row.some((value) => value.length > 0)) rows.push(row);
  return rows;
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

function App() {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    try {
      const saved = localStorage.getItem("spendstory-transactions-v1");
      return saved ? JSON.parse(saved) as Transaction[] : startingTransactions;
    } catch {
      return startingTransactions;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("spendstory-transactions-v1", JSON.stringify(transactions));
    } catch {
      // The app remains usable if browser storage is unavailable or full.
    }
  }, [transactions]);
  const [showForm, setShowForm] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<"light" | "dark" | "system">(() => {
    const saved = localStorage.getItem("spendstory-theme-mode");
    return saved === "dark" || saved === "system" ? saved : "light";
  });
  const [compactMode, setCompactMode] = useState(() => localStorage.getItem("spendstory-compact-mode") === "true");
  const [weekStartsOn, setWeekStartsOn] = useState<"sunday" | "monday">(() => localStorage.getItem("spendstory-week-start") === "monday" ? "monday" : "sunday");
  const [accentColor, setAccentColor] = useState(() => localStorage.getItem("spendstory-accent") || "forest");
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>(() => {
    try { return JSON.parse(localStorage.getItem("spendstory-savings-goals-v1") || "[]") as SavingsGoal[]; } catch { return []; }
  });
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalDeadline, setGoalDeadline] = useState("");
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [transactionSearch, setTransactionSearch] = useState("");
  const [transactionTypeFilter, setTransactionTypeFilter] = useState("all");

  useEffect(() => {
    localStorage.setItem("spendstory-compact-mode", String(compactMode));
  }, [compactMode]);

  useEffect(() => {
    localStorage.setItem("spendstory-theme-mode", themeMode);
  }, [themeMode]);

  useEffect(() => {
    localStorage.setItem("spendstory-week-start", weekStartsOn);
  }, [weekStartsOn]);
  useEffect(() => { localStorage.setItem("spendstory-accent", accentColor); }, [accentColor]);
  useEffect(() => {
    try { localStorage.setItem("spendstory-savings-goals-v1", JSON.stringify(savingsGoals)); } catch { /* Keep goals available for this session. */ }
  }, [savingsGoals]);
  const [importMessage, setImportMessage] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [calendarMonth, setCalendarMonth] = useState(localDateKey().slice(0, 7));
  const [selectedCalendarDate, setSelectedCalendarDate] = useState(localDateKey());
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [entryDate, setEntryDate] = useState(localDateKey());
  const [category, setCategory] = useState("Food");
  const [transactionKind, setTransactionKind] = useState<"expense" | "income">("expense");
  const [filter, setFilter] = useState("All");
  const [storyStep, setStoryStep] = useState(0);
  const [insightMonth, setInsightMonth] = useState(localDateKey().slice(0, 7));
  const [monthlyBudgets, setMonthlyBudgets] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem("spendstory-monthly-budgets-v1") || "{}") as Record<string, number>;
    } catch {
      return {};
    }
  });
  const [budgetDraft, setBudgetDraft] = useState("");

  useEffect(() => {
    if (showForm) document.getElementById("expense-entry-form")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [showForm]);

  useEffect(() => {
    try {
      localStorage.setItem("spendstory-monthly-budgets-v1", JSON.stringify(monthlyBudgets));
    } catch {
      // Budget settings remain usable for the current session.
    }
  }, [monthlyBudgets]);

  useEffect(() => {
    setBudgetDraft(monthlyBudgets[insightMonth] ? String(monthlyBudgets[insightMonth]) : "");
  }, [insightMonth, monthlyBudgets]);

  const totals = useMemo(() => {
    const income = transactions.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
    const spent = transactions.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
    return { income, spent, balance: income - spent };
  }, [transactions]);

  const todayKey = localDateKey();
  const monthKey = todayKey.slice(0, 7);
  const datedTransactions = transactions.filter((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.date));
  const calendarFirstDay = new Date(calendarMonth + "-01T12:00:00");
  const calendarDayCount = new Date(calendarFirstDay.getFullYear(), calendarFirstDay.getMonth() + 1, 0).getDate();
  const calendarOffset = weekStartsOn === "monday" ? (calendarFirstDay.getDay() + 6) % 7 : calendarFirstDay.getDay();
  const weekdayLabels = weekStartsOn === "monday" ? ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"] : ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  const calendarCells: (string | null)[] = [
    ...Array.from({ length: calendarOffset }, () => null),
    ...Array.from({ length: calendarDayCount }, (_, index) => calendarMonth + "-" + String(index + 1).padStart(2, "0"))
  ];
  const selectedDayTransactions = datedTransactions.filter((item) => item.date === selectedCalendarDate);
  const selectedDaySpent = selectedDayTransactions.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
  const selectedDayIncome = selectedDayTransactions.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
  const calendarMonthLabel = calendarFirstDay.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  function changeCalendarMonth(offset: number) {
    const next = new Date(calendarFirstDay.getFullYear(), calendarFirstDay.getMonth() + offset, 1);
    const nextMonth = next.getFullYear() + "-" + String(next.getMonth() + 1).padStart(2, "0");
    setCalendarMonth(nextMonth);
    setSelectedCalendarDate(nextMonth + "-01");
  }

  const todaySpent = datedTransactions.filter((item) => item.kind === "expense" && item.date === todayKey).reduce((sum, item) => sum + item.amount, 0);
  const monthSpent = datedTransactions.filter((item) => item.kind === "expense" && item.date.startsWith(monthKey)).reduce((sum, item) => sum + item.amount, 0);

  const visibleTransactions = transactions.filter((item) => {
    const matchesCategory = filter === "All" || (item.kind === "expense" && item.category === filter);
    const matchesType = transactionTypeFilter === "all" || item.kind === transactionTypeFilter;
    const needle = transactionSearch.trim().toLowerCase();
    const matchesSearch = !needle || [item.title, item.category, item.date, item.kind].some((value) => value.toLowerCase().includes(needle));
    return matchesCategory && matchesType && matchesSearch;
  });

  const monthlyCategoryTotals = useMemo(() => {
    const totalsByCategory = datedTransactions
      .filter((item) => item.kind === "expense" && item.date.startsWith(insightMonth))
      .reduce<Record<string, number>>((result, item) => {
        result[item.category] = (result[item.category] || 0) + item.amount;
        return result;
      }, {});
    const total = Object.values(totalsByCategory).reduce((sum, value) => sum + value, 0);
    return Object.entries(totalsByCategory)
      .map(([name, value]) => ({ name, value, percentage: total ? (value / total) * 100 : 0 }))
      .sort((left, right) => right.value - left.value);
  }, [datedTransactions, insightMonth]);
  const insightTotal = monthlyCategoryTotals.reduce((sum, item) => sum + item.value, 0);
  const selectedMonthSpent = insightTotal;
  const selectedMonthBudget = monthlyBudgets[insightMonth] || 0;
  const budgetUsedPercent = selectedMonthBudget > 0 ? (selectedMonthSpent / selectedMonthBudget) * 100 : 0;
  const budgetRemaining = selectedMonthBudget - selectedMonthSpent;
  const selectedMonthTransactions = datedTransactions.filter((item) => item.date.startsWith(insightMonth));
  const reflectionIncome = selectedMonthTransactions.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
  const reflectionExpense = selectedMonthTransactions.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
  const reflectionDays = new Set(selectedMonthTransactions.map((item) => item.date)).size;
  const reflectionAverage = reflectionDays ? reflectionExpense / reflectionDays : 0;
  const topSpendingCategory = monthlyCategoryTotals[0]?.name || "Not enough data";

  function exportTransactions() {
    const headers = ["Title", "Type", "Category", "Date", "Amount (INR)"];
    const safeCell = (value: string | number) => {
      const text = String(value);
      const protectedText = /^[=+@\-\t\r]/.test(text) ? "'" + text : text;
      return '"' + protectedText.replace(/"/g, '""') + '"';
    };
    const rows = transactions.map((item) => [
      item.title,
      item.kind,
      item.category,
      item.date,
      item.amount
    ]);
    const csv = [headers, ...rows].map((row) => row.map(safeCell).join(",")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "spendstory-transactions-" + localDateKey() + ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }


  async function importTransactions(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setImportMessage("This file is larger than 5 MB. Please choose a smaller CSV backup.");
      return;
    }
    try {
      const text = (await file.text()).replace(/^\uFEFF/, "");
      const rows = parseCsv(text);
      const expected = ["title", "type", "category", "date", "amount (inr)"];
      const headers = rows[0]?.map((value) => value.trim().toLowerCase());
      if (!headers || expected.some((header, index) => headers[index] !== header) || headers.length !== expected.length) {
        setImportMessage("This CSV doesn't look like a SpendStory backup. Please use a file exported from SpendStory.");
        return;
      }
      const imported: Transaction[] = [];
      for (const row of rows.slice(1)) {
        if (row.length !== 5) continue;
        const [rawTitle, rawKind, rawCategory, rawDate, rawAmount] = row;
        const kind = rawKind.trim().toLowerCase();
        const numericAmount = Number(rawAmount.trim().replace(/,/g, ""));
        const date = rawDate.trim();
        const parsedDate = /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(date + "T12:00:00") : null;
        const validDate = parsedDate !== null && !Number.isNaN(parsedDate.getTime()) && localDateKey(parsedDate) === date;
        if (!rawTitle.trim() || (kind !== "expense" && kind !== "income") || !rawCategory.trim() || !validDate || !Number.isFinite(numericAmount) || numericAmount <= 0) continue;
        imported.push({
          id: 0,
          title: rawTitle.trim(),
          kind: kind as Transaction["kind"],
          category: rawCategory.trim(),
          date,
          amount: numericAmount
        });
      }
      if (imported.length === 0) {
        setImportMessage("No valid transactions were found in that CSV. Check that dates use YYYY-MM-DD and amounts are positive.");
        return;
      }
      const transactionKey = (item: Transaction) => JSON.stringify([item.title, item.kind, item.category, item.date, item.amount]);
      const seenKeys = new Set(transactions.map(transactionKey));
      const unique = imported.filter((item) => {
        const key = transactionKey(item);
        if (seenKeys.has(key)) return false;
        seenKeys.add(key);
        return true;
      });
      const duplicates = imported.length - unique.length;
      if (unique.length === 0) {
        setImportMessage("Those transactions are already in SpendStory. No duplicates were added.");
        return;
      }
      const confirmed = window.confirm("Import " + unique.length + " transaction(s)? " + duplicates + " duplicate(s) will be skipped. Your existing transactions will be kept.");
      if (!confirmed) return;
      setTransactions((current) => {
        const currentKeys = new Set(current.map(transactionKey));
        const nextId = current.reduce((maximum, item) => Math.max(maximum, item.id), 0) + 1;
        const additions = unique
          .filter((item) => !currentKeys.has(transactionKey(item)))
          .map((item, index) => ({ ...item, id: nextId + index }));
        return [...additions, ...current];
      });
      setImportMessage("Imported " + unique.length + " transaction(s). Existing records were kept; duplicates were skipped.");
    } catch {
      setImportMessage("We couldn't read that file. Please try a valid SpendStory CSV export.");
    }
  }

  function saveSavingsGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const target = Number(goalTarget);
    if (!goalName.trim() || !Number.isFinite(target) || target <= 0) return;
    if (editingGoalId !== null) {
      setSavingsGoals((current) => current.map((goal) => goal.id === editingGoalId ? { ...goal, name: goalName.trim(), targetAmount: target, deadline: goalDeadline } : goal));
    } else {
      setSavingsGoals((current) => [{ id: Date.now(), name: goalName.trim(), targetAmount: target, savedAmount: 0, deadline: goalDeadline }, ...current]);
    }
    setGoalName(""); setGoalTarget(""); setGoalDeadline(""); setEditingGoalId(null); setShowGoalForm(false);
  }

  function contributeToGoal(goal: SavingsGoal) {
    const raw = window.prompt("How much would you like to add to “" + goal.name + "”? (₹)");
    if (raw === null) return;
    const contribution = Number(raw);
    if (!Number.isFinite(contribution) || contribution <= 0) { window.alert("Please enter a valid amount greater than zero."); return; }
    setSavingsGoals((current) => current.map((item) => item.id === goal.id ? { ...item, savedAmount: item.savedAmount + contribution } : item));
  }

  function editSavingsGoal(goal: SavingsGoal) {
    setEditingGoalId(goal.id);
    setGoalName(goal.name);
    setGoalTarget(String(goal.targetAmount));
    setGoalDeadline(goal.deadline);
    setShowGoalForm(true);
  }

  function deleteSavingsGoal(id: number) {
    if (window.confirm("Delete this savings goal?")) setSavingsGoals((current) => current.filter((goal) => goal.id !== id));
  }

  function saveMonthlyBudget(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = Number(budgetDraft);
    if (!Number.isFinite(value) || value <= 0) return;
    setMonthlyBudgets((current) => ({ ...current, [insightMonth]: value }));
  }

  function addTransaction(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return;
    if (editingId !== null) {
      setTransactions((current) => current.map((item) =>
        item.id === editingId
          ? { ...item, title: title.trim(), category, date: entryDate, amount: numericAmount, kind: transactionKind }
          : item
      ));
    } else {
      setTransactions((current) => [
        { id: Date.now(), title: title.trim(), category, date: entryDate, amount: numericAmount, kind: transactionKind },
        ...current
      ]);
    }
    setTitle("");
    setAmount("");
    setEntryDate(localDateKey());
    setCategory("Food");
    setTransactionKind("expense");
    setEditingId(null);
    setShowForm(false);
  }

  function editTransaction(item: Transaction) {
    setEditingId(item.id);
    setTitle(item.title);
    setAmount(String(item.amount));
    setEntryDate(/^\d{4}-\d{2}-\d{2}$/.test(item.date) ? item.date : localDateKey());
    setCategory(item.category);
    setTransactionKind(item.kind);
    setShowForm(true);
  }

  function deleteTransaction(id: number) {
    if (!window.confirm("Delete this transaction? This cannot be undone.")) return;
    setTransactions((current) => current.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setShowForm(false);
      setTitle("");
      setAmount("");
    }
  }

  return (
    <main className={"app-shell accent-" + accentColor + (compactMode ? " compact-mode" : "") + " theme-" + themeMode}>
      <header className="topbar">
        <a className="brand" href="#" aria-label="SpendStory home">
          <img className="brand-mark" src="/spendstory-mark.svg" alt="" />
          <span className="brand-lockup"><span className="brand-name">SpendStory</span><span className="brand-tagline">Every expense has a story.</span></span>
        </a>
        <span className="top-note"><span className="status-dot" /> Your money, in perspective</span>
        <button className="avatar" aria-label="Open settings" title="Settings" onClick={() => setSettingsOpen(true)}>⚙</button>
      </header>

      <section className="hero-banner story-hero">
        <div className="hero-copy">
          <p className="eyebrow">A LITTLE MORE MEANING IN EVERY MONEY DECISION</p>
          <h1 className="">Track. Reflect. <em className="grow-word">Grow.</em></h1>
          <p className="welcome-copy">Spend with purpose. Save with possibility. Find your own balance.</p>
          <button className="hero-link" onClick={() => setShowForm(true)}>Add an expense <span>→</span></button>
          <div className="story-switch" aria-label="Explore the SpendStory philosophy">
            {["Receive","Choose","Nurture"].map((step,index) => <button key={step} className={storyStep===index?"story-dot active":"story-dot"} onClick={() => setStoryStep(index)}>{step}</button>)}
          </div>
        </div>
        <div className="story-scene" aria-label="An illustration of money flowing into thoughtful choices, balance and future growth">
          <div className="scene-sun"></div>
          <div className="scene-hill hill-back"></div><div className="scene-hill hill-front"></div>
          <svg className="story-illustration" viewBox="0 0 440 240" role="img" aria-hidden="true">
            <path className="flow-line" d="M22 155 C90 155 105 70 178 92 S270 188 334 104 S389 76 420 64"/>
            <path d="M30 155 C95 155 108 75 178 92" stroke="#B88B56" strokeWidth="2" strokeDasharray="3 7" fill="none"/>
            <circle cx="30" cy="155" r="12" fill="#F8F3E5" stroke="#B88B56" strokeWidth="3"/>
            <text x="30" y="160" textAnchor="middle" fontSize="13" fill="#315B47">₹</text>
            <g className="balance-scale" transform="translate(178 92)">
              <path d="M0 0V78M-34 78H34M-25 78L0 62L25 78" stroke="#315B47" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M-43 17H43M-32 17L-49 54M-32 17L-15 54M32 17L15 54M32 17L49 54" stroke="#8C9D78" strokeWidth="2.5" strokeLinecap="round"/>
              <path d="M-57 54Q-32 75-7 54M7 54Q32 75 57 54" fill="#D9E2D1" stroke="#66876C" strokeWidth="2"/>
              <circle cx="0" cy="-2" r="7" fill="#C6A16D"/>
            </g>
            <path d="M334 104C324 79 336 52 359 40C375 63 365 91 334 104Z" fill="#789675"/>
            <path d="M335 101L359 40" stroke="#EDF0E4" strokeWidth="2"/>
            <path d="M347 110C355 82 380 72 403 82C394 106 371 119 347 110Z" fill="#A7B995"/>
            <path d="M350 108L403 82" stroke="#EDF0E4" strokeWidth="2"/>
            <path d="M306 134C292 116 271 113 252 127C266 147 287 151 306 134Z" fill="#B9C7A8"/>
            <path d="M303 133L252 127" stroke="#EDF0E4" strokeWidth="2"/>
            <path d="M385 35l4 10 10 4-10 4-4 10-4-10-10-4 10-4 4-10Z" fill="#C4A875"/>
            <circle cx="95" cy="47" r="4" fill="#C4A875"/><circle cx="414" cy="159" r="3" fill="#8DA785"/>
          </svg>
          <div className="scene-caption"><span>✦</span><strong>{["Money comes in.","Give each rupee a purpose.","Make room for tomorrow."][storyStep]}</strong><small>{["Notice what you receive.","Choose what matters today.","Let small habits take root."][storyStep]}</small></div>
        </div>
      </section>

      <section className="summary-grid" aria-label="Money overview">
        <article className="summary-card balance-card">
          <p className="card-label">AVAILABLE BALANCE <span>↗</span></p>
          <p className="big-amount">{money(totals.balance)}</p>
          <p className="card-foot">A snapshot of your money so far</p>
          <div className="balance-decoration" aria-hidden="true">✳</div>
        </article>
        <article className="summary-card">
          <p className="card-label">TOTAL INCOME <span className="mini-icon income-icon">↓</span></p>
          <p className="medium-amount">{money(totals.income)}</p>
          <p className="card-foot">Money coming in</p>
        </article>
        <article className="summary-card">
          <p className="card-label">TOTAL SPENT <span className="mini-icon expense-icon">↑</span></p>
          <p className="medium-amount">{money(totals.spent)}</p>
          <p className="card-foot">Money going out</p>
        </article>
      </section>

      <section className="period-overview" aria-label="Spending totals">
        <article className="period-card"><span className="period-icon">☀</span><div><p>Spent today</p><strong>{money(todaySpent)}</strong></div></article>
        <article className="period-card"><span className="period-icon">◷</span><div><p>Spent this month</p><strong>{money(monthSpent)}</strong></div></article>
      </section>

      <section className="savings-panel panel" aria-label="Savings goals">
        <div className="calendar-heading">
          <div><p className="eyebrow">SMALL STEPS, BIG POSSIBILITIES</p><h2>Savings goals</h2></div>
          <button type="button" className="primary-button" onClick={() => setShowGoalForm((open) => !open)}>{showGoalForm ? "Close" : "+ New goal"}</button>
        </div>
        {showGoalForm && <form className="goal-form" onSubmit={saveSavingsGoal}>
          <strong className="form-edit-heading">{editingGoalId !== null ? "Edit savings goal" : "Create a savings goal"}</strong>
          <label>What are you saving for?<input value={goalName} onChange={(event) => setGoalName(event.target.value)} placeholder="e.g. A new laptop" maxLength={60} required /></label>
          <div className="form-row">
            <label>Target amount (₹)<input type="number" min="1" step="1" value={goalTarget} onChange={(event) => setGoalTarget(event.target.value)} placeholder="30000" required /></label>
            <label>Target date (optional)<input type="date" min={todayKey} value={goalDeadline} onChange={(event) => setGoalDeadline(event.target.value)} /></label>
          </div>
          <button className="primary-button" type="submit">{editingGoalId !== null ? "Save goal changes" : "Create savings goal"}</button>
          {editingGoalId !== null && <button type="button" className="cancel-edit-button" onClick={() => { setEditingGoalId(null); setShowGoalForm(false); setGoalName(""); setGoalTarget(""); setGoalDeadline(""); }}>Cancel editing</button>}
        </form>}
        {savingsGoals.length === 0 ? <p className="budget-empty">Your next big thing starts with a small step. Create a goal to track your progress here.</p> :
          <div className="goal-list">{savingsGoals.map((goal) => {
            const progress = Math.min(100, goal.savedAmount / goal.targetAmount * 100);
            return <article className="goal-card" key={goal.id}>
              <div className="goal-card-top"><div><strong>{goal.name}</strong><span>{goal.deadline ? "Target · " + new Date(goal.deadline + "T12:00:00").toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : "No target date set"}</span></div><div className="goal-actions"><button type="button" className="goal-edit" onClick={() => editSavingsGoal(goal)} aria-label={"Edit " + goal.name}>Edit</button><button type="button" className="goal-delete" onClick={() => deleteSavingsGoal(goal.id)} aria-label={"Delete " + goal.name}>×</button></div></div>
              <div className="goal-amounts"><strong>{money(goal.savedAmount)}</strong><span>of {money(goal.targetAmount)}</span><b>{Math.round(progress)}%</b></div>
              <div className="goal-progress-track" role="progressbar" aria-label={goal.name + " progress"} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}><div className="goal-progress-fill" style={{ width: progress + "%" }} /></div>
              <div className="goal-card-bottom"><span>{goal.savedAmount >= goal.targetAmount ? "Goal reached — wonderful work!" : money(Math.max(0, goal.targetAmount - goal.savedAmount)) + " to go"}</span><button type="button" className="export-button" onClick={() => contributeToGoal(goal)} disabled={goal.savedAmount >= goal.targetAmount}>＋ Add savings</button></div>
            </article>;
          })}</div>}
        <p className="insights-footnote">Savings contributions are tracked separately and do not change your expense totals.</p>
      </section>

      <section className="calendar-panel panel" aria-label="Spending calendar">
        <div className="calendar-heading">
          <div><p className="eyebrow">YOUR MONEY, DAY BY DAY</p><h2>Spending calendar</h2></div>
          <div className="calendar-nav">
            <button type="button" aria-label="Previous month" onClick={() => changeCalendarMonth(-1)}>‹</button>
            <strong>{calendarMonthLabel}</strong>
            <button type="button" aria-label="Next month" onClick={() => changeCalendarMonth(1)}>›</button>
          </div>
        </div>
        <div className="calendar-weekdays">{weekdayLabels.map((day) => <span key={day}>{day}</span>)}</div>
        <div className="calendar-grid">
          {calendarCells.map((day, index) => day ? (
            <button type="button" key={day} className={"calendar-day" + (selectedCalendarDate === day ? " selected" : "") + (day === todayKey ? " today" : "")} onClick={() => setSelectedCalendarDate(day)}>
              <span>{Number(day.slice(-2))}</span>
              {datedTransactions.some((item) => item.date === day) && <i className="calendar-mark" aria-label="Transactions recorded" />}
            </button>
          ) : <span className="calendar-blank" key={"blank-" + index} />)}
        </div>
        <div className="calendar-day-detail">
          <div className="calendar-detail-heading">
            <div><span>SELECTED DAY</span><strong>{new Date(selectedCalendarDate + "T12:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</strong></div>
            <div className="calendar-day-totals"><span>Spent <b>{money(selectedDaySpent)}</b></span><span>Received <b>{money(selectedDayIncome)}</b></span></div>
          </div>
          {selectedDayTransactions.length ? selectedDayTransactions.map((item) => (
            <div className="calendar-transaction" key={item.id}>
              <span>{item.title}<small>{item.category}</small></span>
              <strong className={item.kind === "income" ? "amount-positive" : "amount-negative"}>{item.kind === "income" ? "+" : "−"}{money(item.amount)}</strong>
            </div>
          )) : <p className="calendar-empty">A quiet day. No transactions recorded here yet.</p>}
        </div>
      </section>

      <section className="insights-panel panel" aria-label="Monthly spending insights">
        <div className="insights-heading">
          <div><p className="eyebrow">UNDERSTAND YOUR HABITS</p><h2>Where your money goes</h2></div>
          <label className="month-picker">Month<input type="month" value={insightMonth} onChange={(event) => setInsightMonth(event.target.value)} /></label>
        </div>
        <div className="insights-total"><span>Total expenses</span><strong>{money(insightTotal)}</strong></div>
        {monthlyCategoryTotals.length === 0 ? (
          <p className="insights-empty">No dated expenses for this month yet. Add an expense to start building your monthly picture.</p>
        ) : (
          <div className="category-breakdown">
            {monthlyCategoryTotals.map((item) => (
              <div className="category-row" key={item.name}>
                <div className="category-label"><strong>{item.name}</strong><span>{money(item.value)} · {Math.round(item.percentage)}%</span></div>
                <div className="category-track"><div className="category-fill" style={{ width: item.percentage + "%" }} /></div>
              </div>
            ))}
          </div>
        )}
        <p className="insights-footnote">Based on expenses recorded for the selected month.</p>
      </section>

      <section className="reflection-panel panel" aria-label="Monthly reflection">
        <div className="budget-heading"><div><p className="eyebrow">PAUSE, NOTICE, LEARN</p><h2>Monthly reflection</h2></div><span className="budget-month">{insightMonth}</span></div>
        <p className="reflection-intro">A simple look back at the choices you made this month — without judgement.</p>
        <div className="reflection-grid">
          <div><span>Income recorded</span><strong>{money(reflectionIncome)}</strong></div>
          <div><span>Expenses recorded</span><strong>{money(reflectionExpense)}</strong></div>
          <div><span>Average per active day</span><strong>{money(reflectionAverage)}</strong></div>
          <div><span>Most-used category</span><strong>{topSpendingCategory}</strong></div>
        </div>
        <p className="insights-footnote">{reflectionDays ? "You recorded activity across " + reflectionDays + " day(s). What felt worthwhile this month? What would you like to change next month?" : "Add a few dated transactions to unlock a useful monthly reflection."}</p>
      </section>

      <section className="budget-panel panel" aria-label="Monthly budget tracker">
        <div className="budget-heading">
          <div><p className="eyebrow">A PLAN THAT FEELS RIGHT</p><h2>Monthly budget</h2></div>
          <span className="budget-month">{insightMonth}</span>
        </div>
        <form className="budget-form" onSubmit={saveMonthlyBudget}>
          <label htmlFor="monthly-budget-amount">Set your spending limit (₹)</label>
          <div className="budget-input-row">
            <input id="monthly-budget-amount" type="number" min="1" step="1" value={budgetDraft} onChange={(event) => setBudgetDraft(event.target.value)} placeholder="e.g. 10000" required />
            <button className="primary-button" type="submit">Save budget</button>
          </div>
        </form>
        {selectedMonthBudget > 0 ? (
          <>
            <div className="budget-stats">
              <div><span>Spent</span><strong>{money(selectedMonthSpent)}</strong></div>
              <div><span>Budget</span><strong>{money(selectedMonthBudget)}</strong></div>
              <div><span>{budgetRemaining >= 0 ? "Remaining" : "Over budget"}</span><strong className={budgetRemaining >= 0 ? "budget-positive" : "budget-warning"}>{money(Math.abs(budgetRemaining))}</strong></div>
            </div>
            <div className="budget-progress-track" role="progressbar" aria-label="Monthly budget used" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100, Math.round(budgetUsedPercent))}>
              <div className={"budget-progress-fill" + (budgetUsedPercent >= 100 ? " over" : budgetUsedPercent >= 80 ? " nearing" : "")} style={{ width: Math.min(100, budgetUsedPercent) + "%" }} />
            </div>
            <p className={"budget-message" + (budgetUsedPercent >= 100 ? " warning" : budgetUsedPercent >= 80 ? " nearing" : "")}>
              {budgetUsedPercent >= 100 ? "You've reached this month's limit. Take a moment to review your spending." : budgetUsedPercent >= 80 ? "You're getting close to your monthly limit. Keep an eye on the remaining balance." : "You're within your monthly plan. Keep going at your own pace."}
              <span>{Math.round(budgetUsedPercent)}% used</span>
            </p>
          </>
        ) : (
          <p className="budget-empty">Set a limit for {insightMonth} to start tracking your monthly spending plan.</p>
        )}
      </section>

      <section className="content-grid">
        <article className="panel transactions-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">THE LITTLE DETAILS</p><h2>Recent activity</h2></div>
            <div className="activity-header-actions">
              <label className="import-button">↑ Import CSV<input className="import-file-input" type="file" accept=".csv,text/csv" onChange={importTransactions} /></label>
              <button className="export-button" type="button" onClick={exportTransactions} disabled={transactions.length === 0}>↓ Export CSV</button>
              <button className="primary-button" onClick={() => setShowForm((open) => !open)}>
                <span>{showForm ? "×" : "+"}</span> {showForm ? "Close" : "Add expense"}
              </button>
            </div>
          </div>
          {importMessage && <p className="import-message" role="status">{importMessage}</p>}

          {showForm && (
            <form id="expense-entry-form" className="expense-form" onSubmit={addTransaction}>
              <div className="form-edit-heading">{editingId !== null ? "Edit transaction" : "New transaction"}</div>
              <div className="entry-kind-switch" aria-label="Choose entry type">
                <button type="button" className={transactionKind === "expense" ? "entry-kind active expense-kind" : "entry-kind"} onClick={() => { setTransactionKind("expense"); setCategory("Food"); }}>Expense</button>
                <button type="button" className={transactionKind === "income" ? "entry-kind active income-kind" : "entry-kind"} onClick={() => { setTransactionKind("income"); setCategory("Income"); }}>Income</button>
              </div>
              <label>What was it for?<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder={transactionKind === "income" ? "e.g. Monthly allowance" : "e.g. Lunch with friends"} required /></label>
              <div className="form-row">
                <label>Amount (₹)<input type="number" min="1" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="250" required /></label>
                <label>Date<input type="date" value={entryDate} onChange={(event) => setEntryDate(event.target.value)} required /></label>
                <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}>{transactionKind === "income" ? <><option>Income</option><option>Allowance</option><option>Gift</option><option>Other</option></> : <><option>Food</option><option>Travel</option><option>Study</option><option>Shopping</option><option>Bills</option><option>Other</option></>}</select></label>
              </div>
              <button className="primary-button form-submit" type="submit">{editingId !== null ? "Save changes" : `Save ${transactionKind}`} <span>→</span></button>
              {editingId !== null && <button className="cancel-edit-button" type="button" onClick={() => { setEditingId(null); setShowForm(false); setTitle(""); setAmount(""); }}>Cancel editing</button>}
            </form>
          )}

          <div className="transaction-search-row">
            <label className="transaction-search-label">Search activity<input type="search" value={transactionSearch} onChange={(event) => setTransactionSearch(event.target.value)} placeholder="Search title, category or date..." /></label>
            <label className="transaction-type-label">Type<select value={transactionTypeFilter} onChange={(event) => setTransactionTypeFilter(event.target.value)}><option value="all">All types</option><option value="expense">Expenses</option><option value="income">Income</option></select></label>
          </div>
          <div className="filter-row" aria-label="Filter transactions">
            {["All", "Food", "Travel", "Study", "Shopping", "Bills", "Other"].map((item) => (
              <button key={item} className={filter === item ? "filter-chip active" : "filter-chip"} onClick={() => setFilter(item)}>{item}</button>
            ))}
          </div>

          <div className="transaction-list">
            {visibleTransactions.length === 0 ? <p className="empty-state">No activity in this category yet. Your next entry will show up here.</p> :
              visibleTransactions.map((item) => (
                <div className="transaction" key={item.id}>
                  <div className={"transaction-icon " + item.category.toLowerCase()}>{item.kind === "income" ? "↙" : item.category === "Food" ? "✳" : item.category === "Travel" ? "⌁" : "▤"}</div>
                  <div className="transaction-info"><strong>{item.title}</strong><span>{item.category} · {item.date}</span></div>
                  <div className="transaction-trailing">
                    <strong className={item.kind === "income" ? "amount-positive" : "amount-negative"}>{item.kind === "income" ? "+" : "−"}{money(item.amount)}</strong>
                    <div className="transaction-actions">
                      <button type="button" onClick={() => editTransaction(item)} aria-label={`Edit ${item.title}`}>Edit</button>
                      <button type="button" onClick={() => deleteTransaction(item.id)} aria-label={`Delete ${item.title}`}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
          <p className="demo-note">Sample entries are illustrative. Add an expense to try the interaction.</p>
        </article>

        <aside className="side-column">
          <article className="panel insight-panel">
            <div className="sparkle">✳</div>
            <p className="eyebrow">A GENTLE REMINDER</p>
            <h2>Progress over perfection.</h2>
            <p>Tracking is not about judging every purchase. It is about understanding what matters to you.</p>
            <div className="insight-footer">THE SPENDSTORY WAY <span>↗</span></div>
          </article>
          <article className="quote-card">
            <span className="quote-mark">“</span>
            <p>It's not about spending less. It's about finding your balance.</p>
            <span className="quote-by">A NOTE FROM SPENDSTORY</span>
          </article>
        </aside>
      </section>

      {settingsOpen && (
        <div className="settings-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSettingsOpen(false); }}>
          <section className="settings-dialog" role="dialog" aria-modal="true" aria-labelledby="settings-title">
            <div className="settings-dialog-heading"><div><p className="eyebrow">MAKE IT YOURS</p><h2 id="settings-title">Settings</h2></div><button type="button" className="settings-close" aria-label="Close settings" onClick={() => setSettingsOpen(false)}>×</button></div>
            <div className="setting-row"><div><strong>Appearance</strong><p>Choose the look that feels comfortable. System follows your device setting.</p></div><select value={themeMode} onChange={(event) => setThemeMode(event.target.value as "light" | "dark" | "system")}><option value="light">Light</option><option value="dark">Dark</option><option value="system">System</option></select></div>
            <div className="setting-row"><div><strong>Accent colour</strong><p>Choose a calm highlight colour for your dashboard.</p></div><select value={accentColor} onChange={(event) => setAccentColor(event.target.value)}><option value="forest">Forest</option><option value="sage">Sage</option><option value="ocean">Ocean</option><option value="plum">Plum</option><option value="terracotta">Terracotta</option></select></div>
            <div className="setting-row"><div><strong>Compact dashboard</strong><p>Use a little less space between sections.</p></div><label className="setting-toggle"><input type="checkbox" checked={compactMode} onChange={(event) => setCompactMode(event.target.checked)} /><span /></label></div>
            <div className="setting-row"><div><strong>Calendar week starts</strong><p>Choose the first day shown in your calendar.</p></div><select value={weekStartsOn} onChange={(event) => setWeekStartsOn(event.target.value as "sunday" | "monday")}><option value="sunday">Sunday</option><option value="monday">Monday</option></select></div>
            <div className="settings-note"><strong>Your data stays on this browser.</strong><p>SpendStory currently saves transactions and preferences in this browser only. Use Export CSV to keep a backup before clearing browser data. There is no account sync yet.</p></div>
            <button type="button" className="primary-button settings-done" onClick={() => setSettingsOpen(false)}>Done</button>
          </section>
        </div>
      )}

      <footer className="footer"><span>© 2026 SpendStory</span><span>Every expense has a story. <b>✳</b></span></footer>
    </main>
  );
}

export default App;