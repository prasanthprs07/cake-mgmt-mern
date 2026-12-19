import React, { useEffect, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BadgeIndianRupee,
  CakeSlice,
  ChevronDown,
  CreditCard,
  Package,
  ShoppingBag,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api, dateLabel, money } from "../lib/api";
import { EmptyState } from "../components/BakeryUI";
import "../styles/Dashboard.css";

export default function Dashboard({ refresh }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api("/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  }, [refresh]);
  if (error) return <div className="error-box">{error}</div>;
  if (!data)
    return <div className="loading">Gathering your bakery numbers…</div>;
  const cards = [
    {
      label: "TODAY'S SALES",
      value: money(data.dailySales),
      icon: BadgeIndianRupee,
      note: "Total orders today",
      accent: "green",
    },
    {
      label: "MONTHLY SALES",
      value: money(data.monthlySales),
      icon: TrendingUp,
      note: "Sales this month",
      accent: "mint",
    },
    {
      label: "NET PROFIT",
      value: money(data.netProfit),
      icon: Activity,
      note: "After costs & expenses",
      accent: "sage",
    },
    {
      label: "TO COLLECT",
      value: money(data.pendingPayments),
      icon: CreditCard,
      note: "Pending payments",
      accent: "forest",
    },
  ];
  return (
    <>
      <div className="stats-grid">
        {cards.map(({ label, value, icon: Icon, note, accent }, index) => (
          <article className={`stat-card ${accent}`} key={label}>
            <div className="stat-top">
              <span>{label}</span>
              <span className="stat-icon">
                <Icon size={17} />
              </span>
            </div>
            <strong>{value}</strong>
            <div className="stat-foot">
              <span className="stat-trend">
                {index === 2 ? (
                  <ArrowUpRight size={14} />
                ) : (
                  <ArrowUpRight size={14} />
                )}
              </span>
              {note}
            </div>
          </article>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel sales-panel">
          <div className="panel-header">
            <div>
              <h2>Sales at a glance</h2>
              <p className="muted">A little look at the last six months</p>
            </div>
            <span className="select-pill">
              Last 6 months <ChevronDown size={14} />
            </span>
          </div>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={data.chart}
                margin={{ top: 12, right: 4, left: -18, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#789a70" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#789a70" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e5eee1" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9b928d", fontSize: 12 }}
                  dy={10}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9b928d", fontSize: 11 }}
                  tickFormatter={(v) =>
                    v >= 1000 ? `${Math.round(v / 1000)}k` : v
                  }
                />
                <Tooltip
                  formatter={(v) => money(v)}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #e5eee1",
                    boxShadow: "0 8px 24px #32432f12",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#789a70"
                  strokeWidth={2.5}
                  fill="url(#salesFill)"
                  activeDot={{
                    r: 5,
                    fill: "#789a70",
                    stroke: "#fff",
                    strokeWidth: 3,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="chart-legend">
            <span>
              <i />
              Sales revenue
            </span>
            <span>
              Income <b>{money(data.totalIncome)}</b>
            </span>
          </div>
        </section>
        <section className="panel quick-panel">
          <div className="panel-header">
            <div>
              <h2>At a glance</h2>
              <p className="muted">The month so far</p>
            </div>
            <span className="quick-icon">
              <Activity size={18} />
            </span>
          </div>
          <div className="quick-row">
            <span>
              <span className="quick-dot green-dot" />
              Expenses
            </span>
            <strong>{money(data.expenses)}</strong>
          </div>
          <div className="quick-row">
            <span>
              <span className="quick-dot mint-dot" />
              Customers
            </span>
            <strong>{data.totalCustomers}</strong>
          </div>
          <div className="quick-row">
            <span>
              <span className="quick-dot sage-dot" />
              Orders to collect
            </span>
            <strong>{money(data.pendingPayments)}</strong>
          </div>
          <div className="quick-note">
            <Sparkles size={16} />
            <span>You're doing lovely things. Keep it up!</span>
          </div>
        </section>
      </div>
      <div className="lower-grid">
        <section className="panel">
          <div className="panel-header">
            <div>
              <h2>Recent orders</h2>
              <p className="muted">The latest from your counter</p>
            </div>
            <span className="tiny-link">This month</span>
          </div>
          {data.recentSales.length ? (
            <div className="recent-list">
              {data.recentSales.map((sale) => (
                <div className="recent-item" key={sale._id}>
                  <span className="recent-icon">
                    <CakeSlice size={17} />
                  </span>
                  <span className="recent-name">
                    <b>{sale.customerName}</b>
                    <small>
                      {sale.items.length} item
                      {sale.items.length !== 1 ? "s" : ""} ·{" "}
                      {dateLabel(sale.soldAt)}
                    </small>
                  </span>
                  <span className="recent-value">
                    <b>{money(sale.total)}</b>
                    <small
                      className={`status ${sale.paidAmount >= sale.total ? "status-paid" : "status-pending"}`}
                    >
                      {sale.paidAmount >= sale.total ? "Paid" : "Due"}
                    </small>
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={ShoppingBag}
              title="No orders just yet"
              text="Your first order will show up here."
            />
          )}
        </section>
        <section className="panel inventory-panel">
          <div className="panel-header">
            <div>
              <h2>Stock watch</h2>
              <p className="muted">A little heads-up from your pantry</p>
            </div>
            <span className="stock-count">{data.lowStock.length} alerts</span>
          </div>
          {data.lowStock.length ? (
            <div className="stock-list">
              {data.lowStock.slice(0, 5).map((product) => (
                <div className="stock-item" key={product._id}>
                  <span className="stock-product-icon">
                    <Package size={16} />
                  </span>
                  <span>
                    <b>{product.name}</b>
                    <small>{product.category}</small>
                  </span>
                  <span className="stock-level">{product.quantity} left</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="stock-clear">
              <span>✨</span>
              <b>All stocked up!</b>
              <p>Your shelves are looking lovely.</p>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
