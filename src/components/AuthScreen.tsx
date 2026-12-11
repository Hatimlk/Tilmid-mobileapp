import React, { useState } from 'react';
import {
  Mail,
  Phone,
  ShieldCheck,
  ArrowRight,
  Globe,
  Moon,
  Sun,
  Compass,
  Users,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  ConfirmationResult,
} from '../lib/firebase';
import { Language } from '../types/tilmid';
import { PrivacyModal } from './PrivacyModal';
import { TilmidLogo } from './TilmidLogo';
import { TilmidSocialLinks } from './TilmidSocialLinks';

interface AuthScreenProps {
  language: Language;
  onToggleLanguage: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onGuestBrowse: () => void;
  onRolePreference: (role: 'student' | 'parent') => void;
}

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
  }
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  language,
  onToggleLanguage,
  darkMode,
  onToggleDarkMode,
  onGuestBrowse,
  onRolePreference,
}) => {
  const isAr = language === 'ar';
  const [authMethod, setAuthMethod] = useState<'google' | 'email' | 'phone'>('google');
  const [accountRole, setAccountRole] = useState<'student' | 'parent'>('student');
  const [isSignUp, setIsSignUp] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('+212');
  const [otpCode, setOtpCode] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const [privacyChecked, setPrivacyChecked] = useState(true);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const handleGoogleSignIn = async () => {
    if (!privacyChecked) {
      setErrorMsg(
        isAr
          ? 'يرجى الموافقة على سياسة حماية المعطيات (القانون 09-08).'
          : 'Merci d’accepter la politique de confidentialité (Loi 09-08).'
      );
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    try {
      onRolePreference(accountRole);
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMsg(isAr ? 'تم إغلاق نافذة الدخول.' : 'Fenêtre de connexion fermée.');
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privacyChecked) {
      setErrorMsg(
        isAr
          ? 'يرجى الموافقة على سياسة حماية المعطيات (القانون 09-08).'
          : 'Merci d’accepter la politique de confidentialité (Loi 09-08).'
      );
      return;
    }
    setErrorMsg(null);
    setInfoMsg(null);
    setLoading(true);
    try {
      onRolePreference(accountRole);
      if (isSignUp) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        try {
          await sendEmailVerification(cred.user);
          setInfoMsg(
            isAr
              ? 'تم إنشاء حسابك وإرسال رابط التحقق لبريدك الإلكتروني.'
              : 'Compte créé ! Un email de vérification a été envoyé.'
          );
        } catch {
          // Non-blocking
        }
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setErrorMsg(
          isAr
            ? 'تسجيل الدخول بالبريد الإلكتروني غير مفعل بعد في إعدادات Firebase Console. يمكنك استخدام Google الآن أو تفعيل Email/Password من Firebase Auth.'
            : 'La connexion Email/Mot de passe doit être activée dans Firebase Console (Authentication → Sign-in method → Email/Password). Utilisez Google en un clic pour démarrer immédiatement.'
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!privacyChecked) {
      setErrorMsg(
        isAr
          ? 'يرجى الموافقة على سياسة حماية المعطيات (القانون 09-08).'
          : 'Merci d’accepter la politique de confidentialité (Loi 09-08).'
      );
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    try {
      onRolePreference(accountRole);
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, 'tilmid-recaptcha', {
          size: 'invisible',
        });
      }
      const formatted = phone.startsWith('+') ? phone.replace(/\s+/g, '') : `+212${phone.replace(/^0/, '')}`;
      const result = await signInWithPhoneNumber(auth, formatted, window.recaptchaVerifier);
      setConfirmationResult(result);
      setInfoMsg(
        isAr ? 'تم إرسال رمز التحقق عبر SMS.' : 'Code OTP envoyé par SMS au ' + formatted
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('operation-not-allowed')) {
        setErrorMsg(
          isAr
            ? 'تسجيل الدخول بالهاتف غير مفعل بعد في Firebase Console. يمكنك استخدام Google الآن أو تفعيل Phone Auth من لوحة Firebase.'
            : 'L’authentification par SMS (+212) doit être activée dans Firebase Console (Authentication → Sign-in method → Téléphone). Utilisez Google pour tester immédiatement.'
        );
      } else {
        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setErrorMsg(null);
    setLoading(true);
    try {
      await confirmationResult.confirm(otpCode.trim());
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : String(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FD] dark:bg-[#090E23] text-[#0D163D] dark:text-[#F4F6FC] flex flex-col">
      {/* Top minimal utility bar */}
      <header className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <TilmidLogo size="md" />
          <span className="font-display text-xl font-bold tracking-tight whitespace-nowrap text-[#040FD9] dark:text-white">
            TILMID
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onToggleLanguage}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs font-medium inline-flex items-center gap-1.5 hover:bg-white dark:hover:bg-white/10 transition-colors"
          >
            <Globe className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
            <span>{isAr ? 'Français' : 'العربية'}</span>
          </button>
          <button
            onClick={onToggleDarkMode}
            aria-label={isAr ? 'تبديل المظهر' : 'Changer de thème'}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 flex items-center justify-center hover:bg-white dark:hover:bg-white/10 transition-colors"
          >
            {darkMode ? <Sun className="w-4 h-4 text-[#C9A24B]" /> : <Moon className="w-4 h-4 text-[#040FD9]" />}
          </button>
        </div>
      </header>

      {/* Main split layout */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 sm:py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left editorial hero */}
        <section className="lg:col-span-6 flex flex-col justify-between rounded-2xl overflow-hidden bg-[#040FD9] text-white relative min-h-[260px] lg:min-h-[540px]">
          <img
            src="/src/assets/images/tilmid_hero_campus_1797003750013.jpg"
            alt={isAr ? 'حرم جامعي بالمغرب' : 'Campus universitaire marocain au coucher du soleil'}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-45 mix-blend-luminosity"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030A7A] via-[#040FD9]/78 to-[#040FD9]/40" />

          <div className="relative z-10 p-6 sm:p-8 flex flex-col justify-between h-full gap-8">
            <div className="flex items-center gap-2 text-xs text-[#FDE68A] font-medium">
              <span>{isAr ? '+7 سنوات خبرة' : '+7 ans d’expérience'}</span>
              <span aria-hidden="true">·</span>
              <span>{isAr ? '+1500 تلميذ مواكب' : '+1 500 élèves accompagnés'}</span>
            </div>

            <div className="space-y-4 max-w-lg">
              <h1 className="font-display text-3xl sm:text-4xl font-semibold leading-tight text-balance">
                {isAr
                  ? 'توجيهك لما بعد البكالوريا بالمغرب، بخطوات واضحة وموثوقة.'
                  : 'Ton orientation post-bac au Maroc, de la réflexion jusqu’à l’inscription finale.'}
              </h1>
              <p className="text-sm sm:text-base text-white/88 leading-relaxed">
                {isAr
                  ? 'دليل المدارس العليا، مواعيد المباريات، محاكي العتبات، متابعة ملفاتك، ومساعد ذكي للإجابة عن أسئلتك بالعربية والفرنسية والدارجة.'
                  : 'Annuaire complet des écoles, calendrier des concours, simulateur de seuils, suivi de dossiers et assistant Tilmid AI.'}
              </p>

              <div className="pt-2 grid grid-cols-3 gap-4 border-t border-white/20 text-xs">
                <div>
                  <p className="font-display text-xl font-bold text-[#FDE68A] tabular-nums">19+</p>
                  <p className="text-white/80 mt-0.5">{isAr ? 'شبكات ومدارس' : 'Réseaux d’écoles'}</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-[#FDE68A] tabular-nums">24/7</p>
                  <p className="text-white/80 mt-0.5">{isAr ? 'مساعد Tilmid AI' : 'Assistant Tilmid AI'}</p>
                </div>
                <div>
                  <p className="font-display text-xl font-bold text-[#FDE68A] tabular-nums">FR · AR</p>
                  <p className="text-white/80 mt-0.5">{isAr ? 'دعم كامل' : 'Bilingue & RTL'}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Right authentication card */}
        <section className="lg:col-span-6 flex flex-col justify-center">
          <div className="rounded-2xl bg-white dark:bg-[#111936] border border-[#0D163D]/10 dark:border-white/10 p-6 sm:p-8 shadow-sm">
            <div className="mb-6">
              <h2 className="font-display text-2xl font-semibold text-[#0D163D] dark:text-white">
                {isAr ? 'ابدأ رحلتك مع تلميذ' : 'Accéder à mon espace TILMID'}
              </h2>
              <p className="text-sm text-[#646B82] dark:text-slate-400 mt-1">
                {isAr
                  ? 'اختر حساب تلميذ أو ولي أمر لمتابعة الترشيحات والمواعيد.'
                  : 'Connecte-toi en tant qu’élève ou parent pour suivre tes concours et candidatures.'}
              </p>
            </div>

            {/* Role selector */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F6F8FD] dark:bg-[#090E23] mb-5">
              <button
                type="button"
                onClick={() => setAccountRole('student')}
                className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors ${
                  accountRole === 'student'
                    ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                    : 'text-[#646B82] dark:text-slate-400 hover:text-[#040FD9]'
                }`}
              >
                <Compass className="w-4 h-4" />
                <span>{isAr ? 'تلميذ / بكالوريا' : 'Élève / Bachelier'}</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountRole('parent')}
                className={`min-h-[44px] rounded-lg text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors ${
                  accountRole === 'parent'
                    ? 'bg-[#040FD9] text-white dark:bg-[#4F5BFF] dark:text-white'
                    : 'text-[#646B82] dark:text-slate-400 hover:text-[#040FD9]'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>{isAr ? 'ولي الأمر' : 'Espace Parent'}</span>
              </button>
            </div>

            {/* Auth method tabs */}
            <div className="grid grid-cols-3 gap-1.5 mb-5 border-b border-[#0D163D]/10 dark:border-white/10 pb-3">
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('google');
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-xl text-xs font-medium px-2 transition-colors ${
                  authMethod === 'google'
                    ? 'bg-[#040FD9]/12 text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:text-[#98A2FF]'
                    : 'text-[#646B82] hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                }`}
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('email');
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-xl text-xs font-medium px-2 inline-flex items-center justify-center gap-1.5 transition-colors ${
                  authMethod === 'email'
                    ? 'bg-[#040FD9]/12 text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:text-[#98A2FF]'
                    : 'text-[#646B82] hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                }`}
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Email</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setAuthMethod('phone');
                  setErrorMsg(null);
                }}
                className={`min-h-[44px] rounded-xl text-xs font-medium px-2 inline-flex items-center justify-center gap-1.5 transition-colors ${
                  authMethod === 'phone'
                    ? 'bg-[#040FD9]/12 text-[#040FD9] dark:bg-[#4F5BFF]/20 dark:text-[#98A2FF]'
                    : 'text-[#646B82] hover:bg-[#F6F8FD] dark:hover:bg-white/5'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>+212 OTP</span>
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800/50 text-xs text-red-800 dark:text-red-200 flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {infoMsg && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{infoMsg}</span>
              </div>
            )}

            {/* Google Sign-In */}
            {authMethod === 'google' && (
              <div className="space-y-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleGoogleSignIn}
                  className="w-full min-h-[48px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white font-semibold text-sm flex items-center justify-center gap-3 hover:opacity-95 transition-opacity disabled:opacity-60"
                >
                  <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
                    />
                  </svg>
                  <span>
                    {loading
                      ? isAr
                        ? 'جاري الاتصال...'
                        : 'Connexion en cours...'
                      : isAr
                        ? 'المتابعة باستخدام Google'
                        : 'Continuer avec Google'}
                  </span>
                </button>
              </div>
            )}

            {/* Email & Password */}
            {authMethod === 'email' && (
              <form onSubmit={handleEmailAuth} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                    {isAr ? 'البريد الإلكتروني' : 'Adresse email'}
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="exemple@gmail.com"
                    className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                    {isAr ? 'كلمة المرور' : 'Mot de passe'}
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full min-h-[48px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-95 disabled:opacity-60"
                >
                  <span>
                    {isSignUp
                      ? isAr
                        ? 'إنشاء حساب جديد'
                        : 'Créer mon compte'
                      : isAr
                        ? 'تسجيل الدخول'
                        : 'Se connecter'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="w-full min-h-[40px] text-xs text-[#646B82] dark:text-slate-400 hover:text-[#040FD9] dark:hover:text-[#7A86FF] underline-offset-4 hover:underline"
                >
                  {isSignUp
                    ? isAr
                      ? 'لديك حساب بالفعل؟ تسجيل الدخول'
                      : 'Déjà inscrit ? Se connecter'
                    : isAr
                      ? 'جديد في تلميذ؟ إنشاء حساب'
                      : 'Pas encore de compte ? Créer un compte'}
                </button>
              </form>
            )}

            {/* Phone +212 OTP */}
            {authMethod === 'phone' && (
              <div className="space-y-3.5">
                {!confirmationResult ? (
                  <form onSubmit={handleSendOtp} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                        {isAr ? 'رقم الهاتف المغربي (+212)' : 'Numéro de téléphone (+212)'}
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+212612345678"
                        className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm tabular-nums"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[48px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <span>{isAr ? 'إرسال رمز التحقق SMS' : 'Recevoir le code SMS'}</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-medium text-[#646B82] dark:text-slate-300 mb-1">
                        {isAr ? 'رمز التحقق (6 أرقام)' : 'Code OTP reçu par SMS'}
                      </label>
                      <input
                        type="text"
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 bg-[#F6F8FD]/70 dark:bg-[#090E23] px-3.5 text-sm tabular-nums tracking-widest"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full min-h-[48px] rounded-xl bg-[#040FD9] dark:bg-[#4F5BFF] text-white font-semibold text-sm"
                    >
                      {isAr ? 'تأكيد الرمز' : 'Valider le code'}
                    </button>
                  </form>
                )}
                <div id="tilmid-recaptcha" />
              </div>
            )}

            {/* Privacy consent (Loi 09-08 / CNDP) */}
            <div className="mt-5 pt-4 border-t border-[#0D163D]/10 dark:border-white/10">
              <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#646B82] dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={privacyChecked}
                  onChange={(e) => setPrivacyChecked(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-[#0D163D]/30 accent-[#040FD9] dark:accent-[#7A86FF]"
                />
                <span>
                  {isAr ? 'أوافق على معالجة معطياتي وفق ' : 'J’accepte la '}
                  <button
                    type="button"
                    onClick={() => setPrivacyOpen(true)}
                    className="underline font-medium text-[#040FD9] dark:text-[#7A86FF]"
                  >
                    {isAr ? 'سياسة الخصوصية (القانون 09-08)' : 'politique de confidentialité (Loi 09-08 / CNDP)'}
                  </button>
                  .
                </span>
              </label>
            </div>

            {/* Guest exploration */}
            <div className="mt-4">
              <button
                type="button"
                onClick={onGuestBrowse}
                className="w-full min-h-[44px] rounded-xl border border-[#0D163D]/15 dark:border-white/15 text-xs sm:text-sm font-medium text-[#0D163D] dark:text-[#F4F6FC] hover:bg-[#F6F8FD] dark:hover:bg-white/5 transition-colors inline-flex items-center justify-center gap-2"
              >
                <ShieldCheck className="w-4 h-4 text-[#040FD9] dark:text-[#7A86FF]" />
                <span>
                  {isAr
                    ? 'تصفح دليل المدارس والمواعيد بدون حساب'
                    : 'Explorer les écoles et le calendrier sans compte'}
                </span>
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full max-w-6xl mx-auto px-4 sm:px-8 py-4 border-t border-[#0D163D]/8 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-xs text-[#646B82] dark:text-slate-400">
          {isAr ? 'تواصل مع تلميذ :' : 'Contacter TILMID :'}
        </span>
        <TilmidSocialLinks language={language} compact />
      </footer>

      <PrivacyModal open={privacyOpen} onClose={() => setPrivacyOpen(false)} language={language} />
    </div>
  );
};
