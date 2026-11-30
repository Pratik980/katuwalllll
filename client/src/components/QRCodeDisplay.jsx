// src/components/QRCodeDisplay.jsx
import React, { useState } from 'react';
import { QrCodeIcon } from '@heroicons/react/24/outline';
import qrImagePath from '../assets/qrimg.png';
import { useLanguage } from '../context/LanguageContext';
import { useOrganization } from '../context/OrganizationContext';

const QRCodeDisplay = () => {
  const { t } = useLanguage();
  const { donationQr } = useOrganization();
  const [failedSrc, setFailedSrc] = useState('');

  const activeQr = donationQr && failedSrc !== donationQr ? donationQr : qrImagePath;

  const handleDownload = async () => {
    try {
      if (activeQr.startsWith('http')) {
        const response = await fetch(activeQr);
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'donation-qr-code.png';
        link.href = objectUrl;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(objectUrl);
        return;
      }
    } catch {
      // Fall back to direct link
    }
    const link = document.createElement('a');
    link.download = 'donation-qr-code.png';
    link.href = activeQr;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.click();
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      <div className="flex flex-col items-center">
        <div className="flex items-center gap-2 mb-3">
          <QrCodeIcon className="h-6 w-6 text-green-600" />
          <h3 className="text-lg font-semibold text-gray-900">{t('qr_payment') || 'QR Payment'}</h3>
        </div>

        <div className="relative w-48 h-48 bg-gray-50 rounded-lg border-2 border-gray-200 p-2">
          <img
            src={activeQr}
            alt="Payment QR Code"
            className="w-full h-full object-contain"
            onError={() => {
              if (donationQr && failedSrc !== donationQr) {
                setFailedSrc(donationQr);
              }
            }}
          />
        </div>

        <p className="mt-3 text-sm text-gray-600 text-center">
          {t('scan_qr') || 'Scan this QR code to make a donation'}
          <br />
          <span className="text-xs text-gray-500">
            ({t('fixed_qr') || 'Fixed QR code for all donations'})
          </span>
        </p>

        <button
          type="button"
          onClick={handleDownload}
          className="mt-3 text-sm text-green-600 hover:text-green-700 underline"
        >
          {t('download_qr') || 'Download QR Code'}
        </button>
      </div>
    </div>
  );
};

export default QRCodeDisplay;
