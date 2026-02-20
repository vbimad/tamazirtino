// ============================================================================
// Tamazirtino — Booking Confirmation PDF / Print Component
// ============================================================================

import { useSettings } from '../contexts/SettingsContext';
import { Download, Printer } from 'lucide-react';
import { escapeHtml } from '../lib/sanitize';

interface BookingConfirmationPDFProps {
  bookingRef: string;
  tourName: string;
  date: string;
  timeSlot: string;
  adults: number;
  children: number;
  totalPrice: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: string;
  hotelPickup?: boolean;
  hotelName?: string;
  hotelAddress?: string;
  roomNumber?: string;
  couponCode?: string;
  discount?: number;
  isPaid?: boolean;
}

function generateConfirmationHTML(
  props: BookingConfirmationPDFProps,
  t: (en: string, ar: string, fr?: string) => string,
  formatPrice: (amount: number) => string,
  language: string,
  siteName: string,
  contactEmail: string,
): string {
  const dir = language === 'ar' ? 'rtl' : 'ltr';
  const fontFamily = language === 'ar'
    ? "'Segoe UI', Tahoma, Arial, sans-serif"
    : "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";

  const esc = escapeHtml;

  return `
<!DOCTYPE html>
<html lang="${escapeHtml(language)}" dir="${dir}">
<head>
  <meta charset="UTF-8">
  <title>${t('Booking Confirmation', 'تأكيد الحجز', 'Confirmation de réservation')} - #${esc(props.bookingRef)}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: ${fontFamily};
      color: #1a1a1a;
      background: #f5f5f5;
      padding: 40px 20px;
      direction: ${dir};
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0,0,0,0.08);
    }
    .header {
      background: linear-gradient(135deg, #FF5533, #e64a2e);
      color: white;
      padding: 32px;
      text-align: center;
    }
    .header h1 {
      font-size: 24px;
      margin-bottom: 4px;
    }
    .header .company {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: 1px;
      margin-bottom: 12px;
    }
    .header .subtitle {
      font-size: 16px;
      opacity: 0.9;
    }
    .ref-badge {
      display: inline-block;
      background: rgba(255,255,255,0.2);
      padding: 8px 20px;
      border-radius: 8px;
      font-family: monospace;
      font-size: 18px;
      font-weight: bold;
      margin-top: 12px;
      letter-spacing: 2px;
    }
    .body { padding: 32px; }
    .section {
      margin-bottom: 24px;
    }
    .section-title {
      font-size: 14px;
      font-weight: 600;
      color: #FF5533;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 12px;
      padding-bottom: 8px;
      border-bottom: 2px solid #f0f0f0;
    }
    .row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
    }
    .row .label { color: #666; }
    .row .value { font-weight: 600; color: #1a1a1a; }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 16px 0;
      font-size: 20px;
      font-weight: 700;
      border-top: 2px solid #f0f0f0;
      margin-top: 8px;
    }
    .total-row .value { color: #FF5533; }
    .hotel-box {
      background: #FFF7ED;
      border: 1px solid #FFEDD5;
      border-radius: 8px;
      padding: 16px;
      margin-top: 8px;
    }
    .hotel-box .label { color: #9A3412; font-size: 13px; }
    .hotel-box .value { color: #1a1a1a; font-weight: 600; font-size: 14px; }
    .notes {
      background: #f9fafb;
      border-radius: 8px;
      padding: 16px;
      font-size: 13px;
      color: #666;
      line-height: 1.6;
    }
    .notes ul { padding-${language === 'ar' ? 'right' : 'left'}: 18px; }
    .notes li { margin-bottom: 4px; }
    .footer {
      text-align: center;
      padding: 24px 32px;
      background: #f9fafb;
      border-top: 1px solid #f0f0f0;
    }
    .footer .thanks {
      font-size: 16px;
      font-weight: 600;
      color: #FF5533;
      margin-bottom: 8px;
    }
    .footer .contact {
      font-size: 12px;
      color: #999;
    }
    .status-badge {
      display: inline-block;
      background: #dcfce7;
      color: #166534;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 600;
    }
    @media print {
      body { background: white; padding: 0; }
      .container { box-shadow: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="company">${esc(siteName.toUpperCase())}</div>
      <h1>${t('Booking Confirmation', 'تأكيد الحجز', 'Confirmation de réservation')}</h1>
      <div class="ref-badge">#${esc(props.bookingRef)}</div>
    </div>
    <div class="body">
      <div class="section">
        <div class="section-title">${t('Tour Details', 'تفاصيل الجولة', 'Détails de l\'excursion')}</div>
        <div class="row">
          <span class="label">${t('Tour', 'الجولة', 'Excursion')}</span>
          <span class="value">${esc(props.tourName)}</span>
        </div>
        <div class="row">
          <span class="label">${t('Date', 'التاريخ', 'Date')}</span>
          <span class="value">${esc(props.date)}</span>
        </div>
        <div class="row">
          <span class="label">${t('Time', 'الوقت', 'Heure')}</span>
          <span class="value">${esc(props.timeSlot)}</span>
        </div>
        <div class="row">
          <span class="label">${t('Guests', 'الضيوف', 'Participants')}</span>
          <span class="value">${props.adults} ${t('adult(s)', 'بالغ(ون)', 'adulte(s)')}${props.children > 0 ? `, ${props.children} ${t('child(ren)', 'طفل(أطفال)', 'enfant(s)')}` : ''}</span>
        </div>
      </div>

      ${props.hotelPickup ? `
      <div class="section">
        <div class="section-title">${t('Hotel Pickup', 'التوصيل من الفندق', 'Prise en charge à l\'hôtel')}</div>
        <div class="hotel-box">
          <div class="row">
            <span class="label">${t('Hotel', 'الفندق', 'Hôtel')}</span>
            <span class="value">${esc(props.hotelName || '-')}</span>
          </div>
          ${props.hotelAddress ? `
          <div class="row">
            <span class="label">${t('Address/Area', 'العنوان/المنطقة', 'Adresse/Quartier')}</span>
            <span class="value">${esc(props.hotelAddress)}</span>
          </div>` : ''}
          ${props.roomNumber ? `
          <div class="row">
            <span class="label">${t('Room Number', 'رقم الغرفة', 'Numéro de chambre')}</span>
            <span class="value">${esc(props.roomNumber)}</span>
          </div>` : ''}
        </div>
      </div>` : ''}

      <div class="section">
        <div class="section-title">${t('Customer Information', 'معلومات العميل', 'Informations client')}</div>
        <div class="row">
          <span class="label">${t('Name', 'الاسم', 'Nom')}</span>
          <span class="value">${esc(props.customerName)}</span>
        </div>
        <div class="row">
          <span class="label">${t('Email', 'البريد الإلكتروني', 'E-mail')}</span>
          <span class="value">${esc(props.customerEmail)}</span>
        </div>
        <div class="row">
          <span class="label">${t('Phone', 'الهاتف', 'Téléphone')}</span>
          <span class="value">${esc(props.customerPhone)}</span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">${t('Payment', 'الدفع', 'Paiement')}</div>
        <div class="row">
          <span class="label">${t('Payment Method', 'طريقة الدفع', 'Mode de paiement')}</span>
          <span class="value">${esc(props.paymentMethod)}</span>
        </div>
        <div class="row">
          <span class="label">${t('Status', 'الحالة', 'Statut')}</span>
          <span class="value"><span class="status-badge" style="${props.isPaid === false ? 'background: #fef3c7; color: #92400e;' : ''}">${props.isPaid === false ? t('Pay on Arrival', 'الدفع عند الوصول', 'Paiement à l\'arrivée') : t('Paid', 'مدفوع', 'Payé')}</span></span>
        </div>
        ${props.discount && props.discount > 0 ? `
        <div class="row">
          <span class="label">${t('Discount', 'الخصم', 'Réduction')} ${props.couponCode ? `(${esc(props.couponCode)})` : ''}</span>
          <span class="value" style="color: #16a34a;">-${formatPrice(props.discount)}</span>
        </div>` : ''}
        <div class="total-row">
          <span>${props.isPaid === false ? t('Amount Due on Arrival', 'المبلغ المستحق عند الوصول', 'Montant dû à l\'arrivée') : t('Total Paid', 'المبلغ المدفوع', 'Total payé')}</span>
          <span class="value">${formatPrice(props.totalPrice)}</span>
        </div>
      </div>

      <div class="notes">
        <strong>${t('Important Notes', 'ملاحظات مهمة', 'Notes importantes')}:</strong>
        <ul>
          <li>${t('Please arrive at least 15 minutes before the scheduled time.', 'يرجى الحضور قبل 15 دقيقة على الأقل من الموعد المحدد.', 'Veuillez arriver au moins 15 minutes avant l\'heure prévue.')}</li>
          <li>${t('Bring a valid ID and this confirmation.', 'أحضر هوية صالحة وهذا التأكيد.', 'Munissez-vous d\'une pièce d\'identité valide et de cette confirmation.')}</li>
          <li>${t('Free cancellation up to 24 hours before the tour.', 'إلغاء مجاني حتى 24 ساعة قبل الجولة.', 'Annulation gratuite jusqu\'à 24 heures avant l\'excursion.')}</li>
          ${props.hotelPickup ? `<li>${t('Our driver will pick you up 30 minutes before the tour.', 'سيقوم سائقنا باصطحابك قبل 30 دقيقة من الجولة.', 'Notre chauffeur viendra vous chercher 30 minutes avant l\'excursion.')}</li>` : ''}
          ${props.isPaid === false ? `<li style="color: #92400e; font-weight: 600;">${t('Please bring cash to pay the full amount upon arrival.', 'يرجى إحضار المبلغ النقدي الكامل للدفع عند الوصول.', 'Veuillez apporter l\'argent en espèces pour payer le montant total à l\'arrivée.')}</li>` : ''}
        </ul>
      </div>
    </div>
    <div class="footer">
      <div class="thanks">${t(`Thank you for choosing ${esc(siteName)}!`, `شكرا لاختيارك ${esc(siteName)}!`, `Merci d'avoir choisi ${esc(siteName)} !`)}</div>
      <div class="contact">${t(`For any questions, contact us at ${esc(contactEmail)}`, `لأي استفسار، تواصل معنا على ${esc(contactEmail)}`, `Pour toute question, contactez-nous à ${esc(contactEmail)}`)}</div>
    </div>
  </div>
</body>
</html>`;
}

export default function BookingConfirmationPDF(props: BookingConfirmationPDFProps) {
  const { t, formatPrice, language, settings } = useSettings();
  const siteName = String(settings.site_name || 'Tamazirtino');
  const contactEmail = String(settings.contact_email || 'support@tamazirtino.com');

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const html = generateConfirmationHTML(props, t, formatPrice, language, siteName, contactEmail);
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(html);
      newWindow.document.close();
      // Give time for styles to render then trigger print
      setTimeout(() => {
        newWindow.print();
      }, 500);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row gap-3">
      <button
        onClick={handleDownload}
        className="flex items-center justify-center gap-2 flex-1 bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors"
      >
        <Download className="w-4 h-4" />
        {t('Download Confirmation', 'تحميل التأكيد', 'Télécharger la confirmation')}
      </button>
      <button
        onClick={handlePrint}
        className="flex items-center justify-center gap-2 flex-1 border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-xl font-semibold hover:border-gray-400 hover:bg-gray-50 transition-colors"
      >
        <Printer className="w-4 h-4" />
        {t('Print Confirmation', 'طباعة التأكيد', 'Imprimer la confirmation')}
      </button>
    </div>
  );
}
