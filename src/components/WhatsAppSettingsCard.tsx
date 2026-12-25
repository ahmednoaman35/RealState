import { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { whatsappService } from '@/services/whatsappService';
import type { WhatsAppSettings } from '@/types';

export default function WhatsAppSettingsCard() {
  const [settings, setSettings] = useState<WhatsAppSettings | null>(null);
  const [number, setNumber] = useState('');
  const [enabled, setEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  const show = (s: WhatsAppSettings) => {
    setSettings(s);
    setNumber(s.whatsAppNumber ?? '');
    setEnabled(s.enableWhatsApp);
  };

  useEffect(() => {
    let cancelled = false;
    whatsappService
      .getSettings()
      .then((s) => {
        if (!cancelled) show(s);
      })
      .catch(() => {
        // Error handled by API interceptor
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      show(
        await whatsappService.updateSettings({
          whatsAppNumber: number.trim() || null,
          enableWhatsApp: enabled,
        })
      );
      toast.success('تم حفظ إعدادات واتساب');
    } catch {
      // Error handled by API interceptor
    } finally {
      setSaving(false);
    }
  };

  // Nothing to edit until the saved values arrive; saving earlier would overwrite them
  if (!settings) return null;

  return (
    <form onSubmit={handleSubmit} className="card p-6 mb-6">
      <h2 className="text-lg font-bold text-gray-900 mb-1 flex items-center gap-2">
        <MessageCircle className="w-5 h-5 text-green-700" />
        التواصل عبر واتساب
      </h2>
      <p className="text-sm text-gray-600 mb-4">يظهر زر واتساب في صفحات عقاراتك ويفتح محادثة معك.</p>

      <label className="flex items-center gap-2 mb-4">
        <input
          type="checkbox"
          name="enableWhatsApp"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="w-4 h-4 accent-gold-600"
        />
        <span className="text-gray-900">استقبال رسائل واتساب من الزوار</span>
      </label>

      <label htmlFor="whatsapp-number" className="block text-sm font-medium text-stone-700 mb-2">
        رقم واتساب
      </label>
      <div className="flex flex-wrap gap-3">
        <input
          id="whatsapp-number"
          name="whatsAppNumber"
          type="tel"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          className="input-field flex-1 min-w-[12rem]"
          placeholder="01xxxxxxxxx"
          dir="ltr"
        />
        <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
          {saving ? 'جاري الحفظ...' : 'حفظ'}
        </button>
      </div>
      <p className="text-sm text-gray-500 mt-2">لو تركته فارغاً يُستخدم رقم هاتف حسابك.</p>

      {settings.activeNumber ? (
        <p className="text-sm text-green-800 mt-3">
          الزوار يراسلونك الآن على <bdi dir="ltr">{settings.activeNumber}</bdi>
        </p>
      ) : (
        <p className="text-sm text-amber-800 mt-3">
          {settings.enableWhatsApp
            ? 'زر واتساب لا يظهر للزوار لأنه لا يوجد رقم صالح. أضف رقمك واحفظ.'
            : 'زر واتساب متوقف ولا يظهر للزوار.'}
        </p>
      )}
    </form>
  );
}
