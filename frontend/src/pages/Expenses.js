import React, { useState } from "react";
import { Check, Plus, Trash2, Wallet } from "lucide-react";
import { api, dateLabel, inputDate, money, useData } from "../lib/api";
import {
  EmptyState,
  Dialog,
  FormField,
  PanelTitle,
} from "../components/BakeryUI";
import "../styles/Expenses.css";

export default function Expenses({ refresh, reload, notify }) {
  const [expenses, load, error] = useData("/expenses", refresh);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({
    title: "",
    category: "Raw materials",
    amount: "",
    notes: "",
    spentAt: inputDate(),
  });
  const total = expenses.reduce((sum, item) => sum + item.amount, 0);
  async function submit(e) {
    e.preventDefault();
    try {
      await api("/expenses", { method: "POST", body: JSON.stringify(form) });
      notify("Expense recorded.");
      setForm({
        title: "",
        category: "Raw materials",
        amount: "",
        notes: "",
        spentAt: inputDate(),
      });
      setOpen(false);
      reload();
    } catch (e2) {
      notify(e2.message);
    }
  }
  async function remove() {
    if (!deleting) return;
    try {
      await api(`/expenses/${deleting._id}`, { method: "DELETE" });
      setDeleting(null);
      notify("Expense deleted.");
      reload();
    } catch (e) {
      setDeleting(null);
      notify(e.message);
    }
  }
  return (
    <div className="content-stack">
      {open && (
        <Dialog
          className="expense-entry-dialog"
          onClose={() => setOpen(false)}
          title="Record a little expense"
        >
          <form onSubmit={submit}>
            <div className="form-grid">
              <FormField label="What was it for?">
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Fresh cream"
                />
              </FormField>
              <FormField label="Category">
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {[
                    "Raw materials",
                    "Chocolate",
                    "Butter",
                    "Flour",
                    "Sugar",
                    "Packaging",
                    "Transportation",
                    "Other",
                  ].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Amount (₹)">
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.amount}
                  onChange={(e) => setForm({ ...form, amount: e.target.value })}
                />
              </FormField>
              <FormField label="Date">
                <input
                  type="date"
                  value={form.spentAt}
                  onChange={(e) =>
                    setForm({ ...form, spentAt: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Notes">
                <input
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </FormField>
            </div>
            <div className="form-actions">
              <button className="button primary" type="submit">
                <Check size={16} /> Save expense
              </button>
              <button
                className="button ghost"
                onClick={() => setOpen(false)}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        </Dialog>
      )}
      <div className="expense-summary">
        <span className="summary-icon">
          <Wallet size={19} />
        </span>
        <div>
          <small>RECORDED EXPENSES</small>
          <b>{money(total)}</b>
          <span>Across {expenses.length} entries</span>
        </div>
        <button className="button primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add expense
        </button>
      </div>
      <section className="panel">
        <PanelTitle
          title="Your expenses"
          subtitle="A clear picture of where it goes"
        />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>WHAT FOR</th>
                <th>CATEGORY</th>
                <th>DATE</th>
                <th>NOTES</th>
                <th>AMOUNT</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {expenses.map((item) => (
                <tr key={item._id}>
                  <td>
                    <b>{item.title}</b>
                  </td>
                  <td>
                    <span className="category-chip">{item.category}</span>
                  </td>
                  <td>{dateLabel(item.spentAt)}</td>
                  <td>{item.notes || "—"}</td>
                  <td>
                    <b>{money(item.amount)}</b>
                  </td>
                  <td>
                    <button
                      className="icon-button"
                      title="Delete expense"
                      onClick={() => setDeleting(item)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!expenses.length && (
            <EmptyState
              icon={Wallet}
              title="No expenses recorded"
              text="Add your first expense to get a clearer picture."
            />
          )}
        </div>
      </section>
      {error && <div className="error-box">{error}</div>}
      {deleting && (
        <Dialog
          actions={
            <>
              <button
                className="button ghost"
                onClick={() => setDeleting(null)}
                type="button"
              >
                Cancel
              </button>
              <button className="button primary" onClick={remove} type="button">
                Delete expense
              </button>
            </>
          }
          onClose={() => setDeleting(null)}
          title="Delete expense?"
        >
          <p>Delete “{deleting.title}” from your expenses?</p>
        </Dialog>
      )}
    </div>
  );
}
