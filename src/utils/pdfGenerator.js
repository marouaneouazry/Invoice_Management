import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export const generateInvoicePDF = (facture, client, articles) => {
  const doc = new jsPDF();
  
  // Header - Company Info (Left)
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("TechStore Maroc", 20, 20);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("123 Rue Example, Casablanca", 20, 28);
  doc.text("Tel: +212 5 22 00 00 00", 20, 35);
  doc.text("Email: contact@techstore.ma", 20, 42);
  
  // Header - Invoice Info (Right)
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text(`INVOICE #${facture.number || facture.id || "N/A"}`, 140, 20);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Date: ${new Date(facture.date_creation).toLocaleDateString()}`, 140, 28);
  doc.text(`Status: ${facture.statut}`, 140, 35);
  
  // Client Information
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("CLIENT INFORMATION", 20, 60);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  if (client) {
    doc.text(`Name: ${client.nom || "N/A"}`, 20, 70);
    doc.text(`Email: ${client.email || "N/A"}`, 20, 78);
    doc.text(`Phone: ${client.tel || "N/A"}`, 20, 86);
    doc.text(`Address: ${client.adresse || "N/A"}`, 20, 94);
  }
  
  // Articles Table
  const tableData = facture.articles && facture.articles.map((line) => {
    const article = articles.find(a => a.id == line.article_id);
    const unitPrice = article ? article.prix_unitaire : 0;
    const quantity = line.qte || 0;
    const total = unitPrice * quantity;
    const discount = line.discount || 0;
    const discountedTotal = discount > 0 ? total - (total * discount / 100) : total;
    return [
      article ? article.designation : "N/A",
      quantity,
      `${unitPrice} DH`,
      discount > 0 ? `${discount}%` : "0%",
      `${discountedTotal} DH`
    ];
  });
  
  autoTable(doc, {
    startY: 105,
    head: [["Article", "Quantité", "Prix Unitaire", "Remise", "Total"]],
    body: tableData,
    theme: "grid",
    headStyles: { fillColor: [66, 66, 66], textColor: [255, 255, 255] },
    styles: { fontSize: 10 }
  });
  
  // Totals (Right side)
  const finalY = doc.lastAutoTable.finalY + 15;
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text(`Total HT: ${facture.total_ht} DH`, 140, finalY);
  doc.text(`TVA (20%): ${facture.tva} DH`, 140, finalY + 10);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text(`Total TTC: ${facture.total_ttc} DH`, 140, finalY + 22);
  
  // Payment Information
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("PAYMENT INFORMATION", 20, finalY + 40);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Payment Type: ${facture.transfer_type || "N/A"}`, 20, finalY + 50);
  if (facture.deposit_date) {
    doc.text(`Deposit Date: ${facture.deposit_date}`, 20, finalY + 58);
  }
  if (facture.collection_date) {
    doc.text(`Collection Date: ${facture.collection_date}`, 20, finalY + 66);
  }
  
  // Signature
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Signature:", 20, finalY + 85);
  doc.line(20, finalY + 90, 60, finalY + 90);
  
  // Footer
  doc.setFontSize(9);
  doc.text("Merci pour votre confiance", 105, finalY + 95, { align: "center" });
  
  // Save
  doc.save(`facture_${facture.number || facture.id}.pdf`);
};
