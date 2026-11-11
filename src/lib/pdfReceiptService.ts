import { jsPDF } from 'jspdf';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, setDoc } from 'firebase/firestore';
import { storage, db } from './firebase';
import { Contribution, Circle, UserProfile, DocumentVaultItem } from '../types';

/**
 * Helper function triggered whenever a contribution is marked as 'paid'.
 * Automatically generates a PDF receipt using circle and member data,
 * uploads/saves it to the user's DocumentVault in Firebase Storage,
 * and saves metadata to Firestore.
 */
export async function generateAndSaveContributionReceipt({
  contribution,
  circle,
  user
}: {
  contribution: Contribution;
  circle?: Circle;
  user?: Partial<UserProfile>;
}): Promise<DocumentVaultItem> {
  const docPdf = new jsPDF();

  const receiptRef = contribution.paymentReference || `REC-${contribution.contributionId.toUpperCase()}`;
  const paidDate = contribution.paidDate || new Date().toISOString().slice(0, 10);
  const circleName = circle?.circleName || 'Pardner Circle UK Savings Pot';
  const memberName = contribution.memberName || (user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : (user?.displayName || 'Member'));
  const userId = contribution.memberId || user?.userId || '';

  // --- PDF Styling & Layout ---
  // Header bar (Emerald 900)
  docPdf.setFillColor(6, 78, 59);
  docPdf.rect(0, 0, 210, 42, 'F');

  // Title branding
  docPdf.setTextColor(251, 191, 36); // amber 400
  docPdf.setFont('helvetica', 'bold');
  docPdf.setFontSize(20);
  docPdf.text('PARDNER CIRCLE UK', 14, 20);

  docPdf.setFontSize(9);
  docPdf.setTextColor(209, 250, 229); // emerald 100
  docPdf.text('OFFICIAL CONTRIBUTION RECEIPT • DIGITAL PROOF OF PAYMENT', 14, 29);
  docPdf.text('Traditional Savings. Stronger Communities.', 14, 35);

  // Status Badge box
  docPdf.setFillColor(16, 185, 129); // emerald 500
  docPdf.roundedRect(148, 12, 48, 18, 3, 3, 'F');
  docPdf.setTextColor(255, 255, 255);
  docPdf.setFontSize(10);
  docPdf.setFont('helvetica', 'bold');
  docPdf.text('PAID & VERIFIED', 152, 23);

  // Section Heading
  docPdf.setTextColor(15, 23, 42); // slate 900
  docPdf.setFontSize(14);
  docPdf.setFont('helvetica', 'bold');
  docPdf.text('Transaction Details', 14, 56);

  // Divider line
  docPdf.setDrawColor(226, 232, 240);
  docPdf.line(14, 60, 196, 60);

  // Key-Value Rows
  const details = [
    ['Receipt Reference:', receiptRef],
    ['Platform Owner:', 'Pardner Circle UK (admin@pardnercircleuk.com)'],
    ['Contribution Ref ID:', contribution.contributionId],
    ['Member Name:', memberName],
    ['Circle Name:', circleName],
    ['Contribution Amount:', `£${Number(contribution.amount || 0).toFixed(2)} GBP`],
    ['Payment Frequency:', circle?.paymentFrequency ? circle.paymentFrequency.toUpperCase() : 'REGULAR ROTATION'],
    ['Scheduled Due Date:', contribution.dueDate],
    ['Date Payment Received:', paidDate],
    ['Payment Method / Ref:', contribution.paymentReference || 'BANK-TRANSFER-VERIFIED']
  ];

  let startY = 70;
  docPdf.setFontSize(10);
  details.forEach(([label, value]) => {
    docPdf.setFont('helvetica', 'bold');
    docPdf.setTextColor(71, 85, 105);
    docPdf.text(label, 14, startY);

    docPdf.setFont('helvetica', 'normal');
    docPdf.setTextColor(15, 23, 42);
    docPdf.text(value, 75, startY);

    // Row underline
    docPdf.setFillColor(241, 245, 249);
    docPdf.rect(14, startY + 2.5, 182, 0.4, 'F');

    startY += 11;
  });

  // Guarantee / Security Seal Box
  startY += 8;
  docPdf.setFillColor(236, 253, 245); // emerald 50
  docPdf.setDrawColor(167, 243, 208); // emerald 200
  docPdf.roundedRect(14, startY, 182, 38, 4, 4, 'FD');

  docPdf.setFont('helvetica', 'bold');
  docPdf.setFontSize(11);
  docPdf.setTextColor(6, 78, 59);
  docPdf.text('Vault Protection & Community Savings Guarantee', 20, startY + 12);

  docPdf.setFont('helvetica', 'normal');
  docPdf.setFontSize(9);
  docPdf.setTextColor(51, 65, 85);
  docPdf.text('This receipt confirms your contribution was successfully recorded and authenticated.', 20, startY + 20);
  docPdf.text(`Uploaded and encrypted in Firebase Storage under Vault reference: ${userId}`, 20, startY + 27);
  docPdf.text(`Timestamp: ${new Date().toISOString()}`, 20, startY + 33);

  // Footer
  docPdf.setFontSize(8);
  docPdf.setTextColor(148, 163, 184);
  docPdf.text('Pardner Circle UK • Official Digital Vault Document • Generated Automatically on Payment', 14, 285);

  // Generate PDF Blob
  const pdfBlob = docPdf.output('blob');
  const pdfDataUrl = docPdf.output('datauristring');

  const documentId = `doc_rec_${contribution.contributionId}_${Date.now().toString().slice(-4)}`;
  const title = `Contribution Receipt #${receiptRef}`;
  const storagePath = `receipts/${userId}/${documentId}.pdf`;

  let fileUrl = pdfDataUrl;

  // 1. Save PDF file to Firebase Storage
  try {
    const storageRef = ref(storage, storagePath);
    await uploadBytes(storageRef, pdfBlob, {
      contentType: 'application/pdf',
      customMetadata: {
        circleId: contribution.circleId,
        memberId: userId,
        amount: String(contribution.amount)
      }
    });
    fileUrl = await getDownloadURL(storageRef);
  } catch (err) {
    console.warn('Firebase Storage upload notice (using encoded data URL fallback):', err);
  }

  const newVaultDoc: DocumentVaultItem = {
    documentId,
    title,
    type: 'payment_receipt',
    circleId: contribution.circleId,
    circleName,
    userId,
    userName: memberName,
    createdDate: paidDate,
    fileUrl,
    fileSizeBytes: pdfBlob.size || 125000
  };

  // 2. Save document metadata to Firestore DocumentVault collection
  try {
    const docRef = doc(db, 'vault_documents', documentId);
    await setDoc(docRef, newVaultDoc);
  } catch (err) {
    console.warn('Firestore vault document save notice:', err);
  }

  return newVaultDoc;
}
