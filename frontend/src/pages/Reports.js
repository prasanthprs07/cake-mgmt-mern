import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  CakeSlice,
  Download,
  FileSpreadsheet,
  Package,
  Users,
  Wallet,
} from "lucide-react";
import ExcelJS from "exceljs";
import { api, dateLabel, inputDate, money } from "../lib/api";
import { EmptyState, FormField, PanelTitle } from "../components/BakeryUI";
import "../styles/Reports.css";

export default function Reports({ notify }) {
  const [from, setFrom] = useState(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .slice(0, 10),
  );
  const [to, setTo] = useState(inputDate());
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api(`/reports?from=${from}&to=${to}`)
      .then((result) => {
        setData(result);
        setError("");
      })
      .catch((e) => setError(e.message));
  }, [from, to]);
  const productSummary = useMemo(() => {
    const rows = new Map();
    for (const sale of data?.sales || [])
      for (const item of sale.items) {
        const row = rows.get(item.name) || {
          name: item.name,
          quantity: 0,
          revenue: 0,
        };
        row.quantity += item.quantity;
        row.revenue += item.unitPrice * item.quantity;
        rows.set(item.name, row);
      }
    return [...rows.values()].sort((a, b) => b.revenue - a.revenue);
  }, [data]);
  const customerSummary = useMemo(() => {
    const rows = new Map();
    for (const sale of data?.sales || []) {
      const row = rows.get(sale.customerName) || {
        name: sale.customerName,
        orders: 0,
        purchases: 0,
        outstanding: 0,
      };
      row.orders += 1;
      row.purchases += sale.total;
      row.outstanding += sale.total - sale.paidAmount;
      rows.set(sale.customerName, row);
    }
    return [...rows.values()].sort((a, b) => b.purchases - a.purchases);
  }, [data]);
  async function exportExcel() {
    if (!data) return;
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "Crumb Ledger";
    workbook.created = new Date();
    const salesRows = data.sales.map((sale) => ({
      Invoice: sale.invoiceNumber,
      Date: dateLabel(sale.soldAt),
      Customer: sale.customerName,
      Products: sale.items
        .map((item) => `${item.name} ×${item.quantity}`)
        .join(", "),
      Subtotal: sale.subtotal,
      Discount: sale.discount,
      Total: sale.total,
      Paid: sale.paidAmount,
      Due: sale.total - sale.paidAmount,
      Status: sale.orderStatus,
    }));
    salesRows.push({
      Invoice: "TOTAL",
      Total: data.totals.revenue,
      Paid: data.sales.reduce((sum, sale) => sum + sale.paidAmount, 0),
      Due: data.sales.reduce(
        (sum, sale) => sum + sale.total - sale.paidAmount,
        0,
      ),
    });
    const expensesRows = data.expenses.map((expense) => ({
      Date: dateLabel(expense.spentAt),
      Description: expense.title,
      Category: expense.category,
      Notes: expense.notes,
      Amount: expense.amount,
    }));
    expensesRows.push({ Description: "TOTAL", Amount: data.totals.expenses });
    const stockRows = data.products.map((product) => ({
      Product: product.name,
      Category: product.category,
      InStock: product.quantity,
      AlertAt: product.lowStockThreshold,
      SellingPrice: product.sellingPrice,
      ProductionCost: product.productionCost,
      Availability: product.available ? "Available" : "Unavailable",
      Expires: dateLabel(product.expiresAt),
    }));
    const productRows = productSummary.map((item) => ({
      Product: item.name,
      QuantitySold: item.quantity,
      Revenue: item.revenue,
    }));
    productRows.push({
      Product: "TOTAL",
      QuantitySold: productSummary.reduce(
        (sum, item) => sum + item.quantity,
        0,
      ),
      Revenue: data.totals.revenue,
    });
    const customerRows = customerSummary.map((item) => ({
      Customer: item.name,
      Orders: item.orders,
      Purchases: item.purchases,
      Outstanding: item.outstanding,
    }));
    customerRows.push({
      Customer: "TOTAL",
      Orders: customerSummary.reduce((sum, item) => sum + item.orders, 0),
      Purchases: data.totals.revenue,
      Outstanding: customerSummary.reduce(
        (sum, item) => sum + item.outstanding,
        0,
      ),
    });
    const summary = workbook.addWorksheet("Summary", {
      views: [{ state: "frozen", ySplit: 4 }],
    });
    summary.mergeCells("A1:B1");
    summary.getCell("A1").value = "CRUMB LEDGER · BAKERY REPORT";
    summary.getCell("A1").font = {
      bold: true,
      size: 16,
      color: { argb: "FF4C6A45" },
    };
    summary.mergeCells("A2:B2");
    summary.getCell("A2").value =
      `Period: ${dateLabel(from)} – ${dateLabel(to)}`;
    summary.addRow([]);
    summary.addRow(["Metric", "Amount"]);
    for (const [label, amount] of [
      ["Sales revenue", data.totals.revenue],
      ["Cost of goods sold", data.totals.costOfGoods],
      ["Gross profit", data.totals.grossProfit],
      ["Expenses", data.totals.expenses],
      ["Net profit", data.totals.netProfit],
    ])
      summary.addRow([label, amount]);
    summary.getRow(4).font = { bold: true, color: { argb: "FFFFFFFF" } };
    summary.getRow(4).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF789A70" },
    };
    summary.getColumn(2).numFmt = '"₹"#,##0.00';
    summary.columns = [{ width: 28 }, { width: 20 }];
    const addSheet = (name, rows) => {
      const sheet = workbook.addWorksheet(name, {
        views: [{ state: "frozen", ySplit: 1 }],
      });
      const keys = Object.keys(rows[0] || {});
      sheet.columns = keys.map((key) => ({
        header: key,
        key,
        width: Math.min(42, Math.max(14, key.length + 4)),
      }));
      if (rows.length) sheet.addRows(rows);
      return sheet;
    };
    const salesSheet = addSheet("Sales", salesRows);
    const expensesSheet = addSheet("Expenses", expensesRows);
    const inventorySheet = addSheet("Inventory", stockRows);
    const productSheet = addSheet("Product sales", productRows);
    const customerSheet = addSheet("Customer sales", customerRows);
    for (const sheet of [
      salesSheet,
      expensesSheet,
      inventorySheet,
      productSheet,
      customerSheet,
    ]) {
      sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      sheet.getRow(1).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: "FF789A70" },
      };
      if (sheet.rowCount > 1)
        sheet.autoFilter = {
          from: { row: 1, column: 1 },
          to: { row: 1, column: sheet.columnCount },
        };
      sheet.eachRow((row, rowNumber) => {
        if (rowNumber > 1 && row.values.includes("TOTAL")) {
          row.font = { bold: true };
          row.eachCell((cell) => {
            cell.border = {
              top: { style: "thin", color: { argb: "FF789A70" } },
            };
          });
        }
      });
      for (const column of sheet.columns) {
        if (
          /price|amount|total|paid|due|revenue|purchases|outstanding/i.test(
            String(column.header),
          )
        )
          column.numFmt = '"₹"#,##0.00';
      }
    }
    const buffer = await workbook.xlsx.writeBuffer();
    const url = URL.createObjectURL(
      new Blob([buffer], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `crumb-ledger-report-${from}-to-${to}.xlsx`;
    anchor.click();
    URL.revokeObjectURL(url);
    notify("Your Excel report is ready.");
  }
  async function backup() {
    try {
      const token = localStorage.getItem("crumb-token");
      const response = await fetch("/api/backup", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Backup could not be downloaded.");
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `crumb-ledger-backup-${inputDate()}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
      notify("Your bakery backup is safely downloaded.");
    } catch (e) {
      notify(e.message);
    }
  }
  return (
    <div className="content-stack">
      <section className="panel report-filter">
        <div>
          <h2>Your bakery, in numbers</h2>
          <p className="muted">
            Choose a time period to see how things are going.
          </p>
        </div>
        <div className="filter-controls">
          <FormField label="From">
            <input
              type="date"
              value={from}
              max={to}
              onChange={(e) => setFrom(e.target.value)}
            />
          </FormField>
          <FormField label="To">
            <input
              type="date"
              value={to}
              min={from}
              onChange={(e) => setTo(e.target.value)}
            />
          </FormField>
          <button
            className="button primary"
            onClick={exportExcel}
            disabled={!data}
          >
            <FileSpreadsheet size={16} /> Export Excel
          </button>
        </div>
      </section>
      {error && <div className="error-box">{error}</div>}
      {data && (
        <>
          <div className="report-stats">
            <div>
              <small>SALES REVENUE</small>
              <b>{money(data.totals.revenue)}</b>
            </div>
            <div>
              <small>COST OF GOODS</small>
              <b>{money(data.totals.costOfGoods)}</b>
            </div>
            <div>
              <small>GROSS PROFIT</small>
              <b>{money(data.totals.grossProfit)}</b>
            </div>
            <div className="profit-card">
              <small>NET PROFIT</small>
              <b>{money(data.totals.netProfit)}</b>
            </div>
          </div>
          <section className="panel">
            <PanelTitle
              title="Sales report"
              subtitle={`${data.sales.length} orders in this period`}
            />
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>INVOICE</th>
                    <th>DATE</th>
                    <th>CUSTOMER</th>
                    <th>PRODUCTS</th>
                    <th>TOTAL</th>
                    <th>PAID</th>
                    <th>DUE</th>
                  </tr>
                </thead>
                <tbody>
                  {data.sales.map((sale) => (
                    <tr key={sale._id}>
                      <td>
                        <b className="invoice-no">{sale.invoiceNumber}</b>
                      </td>
                      <td>{dateLabel(sale.soldAt)}</td>
                      <td>{sale.customerName}</td>
                      <td>
                        {sale.items
                          .map((i) => `${i.name} ×${i.quantity}`)
                          .join(", ")}
                      </td>
                      <td>{money(sale.total)}</td>
                      <td>{money(sale.paidAmount)}</td>
                      <td>{money(sale.total - sale.paidAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!data.sales.length && (
                <EmptyState
                  icon={BarChart3}
                  title="No sales in this period"
                  text="Your next order will show up in your reports."
                />
              )}
            </div>
          </section>
          <div className="report-lower">
            <section className="panel">
              <PanelTitle
                title="Product-wise sales"
                subtitle="Units sold and revenue by product"
              />
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>PRODUCT</th>
                      <th>QUANTITY SOLD</th>
                      <th>REVENUE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productSummary.map((item) => (
                      <tr key={item.name}>
                        <td>{item.name}</td>
                        <td>{item.quantity}</td>
                        <td>{money(item.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!productSummary.length && (
                  <EmptyState
                    icon={CakeSlice}
                    title="No product sales"
                    text="Product sales will appear here."
                  />
                )}
              </div>
            </section>
            <section className="panel">
              <PanelTitle
                title="Customer-wise sales"
                subtitle="Purchases and outstanding balance"
              />
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>CUSTOMER</th>
                      <th>ORDERS</th>
                      <th>PURCHASES</th>
                      <th>DUE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerSummary.map((item) => (
                      <tr key={item.name}>
                        <td>{item.name}</td>
                        <td>{item.orders}</td>
                        <td>{money(item.purchases)}</td>
                        <td>{money(item.outstanding)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!customerSummary.length && (
                  <EmptyState
                    icon={Users}
                    title="No customer sales"
                    text="Customer totals will appear here."
                  />
                )}
              </div>
            </section>
            <section className="panel">
              <PanelTitle
                title="Expense report"
                subtitle={`${data.expenses.length} entries`}
              />
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>DATE</th>
                      <th>EXPENSE</th>
                      <th>CATEGORY</th>
                      <th>AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.expenses.slice(0, 12).map((e) => (
                      <tr key={e._id}>
                        <td>{dateLabel(e.spentAt)}</td>
                        <td>{e.title}</td>
                        <td>{e.category}</td>
                        <td>{money(e.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!data.expenses.length && (
                  <EmptyState
                    icon={Wallet}
                    title="No expenses"
                    text="No expenses found for this period."
                  />
                )}
              </div>
            </section>
            <section className="panel">
              <PanelTitle
                title="Inventory report"
                subtitle={`${data.products.length} products`}
              />
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>PRODUCT</th>
                      <th>STOCK</th>
                      <th>VALUE (COST)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.products.map((p) => (
                      <tr key={p._id}>
                        <td>{p.name}</td>
                        <td>
                          {p.quantity}
                          {p.quantity <= p.lowStockThreshold && (
                            <span className="low-indicator"> · Low</span>
                          )}
                        </td>
                        <td>{money(p.quantity * p.productionCost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!data.products.length && (
                  <EmptyState
                    icon={Package}
                    title="No inventory yet"
                    text="Add products to see your stock report."
                  />
                )}
              </div>
            </section>
          </div>
        </>
      )}
      <section className="backup-card">
        <span className="backup-icon">
          <Download size={19} />
        </span>
        <div>
          <b>Keep a copy of your bakery data</b>
          <p>
            Download your products, orders, customers, and expenses as a JSON
            backup.
          </p>
        </div>
        <button className="button secondary" onClick={backup}>
          <Download size={16} /> Download backup
        </button>
      </section>
    </div>
  );
}
