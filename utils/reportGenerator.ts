
import { formatCurrency } from '../components/VendorUI';

export const generateVendorReportHTML = (
  stats: unknown, 
  chartData: unknown[], 
  period: string, 
  shop: { name: string, logo?: string }, 
  user: unknown
) => {
  const date = new Date().toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  
  const periodLabel = {
    'today': "Aujourd'hui",
    'yesterday': "Hier",
    '7d': "7 derniers jours",
    '30d': "30 derniers jours",
    'custom': "Période personnalisée"
  }[period] || period;

  // Calculs pour le tableau
  const totalSales = chartData.reduce((acc, curr) => acc + (curr.sales || 0), 0);

  return `
    <!DOCTYPE html>
    <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <title>Rapport d'Activité - ${shop.name}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
          
          body { 
            font-family: 'Inter', sans-serif; 
            padding: 40px; 
            color: #1e293b; 
            background: #fff; 
            max-width: 1000px; 
            margin: 0 auto;
            -webkit-print-color-adjust: exact; 
            print-color-adjust: exact;
          }

          /* HEADER */
          .header { 
            display: flex; 
            justify-content: space-between; 
            align-items: center; 
            padding-bottom: 20px; 
            border-bottom: 2px solid #f1f5f9; 
            margin-bottom: 30px;
          }
          .brand-logo {
            display: flex;
            align-items: center;
            gap: 10px;
          }
          .maliba-text { font-size: 24px; font-weight: 900; color: #00b4ff; font-style: italic; text-transform: uppercase; letter-spacing: -1px; }
          .report-title { text-align: right; }
          .report-title h1 { margin: 0; font-size: 24px; text-transform: uppercase; letter-spacing: 1px; color: #0f172a; }
          .report-meta { color: #64748b; font-size: 12px; margin-top: 5px; }

          /* SHOP INFO */
          .shop-info {
            display: flex;
            align-items: center;
            gap: 15px;
            margin-bottom: 30px;
            background: #f8fafc;
            padding: 20px;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
          }
          .shop-logo {
            width: 60px;
            height: 60px;
            border-radius: 50%;
            object-fit: cover;
            background: #fff;
            border: 2px solid #e2e8f0;
          }
          .shop-details h2 { margin: 0 0 5px 0; font-size: 18px; color: #0f172a; }
          .shop-details p { margin: 0; font-size: 13px; color: #64748b; }

          /* KPI GRID */
          .kpi-grid {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 15px;
            margin-bottom: 40px;
          }
          .kpi-card {
            background: #fff;
            border: 1px solid #e2e8f0;
            padding: 15px;
            border-radius: 10px;
            text-align: center;
          }
          .kpi-label { font-size: 10px; text-transform: uppercase; font-weight: 700; color: #94a3b8; letter-spacing: 0.5px; margin-bottom: 5px; }
          .kpi-value { font-size: 20px; font-weight: 800; color: #0f172a; }
          .text-primary { color: #00b4ff; }
          .text-orange { color: #f97316; }
          .text-green { color: #10b981; }

          /* TABLE */
          table { width: 100%; border-collapse: collapse; margin-top: 20px; font-size: 13px; }
          th { text-align: left; padding: 12px 15px; background: #0f172a; color: #fff; font-weight: 600; text-transform: uppercase; font-size: 11px; letter-spacing: 0.5px; }
          th:first-child { border-top-left-radius: 8px; }
          th:last-child { border-top-right-radius: 8px; text-align: right; }
          td { padding: 12px 15px; border-bottom: 1px solid #f1f5f9; color: #334155; }
          td:last-child { text-align: right; font-weight: 600; }
          tr:last-child td { border-bottom: none; }
          tr:nth-child(even) { background-color: #f8fafc; }

          /* FOOTER */
          .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #f1f5f9; text-align: center; font-size: 11px; color: #94a3b8; }
        </style>
      </head>
      <body>
        
        <!-- HEADER -->
        <div class="header">
          <div class="brand-logo">
            <span class="maliba-text">MALIBA</span>
          </div>
          <div class="report-title">
            <h1>Rapport d'Activité</h1>
            <div class="report-meta">Généré le ${date}</div>
          </div>
        </div>

        <!-- SHOP INFO -->
        <div class="shop-info">
          ${shop.logo ? `<img src="${shop.logo}" class="shop-logo" />` : '<div class="shop-logo" style="display:flex;align-items:center;justify-content:center;font-weight:bold;color:#ccc">LOGO</div>'}
          <div class="shop-details">
            <h2>${shop.name}</h2>
            <p>Période : <strong>${periodLabel}</strong></p>
            <p>Vendeur ID : ${user.id.slice(0, 8).toUpperCase()}</p>
          </div>
        </div>

        <!-- KPI SUMMARY -->
        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-label">Chiffre d'Affaires</div>
            <div class="kpi-value text-primary">${(stats.revenue || 0).toLocaleString('fr-FR')} F</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Commandes</div>
            <div class="kpi-value">${stats.ordersCount}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">En Attente</div>
            <div class="kpi-value text-orange">${stats.pendingOrders}</div>
          </div>
          <div class="kpi-card">
            <div class="kpi-label">Nouveaux Clients</div>
            <div class="kpi-value text-green">${stats.newCustomers}</div>
          </div>
        </div>

        <!-- DETAILED TABLE -->
        <h3>Détail par Période</h3>
        <table>
          <thead>
            <tr>
              <th>Date</th>
              <th>Commandes</th>
              <th>Chiffre d'Affaires</th>
            </tr>
          </thead>
          <tbody>
            ${chartData.map(row => `
              <tr>
                <td>${row.name}</td>
                <td>${row.orders}</td>
                <td>${(row.sales || 0).toLocaleString('fr-FR')} FCFA</td>
              </tr>
            `).join('')}
            <!-- TOTAL ROW -->
            <tr style="background:#f1f5f9; font-weight:bold;">
              <td>TOTAL</td>
              <td>${stats.ordersCount}</td>
              <td>${totalSales.toLocaleString('fr-FR')} FCFA</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <p>Ce document est généré automatiquement par la plateforme MALIBA. Pour toute question, contactez le support vendeur.</p>
          <p>MALIBA Sénégal &copy; ${new Date().getFullYear()}</p>
        </div>

        <script>
           window.onload = function() { window.print(); }
        </script>
      </body>
    </html>
  `;
};
