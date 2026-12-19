import React, { useState } from "react";
import { Check, ClipboardList, Pencil, Plus, Users, X } from "lucide-react";
import { api, dateLabel, money, useData } from "../lib/api";
import {
  EmptyState,
  FormCard,
  FormField,
  PanelTitle,
  SearchBox,
} from "../components/BakeryUI";
import "../styles/Customers.css";

export default function Customers({
  refresh,
  reload,
  notify,
  search,
  setSearch,
}) {
  const [customers, load, error] = useData(
    `/customers${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    refresh,
  );
  const [sales] = useData("/sales", refresh);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [historyCustomer, setHistoryCustomer] = useState(null);
  const [form, setForm] = useState({ name: "", mobile: "", address: "" });
  function edit(customer) {
    setEditing(customer._id);
    setForm({
      name: customer.name,
      mobile: customer.mobile || "",
      address: customer.address || "",
    });
    setOpen(true);
  }
  async function submit(e) {
    e.preventDefault();
    try {
      await api(editing ? `/customers/${editing}` : "/customers", {
        method: editing ? "PATCH" : "POST",
        body: JSON.stringify(form),
      });
      notify(editing ? "Customer details updated." : "Customer added.");
      setForm({ name: "", mobile: "", address: "" });
      setOpen(false);
      setEditing(null);
      reload();
    } catch (e2) {
      notify(e2.message);
    }
  }
  return (
    <div className="content-stack">
      {open && (
        <FormCard
          id="new-customer"
          title={editing ? "Update customer" : "Add a lovely customer"}
          onSubmit={submit}
          submitLabel={editing ? "Save changes" : "Add customer"}
          onCancel={() => {
            setOpen(false);
            setEditing(null);
          }}
        >
          <FormField label="Full name">
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </FormField>
          <FormField label="Mobile number">
            <input
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
            />
          </FormField>
          <FormField label="Address">
            <input
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </FormField>
        </FormCard>
      )}
      {historyCustomer && (
        <section className="panel">
          <PanelTitle
            title={`${historyCustomer.name} · order history`}
            subtitle="Their purchases and payment status"
            right={
              <button
                className="icon-button"
                onClick={() => setHistoryCustomer(null)}
                aria-label="Close history"
              >
                <X size={17} />
              </button>
            }
          />
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>INVOICE</th>
                  <th>DATE</th>
                  <th>ITEMS</th>
                  <th>TOTAL</th>
                  <th>PAID</th>
                  <th>DUE</th>
                </tr>
              </thead>
              <tbody>
                {sales
                  .filter((sale) => sale.customer?._id === historyCustomer._id)
                  .map((sale) => (
                    <tr key={sale._id}>
                      <td>{sale.invoiceNumber}</td>
                      <td>{dateLabel(sale.soldAt)}</td>
                      <td>
                        {sale.items
                          .map((item) => `${item.name} ×${item.quantity}`)
                          .join(", ")}
                      </td>
                      <td>{money(sale.total)}</td>
                      <td>{money(sale.paidAmount)}</td>
                      <td>{money(sale.total - sale.paidAmount)}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
            {!sales.some(
              (sale) => sale.customer?._id === historyCustomer._id,
            ) && (
              <EmptyState
                icon={ClipboardList}
                title="No orders yet"
                text="This customer's purchases will appear here."
              />
            )}
          </div>
        </section>
      )}
      <section className="panel">
        <PanelTitle
          title="Your people"
          subtitle={`${customers.length} customer${customers.length !== 1 ? "s" : ""} in your corner`}
          right={
            <div className="table-actions">
              <SearchBox
                value={search}
                onChange={setSearch}
                placeholder="Find a customer"
              />
              <button
                className="button secondary"
                onClick={() => {
                  setOpen(true);
                  setEditing(null);
                  setForm({ name: "", mobile: "", address: "" });
                }}
              >
                <Plus size={16} /> Add customer
              </button>
            </div>
          }
        />
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>CUSTOMER</th>
                <th>MOBILE</th>
                <th>ADDRESS</th>
                <th>ORDERS</th>
                <th>TOTAL PURCHASES</th>
                <th>OUTSTANDING</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c._id}>
                  <td>
                    <div className="customer-cell">
                      <span>{c.name.slice(0, 1).toUpperCase()}</span>
                      <b>{c.name}</b>
                    </div>
                  </td>
                  <td>{c.mobile || "—"}</td>
                  <td className="address-cell">{c.address || "—"}</td>
                  <td>{c.orders || 0}</td>
                  <td>{money(c.purchases)}</td>
                  <td className={c.outstanding ? "due-text" : ""}>
                    {money(c.outstanding)}
                  </td>
                  <td>
                    <div className="row-actions">
                      <button
                        title="View purchase history"
                        onClick={() => setHistoryCustomer(c)}
                      >
                        <ClipboardList size={15} />
                      </button>
                      <button title="Edit customer" onClick={() => edit(c)}>
                        <Pencil size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!customers.length && (
            <EmptyState
              icon={Users}
              title="Your regulars are waiting"
              text="Add a customer to keep their details handy."
            />
          )}
        </div>
      </section>
      {error && <div className="error-box">{error}</div>}
    </div>
  );
}
