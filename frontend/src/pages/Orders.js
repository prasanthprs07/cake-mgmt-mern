import React, { useState } from "react";
import { Check, Plus, Printer, Receipt, ShoppingBag, X } from "lucide-react";
import { api, dateLabel, money, useData } from "../lib/api";
import {
  Dialog,
  EmptyState,
  FormField,
  PanelTitle,
  SearchBox,
} from "../components/BakeryUI";
import "../styles/Orders.css";

export default function Orders({ refresh, reload, notify, search, setSearch }) {
  const [sales, load, error] = useData("/sales", refresh);
  const [customers] = useData("/customers", refresh);
  const [products] = useData("/products", refresh);
  const [selectedBill, setSelectedBill] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [lines, setLines] = useState([{ productId: "", quantity: 1 }]);
  const [form, setForm] = useState({
    customerId: "",
    customerName: "",
    discount: 0,
    paidAmount: "",
    paymentMethod: "Cash",
    orderStatus: "New",
  });
  const filtered = sales.filter((s) =>
    `${s.invoiceNumber} ${s.customerName}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  const subtotal = lines.reduce((sum, line) => {
    const p = products.find((x) => x._id === line.productId);
    return sum + (p?.sellingPrice || 0) * (Number(line.quantity) || 0);
  }, 0);
  const total = Math.max(0, subtotal - (Number(form.discount) || 0));
  async function submit(e) {
    e.preventDefault();
    try {
      await api("/sales", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          paidAmount: form.paidAmount === "" ? total : Number(form.paidAmount),
          items: lines
            .filter((line) => line.productId)
            .map((line) => ({
              productId: line.productId,
              quantity: Number(line.quantity),
            })),
        }),
      });
      notify("Your order is in the books!");
      setFormOpen(false);
      setForm({
        customerId: "",
        customerName: "",
        discount: 0,
        paidAmount: "",
        paymentMethod: "Cash",
        orderStatus: "New",
      });
      setLines([{ productId: "", quantity: 1 }]);
      reload();
    } catch (e2) {
      notify(e2.message);
    }
  }
  async function update(sale, field, value) {
    try {
      await api(`/sales/${sale._id}`, {
        method: "PATCH",
        body: JSON.stringify({ [field]: value }),
      });
      notify("Order updated.");
      reload();
    } catch (e) {
      notify(e.message);
    }
  }
  function invoice() {
    window.print();
  }
  return (
    <div className="content-stack">
      {formOpen && (
        <Dialog
          className="order-entry-dialog"
          onClose={() => setFormOpen(false)}
          title="A new sweet order"
        >
          <p className="muted order-entry-subtitle">
            Add the details and we’ll take care of your stock.
          </p>
          <form onSubmit={submit} className="order-entry-form">
            <div className="form-grid">
              <FormField label="Customer">
                <select
                  value={form.customerId}
                  onChange={(e) =>
                    setForm({ ...form, customerId: e.target.value })
                  }
                >
                  <option value="">Walk-in customer</option>
                  {customers.map((c) => (
                    <option value={c._id} key={c._id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </FormField>
              {!form.customerId && (
                <FormField label="Customer name (optional)">
                  <input
                    value={form.customerName}
                    onChange={(e) =>
                      setForm({ ...form, customerName: e.target.value })
                    }
                    placeholder="Walk-in customer"
                  />
                </FormField>
              )}
              <FormField label="Payment method">
                <select
                  value={form.paymentMethod}
                  onChange={(e) =>
                    setForm({ ...form, paymentMethod: e.target.value })
                  }
                >
                  {["Cash", "UPI", "Card", "Bank transfer", "Other"].map(
                    (x) => (
                      <option key={x}>{x}</option>
                    ),
                  )}
                </select>
              </FormField>
              <FormField label="Order status">
                <select
                  value={form.orderStatus}
                  onChange={(e) =>
                    setForm({ ...form, orderStatus: e.target.value })
                  }
                >
                  {["New", "Preparing", "Ready", "Delivered"].map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </FormField>
            </div>
            <div className="line-items">
              <div className="line-head">
                <b>What are we baking?</b>
                <button
                  type="button"
                  className="text-button"
                  onClick={() =>
                    setLines([...lines, { productId: "", quantity: 1 }])
                  }
                >
                  <Plus size={15} /> Add another
                </button>
              </div>
              {lines.map((line, i) => (
                <div className="order-line" key={i}>
                  <select
                    required
                    value={line.productId}
                    onChange={(e) =>
                      setLines(
                        lines.map((x, index) =>
                          index === i ? { ...x, productId: e.target.value } : x,
                        ),
                      )
                    }
                  >
                    <option value="">Choose a product</option>
                    {products
                      .filter(
                        (p) =>
                          p.available &&
                          (p.quantity > 0 || p._id === line.productId),
                      )
                      .map((p) => (
                        <option key={p._id} value={p._id}>
                          {p.name} · {money(p.sellingPrice)} · {p.quantity} in
                          stock
                        </option>
                      ))}
                  </select>
                  <input
                    required
                    aria-label="Quantity"
                    type="number"
                    min="1"
                    step="1"
                    value={line.quantity}
                    onChange={(e) =>
                      setLines(
                        lines.map((x, index) =>
                          index === i ? { ...x, quantity: e.target.value } : x,
                        ),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="icon-button danger-icon"
                    aria-label="Remove item"
                    onClick={() =>
                      setLines(
                        lines.length > 1
                          ? lines.filter((_, index) => index !== i)
                          : [{ productId: "", quantity: 1 }],
                      )
                    }
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}
            </div>
            <div className="order-totals">
              <FormField label="Discount (₹)">
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.discount}
                  onChange={(e) =>
                    setForm({ ...form, discount: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Paid now (₹)">
                <input
                  type="number"
                  min="0"
                  max={total}
                  step="0.01"
                  placeholder={String(total)}
                  value={form.paidAmount}
                  onChange={(e) =>
                    setForm({ ...form, paidAmount: e.target.value })
                  }
                />
              </FormField>
              <div className="total-preview">
                <span>Order total</span>
                <b>{money(total)}</b>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="button primary">
                <Check size={16} />
                Save order & update stock
              </button>
              <button
                type="button"
                className="button ghost"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </Dialog>
      )}
      <section className="panel">
        <PanelTitle
          title="Your orders"
          subtitle={`${sales.length} order${sales.length !== 1 ? "s" : ""} recorded`}
          right={
            <div className="table-actions">
              <SearchBox
                value={search}
                onChange={setSearch}
                placeholder="Invoice or customer"
              />
              <button
                className="button secondary"
                onClick={() => setFormOpen(true)}
              >
                <Plus size={16} /> New order
              </button>
            </div>
          }
        />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>CUSTOMER</th>
                <th>DATE</th>
                <th>ORDER</th>
                <th>PAYMENT</th>
                <th>TOTAL</th>
                <th>PAID / DUE</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((sale) => (
                <tr key={sale._id}>
                  <td>
                    <b className="invoice-no">{sale.invoiceNumber}</b>
                    <small className="table-sub">
                      {sale.items
                        .map((i) => `${i.name} ×${i.quantity}`)
                        .join(", ")}
                    </small>
                  </td>
                  <td>{sale.customerName}</td>
                  <td>{dateLabel(sale.soldAt)}</td>
                  <td>
                    <select
                      className={`status-select ${sale.orderStatus.toLowerCase()}`}
                      value={sale.orderStatus}
                      onChange={(e) =>
                        update(sale, "orderStatus", e.target.value)
                      }
                    >
                      {["New", "Preparing", "Ready", "Delivered"].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </td>
                  <td>{sale.paymentMethod}</td>
                  <td>
                    <b>{money(sale.total)}</b>
                  </td>
                  <td>
                    <b>{money(sale.paidAmount)}</b>
                    <small className="table-sub">
                      {sale.total > sale.paidAmount
                        ? `${money(sale.total - sale.paidAmount)} due`
                        : "Settled"}
                    </small>
                  </td>
                  <td>
                    <button
                      className="icon-button"
                      title="View bill"
                      aria-label={`View bill ${sale.invoiceNumber}`}
                      onClick={() => setSelectedBill(sale)}
                    >
                      <Receipt size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!filtered.length && (
            <EmptyState
              icon={ShoppingBag}
              title="No orders found"
              text="A fresh order will appear here."
            />
          )}
        </div>
      </section>
      {error && <div className="error-box">{error}</div>}
      {selectedBill && (
        <Dialog
          actions={
            <>
              <button
                className="button ghost"
                onClick={() => setSelectedBill(null)}
                type="button"
              >
                Close
              </button>
              <button
                className="button primary"
                onClick={invoice}
                type="button"
              >
                <Printer size={16} /> Print bill
              </button>
            </>
          }
          className="bill-dialog"
          onClose={() => setSelectedBill(null)}
          title={`Bill · ${selectedBill.invoiceNumber}`}
        >
          <div className="bill-heading">
            <div>
              <h3>Crumb Ledger</h3>
              <p>A little sweetness, made with love.</p>
            </div>
            <div>
              <b>{selectedBill.invoiceNumber}</b>
              <span>{dateLabel(selectedBill.soldAt)}</span>
            </div>
          </div>
          <p className="bill-customer">
            <span>Bill to</span>
            <b>{selectedBill.customerName}</b>
          </p>
          <div className="table-scroll">
            <table className="bill-items">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Qty</th>
                  <th className="bill-number">Price</th>
                  <th className="bill-number">Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedBill.items.map((item) => (
                  <tr key={`${item.productId}-${item.name}`}>
                    <td>{item.name}</td>
                    <td>{item.quantity}</td>
                    <td className="bill-number">{money(item.unitPrice)}</td>
                    <td className="bill-number">
                      {money(item.unitPrice * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bill-totals">
            <span>Subtotal</span>
            <b>{money(selectedBill.subtotal)}</b>
            <span>Discount</span>
            <b>{money(selectedBill.discount)}</b>
            <span>Total</span>
            <b>{money(selectedBill.total)}</b>
            <span>Paid</span>
            <b>{money(selectedBill.paidAmount)}</b>
            <span>Due</span>
            <b>{money(selectedBill.total - selectedBill.paidAmount)}</b>
          </div>
          <p className="bill-thanks">
            Thank you for supporting a small bakery!
          </p>
        </Dialog>
      )}
    </div>
  );
}
