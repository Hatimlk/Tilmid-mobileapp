import React from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { Language } from '../types/tilmid';

interface PrivacyModalProps {
  open: boolean;
  onClose: () => void;
  language: Language;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ open, onClose, language }) => {
  if (!open) return null;
  const isAr = language === 'ar';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-6 max-h-[85vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#040FD9]/10 dark:bg-[#4F5BFF]/20 flex items-center justify-center text-[#040FD9] dark:text-[#7A86FF]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-display text-lg font-semibold text-[#0D163D] dark:text-[#F4F6FC]">
              {isAr ? 'سياسة الخصوصية وحماية المعطيات' : 'Confidentialité & Loi 09-08 (CNDP)'}
            </h3>
          </div>
          <button
            onClick={onClose}
            aria-label={isAr ? 'إغلاق' : 'Fermer'}
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#646B82] hover:bg-[#0D163D]/5 dark:hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm leading-relaxed text-[#0D163D]/85 dark:text-slate-300">
          {isAr ? (
            <>
              <p>
                تلتزم خدمة <strong>TILMID</strong> بحماية معطياتك الشخصية طبقا للقانون المغربي رقم <strong>09-08</strong> المتعلق بحماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي (CNDP).
              </p>
              <p>
                <strong>المعطيات المجمعة:</strong> الاسم، المدينة، رقم الواتساب، الشعبة، النقط التقديرية، وملفات الترشيح التي تختار حفظها. تستعمل فقط لتخصيص التوجيه ومواكبتك.
              </p>
              <p>
                <strong>الأمان والوصول:</strong> معطياتك معزولة ولا يطلع عليها سوى حسابك، والوالد الذي تدعوه أنت، ومستشار TILMID في حال الاشتراك في المواكبة.
              </p>
              <p>
                <strong>حقوقك:</strong> يمكنك تعديل معطياتك أو حذف حسابك وجميع وثائقك نهائياً في أي وقت من صفحة الإعدادات.
              </p>
            </>
          ) : (
            <>
              <p>
                Le service <strong>TILMID</strong> protège vos données personnelles conformément à la loi marocaine <strong>n° 09-08</strong> relative à la protection des personnes physiques à l’égard du traitement des données à caractère personnel (CNDP).
              </p>
              <p>
                <strong>Données collectées :</strong> identité, ville, WhatsApp, filière, notes estimées, candidatures et pièces justificatives déposées dans votre coffre-fort. Elles servent uniquement à personnaliser votre orientation et votre suivi.
              </p>
              <p>
                <strong>Confidentialité & accès :</strong> vos données personnelles sont strictement isolées. Seul votre compte, le parent que vous invitez explicitement (lecture seule) et votre conseiller TILMID (si vous êtes accompagné) peuvent les consulter.
              </p>
              <p>
                <strong>Vos droits :</strong> vous disposez d’un droit d’accès, de rectification et de suppression définitive de votre compte et de vos documents à tout moment depuis « Profil & Paramètres ».
              </p>
            </>
          )}
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full min-h-[44px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white font-semibold text-sm"
        >
          {isAr ? 'فهمت' : "J'ai compris"}
        </button>
      </div>
    </div>
  );
};
