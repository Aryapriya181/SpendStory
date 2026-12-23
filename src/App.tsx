import { useMemo, useState } from "react";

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

const money = (amount: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);

function App() {
  const [transactions, setTransactions] = useState(startingTransactions);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [filter, setFilter] = useState("All");

  const totals = useMemo(() => {
    const income = transactions.filter((item) => item.kind === "income").reduce((sum, item) => sum + item.amount, 0);
    const spent = transactions.filter((item) => item.kind === "expense").reduce((sum, item) => sum + item.amount, 0);
    return { income, spent, balance: income - spent };
  }, [transactions]);

  const visibleTransactions = transactions.filter((item) =>
    filter === "All" ? true : item.kind === "expense" && item.category === filter
  );

  function addExpense(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!title.trim() || !Number.isFinite(numericAmount) || numericAmount <= 0) return;
    setTransactions((current) => [
      { id: Date.now(), title: title.trim(), category, date: "Just now", amount: numericAmount, kind: "expense" },
      ...current
    ]);
    setTitle("");
    setAmount("");
    setCategory("Food");
    setShowForm(false);
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="SpendStory home">
          <img className="brand-mark" src="/spendstory-mark.svg" alt="" />
          <span className="brand-lockup"><span className="brand-name">SpendStory</span><span className="brand-tagline">Every expense has a story.</span></span>
        </a>
        <span className="top-note"><span className="status-dot" /> Your money, in perspective</span>
        <button className="avatar" aria-label="Profile">A</button>
      </header>

      <section className="welcome">
        <div>
          <p className="eyebrow">YOUR MONEY, YOUR STORY</p>
          <h1>A little more clarity.<br /><em>A lot more balance.</em></h1>
          <p className="welcome-copy">Understand your money. Find your balance.</p>
        </div>
        <div className="month-pill"><span>◷</span> December 2026</div>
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

      <section className="content-grid">
        <article className="panel transactions-panel">
          <div className="panel-heading">
            <div><p className="eyebrow">THE LITTLE DETAILS</p><h2>Recent activity</h2></div>
            <button className="primary-button" onClick={() => setShowForm((open) => !open)}>
              <span>{showForm ? "×" : "+"}</span> {showForm ? "Close" : "Add expense"}
            </button>
          </div>

          {showForm && (
            <form className="expense-form" onSubmit={addExpense}>
              <label>What was it for?<input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Lunch with friends" required /></label>
              <div className="form-row">
                <label>Amount (₹)<input type="number" min="1" step="1" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="250" required /></label>
                <label>Category<select value={category} onChange={(event) => setCategory(event.target.value)}><option>Food</option><option>Travel</option><option>Study</option><option>Shopping</option><option>Bills</option><option>Other</option></select></label>
              </div>
              <button className="primary-button form-submit" type="submit">Save expense <span>→</span></button>
            </form>
          )}

          <div className="filter-row" aria-label="Filter transactions">
            {["All", "Food", "Travel", "Study", "Shopping"].map((item) => (
              <button key={item} className={filter === item ? "filter-chip active" : "filter-chip"} onClick={() => setFilter(item)}>{item}</button>
            ))}
          </div>

          <div className="transaction-list">
            {visibleTransactions.length === 0 ? <p className="empty-state">No activity in this category yet. Your next entry will show up here.</p> :
              visibleTransactions.map((item) => (
                <div className="transaction" key={item.id}>
                  <div className={"transaction-icon " + item.category.toLowerCase()}>{item.kind === "income" ? "↙" : item.category === "Food" ? "✳" : item.category === "Travel" ? "⌁" : "▤"}</div>
                  <div className="transaction-info"><strong>{item.title}</strong><span>{item.category} · {item.date}</span></div>
                  <strong className={item.kind === "income" ? "amount-positive" : "amount-negative"}>{item.kind === "income" ? "+" : "−"}{money(item.amount)}</strong>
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

      <footer className="footer"><span>© 2026 SpendStory</span><span>Every expense has a story. <b>✳</b></span></footer>
    </main>
  );
}

export default App;