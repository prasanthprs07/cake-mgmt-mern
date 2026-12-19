import React, { useState } from "react";
import { CakeSlice, Check, Package, Pencil, Plus, Trash2 } from "lucide-react";
import { api, dateLabel, money, useData } from "../lib/api";
import {
  EmptyState,
  Dialog,
  FormField,
  PanelTitle,
  SearchBox,
} from "../components/BakeryUI";
import "../styles/Products.css";

export default function Products({
  refresh,
  reload,
  notify,
  search,
  setSearch,
}) {
  const [products, load, error] = useData(
    `/products${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    refresh,
  );
  const [editing, setEditing] = useState(null);
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [stockProduct, setStockProduct] = useState(null);
  const [stockAdjustment, setStockAdjustment] = useState("1");
  const blank = {
    name: "",
    category: "Cake",
    sellingPrice: "",
    productionCost: "",
    quantity: "0",
    lowStockThreshold: "5",
    expiresAt: "",
  };
  const [form, setForm] = useState(blank);
  function closeForm() {
    setAdding(false);
    setEditing(null);
    setForm(blank);
  }
  function beginEdit(product) {
    setEditing(product._id);
    setAdding(true);
    setForm({
      ...product,
      expiresAt: product.expiresAt ? product.expiresAt.slice(0, 10) : "",
    });
  }
  async function submit(e) {
    e.preventDefault();
    try {
      await api(editing ? `/products/${editing}` : "/products", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(form),
      });
      notify(editing ? "Product updated." : "Product added to your menu.");
      setEditing(null);
      setAdding(false);
      setForm(blank);
      reload();
    } catch (error) {
      notify(error.message);
    }
  }
  async function remove() {
    if (!deleting) return;
    try {
      await api(`/products/${deleting._id}`, { method: "DELETE" });
      setDeleting(null);
      notify("Product deleted.");
      reload();
    } catch (error) {
      setDeleting(null);
      notify(error.message);
    }
  }
  async function adjust(e) {
    e.preventDefault();
    const adjustment = Number(stockAdjustment);
    if (!Number.isInteger(adjustment) || adjustment === 0) {
      notify("Enter a non-zero whole number for the stock adjustment.");
      return;
    }
    try {
      await api(`/products/${stockProduct._id}/stock`, {
        method: "PATCH",
        body: JSON.stringify({ adjustment }),
      });
      setStockProduct(null);
      notify("Stock updated.");
      reload();
    } catch (error) {
      setStockProduct(null);
      notify(error.message);
    }
  }
  return (
    <div className="content-stack">
      {adding && (
        <Dialog
          className="product-entry-dialog"
          onClose={closeForm}
          title={editing ? "Edit your product" : "Add something delicious"}
        >
          <form onSubmit={submit}>
            <div className="form-grid">
              <FormField label="Product name">
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Sunday chocolate cake"
                />
              </FormField>
              <FormField label="Category">
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option>Cake</option>
                  <option>Brownie</option>
                  <option>Other</option>
                </select>
              </FormField>
              <FormField label="Selling price (₹)">
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.sellingPrice}
                  onChange={(e) =>
                    setForm({ ...form, sellingPrice: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Production cost (₹)">
                <input
                  required
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.productionCost}
                  onChange={(e) =>
                    setForm({ ...form, productionCost: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Stock quantity">
                <input
                  required
                  type="number"
                  min="0"
                  step="1"
                  value={form.quantity}
                  onChange={(e) =>
                    setForm({ ...form, quantity: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Low stock at">
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={form.lowStockThreshold}
                  onChange={(e) =>
                    setForm({ ...form, lowStockThreshold: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Expiry date (optional)">
                <input
                  type="date"
                  value={form.expiresAt || ""}
                  onChange={(e) =>
                    setForm({ ...form, expiresAt: e.target.value })
                  }
                />
              </FormField>
              <FormField label="Availability">
                <select
                  value={String(form.available !== false)}
                  onChange={(e) =>
                    setForm({ ...form, available: e.target.value === "true" })
                  }
                >
                  <option value="true">Available</option>
                  <option value="false">Unavailable</option>
                </select>
              </FormField>
            </div>
            <div className="form-actions">
              <button className="button primary" type="submit">
                <Check size={16} />
                {editing ? "Save changes" : "Add to menu"}
              </button>
              <button
                className="button ghost"
                onClick={closeForm}
                type="button"
              >
                Cancel
              </button>
            </div>
          </form>
        </Dialog>
      )}
      <section className="panel">
        <PanelTitle
          title="Your menu & stock"
          subtitle={`${products.length} lovely thing${products.length !== 1 ? "s" : ""} on the menu`}
          right={
            <div className="table-actions">
              <SearchBox
                value={search}
                onChange={setSearch}
                placeholder="Find a product"
              />
              <button
                className="button secondary"
                onClick={() => {
                  setAdding(true);
                  setEditing(null);
                  setForm(blank);
                }}
              >
                <Plus size={16} /> Add product
              </button>
            </div>
          }
        />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>SELLING PRICE</th>
                <th>MADE FOR</th>
                <th>IN STOCK</th>
                <th>EXPIRY</th>
                <th>STATUS</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {products.map((p) => (
                <tr key={p._id}>
                  <td>
                    <div className="product-cell">
                      <span className="product-thumb">
                        <CakeSlice size={17} />
                      </span>
                      <b>{p.name}</b>
                    </div>
                  </td>
                  <td>{p.category}</td>
                  <td>{money(p.sellingPrice)}</td>
                  <td>{money(p.productionCost)}</td>
                  <td>
                    <button
                      className={`stock-pill ${p.quantity <= p.lowStockThreshold ? "low" : ""}`}
                      title="Adjust stock"
                      onClick={() => {
                        setStockProduct(p);
                        setStockAdjustment("1");
                      }}
                    >
                      {p.quantity} <span>+/-</span>
                    </button>
                  </td>
                  <td>{dateLabel(p.expiresAt)}</td>
                  <td>
                    <span
                      className={`status ${p.available ? "status-paid" : "status-neutral"}`}
                    >
                      {p.available ? "Available" : "Hidden"}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <button title="Edit product" onClick={() => beginEdit(p)}>
                        <Pencil size={15} />
                      </button>
                      <button
                        title="Delete product"
                        onClick={() => setDeleting(p)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!products.length && (
            <EmptyState
              icon={Package}
              title="A fresh menu starts here"
              text="Add your cakes and brownies to see them here."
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
                Delete product
              </button>
            </>
          }
          onClose={() => setDeleting(null)}
          title="Delete product?"
        >
          <p>Delete {deleting.name} from your menu?</p>
        </Dialog>
      )}
      {stockProduct && (
        <Dialog
          actions={
            <>
              <button
                className="button ghost"
                onClick={() => setStockProduct(null)}
                type="button"
              >
                Cancel
              </button>
              <button
                className="button primary"
                form="stock-adjustment"
                type="submit"
              >
                Update stock
              </button>
            </>
          }
          onClose={() => setStockProduct(null)}
          title={`Adjust ${stockProduct.name} stock`}
        >
          <form id="stock-adjustment" onSubmit={adjust}>
            <FormField label="Quantity change (use a negative number to remove)">
              <input
                autoFocus
                required
                step="1"
                type="number"
                value={stockAdjustment}
                onChange={(e) => setStockAdjustment(e.target.value)}
              />
            </FormField>
          </form>
        </Dialog>
      )}
    </div>
  );
}
