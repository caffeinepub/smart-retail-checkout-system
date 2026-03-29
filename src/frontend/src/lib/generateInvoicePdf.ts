import type { Invoice } from "../backend";

export function generateInvoicePdf(invoice: Invoice) {
  const date = new Date(Number(invoice.timestamp) / 1000000);

  // Create PDF content as HTML
  const content = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice #${invoice.id}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          max-width: 800px;
          margin: 40px auto;
          padding: 20px;
          color: #333;
        }
        .header {
          text-align: center;
          margin-bottom: 40px;
          border-bottom: 2px solid #333;
          padding-bottom: 20px;
        }
        .header h1 {
          margin: 0;
          font-size: 32px;
        }
        .invoice-info {
          margin-bottom: 30px;
        }
        .invoice-info p {
          margin: 5px 0;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th, td {
          padding: 12px;
          text-align: left;
          border-bottom: 1px solid #ddd;
        }
        th {
          background-color: #f5f5f5;
          font-weight: bold;
        }
        .text-right {
          text-align: right;
        }
        .total-row {
          font-weight: bold;
          font-size: 18px;
          border-top: 2px solid #333;
        }
        .footer {
          text-align: center;
          margin-top: 40px;
          padding-top: 20px;
          border-top: 1px solid #ddd;
          color: #666;
          font-size: 12px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Smart Retail POS</h1>
        <p>Invoice</p>
      </div>
      
      <div class="invoice-info">
        <p><strong>Invoice Number:</strong> ${invoice.id}</p>
        <p><strong>Date:</strong> ${date.toLocaleDateString()}</p>
        <p><strong>Time:</strong> ${date.toLocaleTimeString()}</p>
      </div>
      
      <table>
        <thead>
          <tr>
            <th>Product Code</th>
            <th class="text-right">Quantity</th>
            <th class="text-right">Unit Price</th>
            <th class="text-right">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${invoice.items
            .map(
              (item) => `
            <tr>
              <td>${item.productCode}</td>
              <td class="text-right">${item.quantity}</td>
              <td class="text-right">$${(Number(item.price) / 100).toFixed(2)}</td>
              <td class="text-right">$${((Number(item.quantity) * Number(item.price)) / 100).toFixed(2)}</td>
            </tr>
          `,
            )
            .join("")}
        </tbody>
        <tfoot>
          <tr class="total-row">
            <td colspan="3">Total Amount</td>
            <td class="text-right">$${(Number(invoice.total) / 100).toFixed(2)}</td>
          </tr>
        </tfoot>
      </table>
      
      <div class="footer">
        <p>Thank you for your business!</p>
        <p>Smart Retail POS - Built with caffeine.ai</p>
      </div>
    </body>
    </html>
  `;

  // Create a blob and download
  const blob = new Blob([content], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `invoice-${invoice.id}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  // Also open in new window for printing
  const printWindow = window.open("", "_blank");
  if (printWindow) {
    printWindow.document.write(content);
    printWindow.document.close();
  }
}
