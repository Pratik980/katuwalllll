import { useState, useEffect } from 'react';
import ImageUpload from '../ImageUpload';
import Button from '../Button';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { uploadLogo, uploadDonationQr, deleteDonationQr, updateOrganization } from '../../api/organization';
import toast from 'react-hot-toast';
import { UploadCloud, CheckCircle2, QrCode, Trash2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import defaultQrImg from '../../assets/qrimg.png';

const GeneralSettings = ({ data, onDataChange }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    mission: '',
    vision: '',
    registrationNumber: '',
    establishedDate: '',
  });
  const [logoPreview, setLogoPreview] = useState('');
  const [qrPreview, setQrPreview] = useState('');
  const queryClient = useQueryClient();

  const saveMutation = useMutation({
    mutationFn: (payload) => {
      const form = new FormData();
      Object.entries(payload).forEach(([key, value]) => {
        if (value !== undefined && value !== null) form.append(key, value);
      });
      return updateOrganization(form);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast.success(t('organization_settings_saved'));
    },
    onError: (error) => toast.error(error.response?.data?.message || t('organization_settings_failed')),
  });

  const logoMutation = useMutation({
    mutationFn: uploadLogo,
    onSuccess: (res) => {
      if (res?.logo) {
        queryClient.setQueryData(['organization'], (prev) => ({
          ...(prev || {}),
          logo: res.logo,
        }));
        try {
          const cached = JSON.parse(localStorage.getItem('katuwal_org_brand') || '{}');
          localStorage.setItem('katuwal_org_brand', JSON.stringify({ ...cached, logo: res.logo }));
        } catch {
          // ignore storage errors
        }
      }
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast.success(t('logo_uploaded'));
      onDataChange();
    },
  });

  const qrMutation = useMutation({
    mutationFn: uploadDonationQr,
    onSuccess: (res) => {
      if (res?.donationQr) {
        setQrPreview(res.donationQr);
        queryClient.setQueryData(['organization'], (prev) => ({
          ...(prev || {}),
          donationQr: res.donationQr,
        }));
        try {
          const cached = JSON.parse(localStorage.getItem('katuwal_org_brand') || '{}');
          localStorage.setItem('katuwal_org_brand', JSON.stringify({ ...cached, donationQr: res.donationQr }));
        } catch {
          // ignore storage errors
        }
      }
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast.success('Donation QR code updated successfully!');
      onDataChange();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to upload donation QR code');
    },
  });

  const removeQrMutation = useMutation({
    mutationFn: deleteDonationQr,
    onSuccess: () => {
      setQrPreview('');
      queryClient.setQueryData(['organization'], (prev) => ({
        ...(prev || {}),
        donationQr: null,
      }));
      try {
        const cached = JSON.parse(localStorage.getItem('katuwal_org_brand') || '{}');
        localStorage.setItem('katuwal_org_brand', JSON.stringify({ ...cached, donationQr: null }));
      } catch {
        // ignore storage errors
      }
      queryClient.invalidateQueries({ queryKey: ['organization'] });
      toast.success('Donation QR reset to default');
      onDataChange();
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Failed to reset donation QR');
    },
  });

  useEffect(() => {
    if (data.organization) {
      setFormData({
        name: data.organization.name || '',
        description: data.organization.description || '',
        address: data.organization.address || '',
        phone: data.organization.phone || '',
        email: data.organization.email || '',
        website: data.organization.website || '',
        mission: data.organization.mission || '',
        vision: data.organization.vision || '',
        registrationNumber: data.organization.registrationNumber || '',
        establishedDate: data.organization.establishedDate 
          ? new Date(data.organization.establishedDate).toISOString().split('T')[0] 
          : '',
      });
      if (data.organization.logo) {
        setLogoPreview(data.organization.logo);
      }
      setQrPreview(data.organization.donationQr || '');
    }
  }, [data.organization]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    onDataChange();
  };

  const handleLogoUpload = async (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('file_too_large'));
      return;
    }
    const form = new FormData();
    form.append('logo', file);
    try {
      const res = await logoMutation.mutateAsync(form);
      if (res?.logo) {
        setLogoPreview(res.logo);
      } else {
        setLogoPreview(URL.createObjectURL(file));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || t('logo_upload_failed'));
    }
  };

  const handleQrUpload = async (file) => {
    if (!file) return;
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast.error('Only PNG, JPG, or WebP images are allowed for QR code.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error(t('file_too_large'));
      return;
    }
    const form = new FormData();
    form.append('qr', file);
    await qrMutation.mutateAsync(form);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col items-center p-4 bg-slate-50/80 rounded-2xl border border-slate-200">
          <div className="text-center mb-3">
            <h4 className="text-sm font-semibold text-slate-800">{t('brand_identity')}</h4>
            <p className="mt-0.5 text-xs text-slate-500">{t('logo_preview_desc')}</p>
          </div>
          {logoPreview ? (
            <div className="relative group">
              <img
                src={logoPreview}
                alt={t('organization_name')}
                className="h-32 w-32 object-contain border-2 border-emerald-500 rounded-2xl bg-white p-2 shadow-md"
              />
              <span className="absolute -top-2 -right-2 bg-emerald-600 text-white rounded-full p-1 text-xs shadow">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
          ) : (
            <div className="flex h-32 w-32 flex-col items-center justify-center rounded-2xl bg-emerald-800 text-white shadow-sm">
              <span className="text-4xl font-black tracking-wider">KB</span>
              <span className="mt-1 text-xs font-semibold opacity-90">{t('app_name')}</span>
            </div>
          )}
          <div className="mt-4 flex flex-col items-center gap-1.5">
            <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition disabled:opacity-50">
              <UploadCloud className="h-4 w-4" />
              {logoMutation.isPending ? t('uploading') : t('upload_logo')}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleLogoUpload(file);
                  e.target.value = '';
                }}
                className="hidden"
                disabled={logoMutation.isPending}
              />
            </label>
            <span className="text-xs text-slate-500">
              {t('logo_format_hint')}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center p-4 bg-slate-50/80 rounded-2xl border border-slate-200">
          <div className="text-center mb-3">
            <h4 className="text-sm font-semibold text-slate-800 flex items-center justify-center gap-1.5">
              <QrCode className="h-4 w-4 text-emerald-700" />
              <span>{t('qr_payment') || 'Donation QR Code'}</span>
            </h4>
            <p className="mt-0.5 text-xs text-slate-500">
              Upload or replace the QR code displayed on the donation form
            </p>
          </div>
          <div className="relative group">
            <img
              src={qrPreview || defaultQrImg}
              alt="Donation QR Code"
              className={`h-32 w-32 object-contain rounded-2xl bg-white p-2 shadow-md border-2 ${
                qrPreview ? 'border-emerald-500' : 'border-slate-200'
              }`}
            />
            <span
              className={`absolute -top-2 -right-2 rounded-full px-2 py-0.5 text-[10px] font-semibold shadow ${
                qrPreview ? 'bg-emerald-600 text-white' : 'bg-slate-600 text-white'
              }`}
            >
              {qrPreview ? 'Custom' : 'Default'}
            </span>
          </div>
          <div className="mt-4 flex flex-col items-center gap-2">
            <div className="flex flex-wrap items-center justify-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 active:scale-95 transition">
                <UploadCloud className="h-4 w-4" />
                {qrMutation.isPending ? t('uploading') : (qrPreview ? 'Replace QR' : 'Upload QR')}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleQrUpload(file);
                    e.target.value = '';
                  }}
                  className="hidden"
                  disabled={qrMutation.isPending}
                />
              </label>
              {qrPreview && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm('Reset donation QR back to the default QR image?')) {
                      removeQrMutation.mutate();
                    }
                  }}
                  disabled={removeQrMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
            <span className="text-xs text-slate-500">
              PNG, JPG, WebP up to 5MB
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('organization_name')} *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('registration_number')}
          </label>
          <input
            type="text"
            name="registrationNumber"
            value={formData.registrationNumber}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('phone')}
          </label>
          <input
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('email')}
          </label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('website')}
          </label>
          <input
            type="url"
            name="website"
            value={formData.website}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('established_date')}
          </label>
          <input
            type="date"
            name="establishedDate"
            value={formData.establishedDate}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('address')}
          </label>
          <input
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('description')}
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="3"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('mission')}
          </label>
          <textarea
            name="mission"
            value={formData.mission}
            onChange={handleChange}
            rows="2"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div className="col-span-2">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('vision')}
          </label>
          <textarea
            name="vision"
            value={formData.vision}
            onChange={handleChange}
            rows="2"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          onClick={() => saveMutation.mutate(formData)}
          disabled={saveMutation.isPending}
        >
          {saveMutation.isPending ? t('saving') : t('save_organization_settings')}
        </Button>
      </div>
    </div>
  );
};

export default GeneralSettings;