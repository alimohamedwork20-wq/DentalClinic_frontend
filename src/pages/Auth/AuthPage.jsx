import { useState } from "react";
import { useNavigation } from "@/context/NavigationContext";
import { AuthService } from "@/services/AuthService";
import { PatientService } from "@/services/PatientService";
import { useLocalization } from "@/context/LocalizationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { CheckCircle2, Eye, EyeOff, Lock, Plus, Syringe, ArrowRight, Mail, Smartphone } from "lucide-react";

const fieldClass = "h-11 rounded-xl border-slate-200 bg-slate-50 focus-visible:bg-white";
const initialRegister = {
  fullName: "", address: "", gender: "1", dateOfBirth: "",
  userName: "", email: "", phoneNumber: "", password: "", confirmPassword: "",
};

function Field({ label, id, ...props }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-xs font-semibold text-slate-600">{label}</Label>
      <Input id={id} className={fieldClass} {...props} />
    </div>
  );
}

export default function AuthPage() {
  const { localize, direction } = useLocalization("Auth");
  const { navigate, params } = useNavigation();
  const [mode, setMode] = useState(params?.mode === "alreadyHavePatient" ? "alreadyHavePatient" : "login");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [register, setRegister] = useState(initialRegister);
  const [forgotEmail, setForgotEmail] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirmPassword, setResetConfirmPassword] = useState("");
  const [resetUserId, setResetUserId] = useState("");
  const [resetVerified, setResetVerified] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const updateRegister = (key, value) => setRegister((current) => ({ ...current, [key]: value }));

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!identifier.trim() || !password) return toast.error(localize("Auth:Login:CredentialsHint"));
    setSubmitting(true);
    try {
      const result = await AuthService.login(identifier.trim(), password, true);
      if (result?.result !== 1) throw new Error(result?.description || localize("Auth:Login:Error"));
      toast.success(localize("Auth:Login:Success"));
      navigate("dashboard");
    } catch (error) {
      toast.error(error.message || localize("Auth:Login:UnexpectedError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    const required = ["fullName", "userName", "email", "phoneNumber", "dateOfBirth", "password", "confirmPassword"];
    if (required.some((key) => !String(register[key] ?? "").trim())) {
      return toast.error(localize("Auth:Validation:RequiredFields"));
    }
    if (register.password !== register.confirmPassword) return toast.error(localize("Auth:Validation:PasswordsDoNotMatch"));
    if (register.password.length < 6) return toast.error(localize("Auth:Validation:PasswordTooShort"));
    setSubmitting(true);
    try {
      const payload = {
        userName: register.userName.trim(),
        emailAddress: register.email.trim(),
        password: register.password,
        appName: "DentalClinic",
        extraProperties: {
          FullName: register.fullName.trim(),
          PhoneNumber: register.phoneNumber.trim(),
          Address: register.address.trim(),
          Gender: Number(register.gender),
          DateOfBirth: new Date(register.dateOfBirth + "T00:00:00.000Z").toISOString(),
        },
      };
      await AuthService.register(payload);
      toast.success(localize("Auth:Registration:Success"));
      setIdentifier(register.userName);
      setPassword("");
      setMode("login");
    } catch (error) {
      toast.error(error.message || localize("Auth:Registration:CreateAccountError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterExistingPatient = async (event) => {
    event.preventDefault();
    const patientId = localStorage.getItem("patient-registration-id");
    const verificationCode = localStorage.getItem("patient-registration-code");

    if (!patientId || !verificationCode) {
      toast.error(localize("Auth:PatientActivation:VerificationExpired"));
      setMode("login");
      return;
    }
    if (!register.userName.trim() || !register.email.trim() || !register.password || !register.confirmPassword) {
      toast.error(localize("Auth:Registration:CompleteHint"));
      return;
    }
    if (register.password !== register.confirmPassword) {
      toast.error(localize("Auth:Validation:PasswordsDoNotMatchWithPeriod"));
      return;
    }
    if (register.password.length < 6) {
      toast.error(localize("Auth:Validation:PasswordTooShortWithPeriod"));
      return;
    }

    setSubmitting(true);
    try {
      await PatientService.alreadyHavePatient(patientId, verificationCode, {
        userName: register.userName.trim(),
        email: register.email.trim(),
        password: register.password,
      });
      localStorage.removeItem("patient-registration-id");
      localStorage.removeItem("patient-registration-code");
      toast.success(localize("Auth:PatientActivation:Success"));
      setIdentifier(register.userName.trim());
      setPassword("");
      setRegister(initialRegister);
      setMode("login");
    } catch (error) {
      toast.error(error?.message || localize("Auth:Registration:CreateAccountFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendResetCode = async (event) => {
    event.preventDefault();
    if (!forgotEmail.trim()) return toast.error(localize("Auth:Recovery:EnterEmail"));
    setSubmitting(true);
    try {
      const result = await AuthService.sendPasswordResetCode({
        email: forgotEmail.trim(),
        appName: "DentalClinic",
      });
      const userId = result?.userId || result?.id || result?.result?.userId || "";
      setResetUserId(userId);
      setResetVerified(false);
      toast.success(localize("Auth:Recovery:GenericSuccessMessage"));
      setMode("reset");
    } catch (error) {
      toast.error(error.message || localize("Auth:Recovery:SendCodeError"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyResetCode = async (event) => {
    event.preventDefault();
    if (!resetUserId) return toast.error(localize("Auth:PatientActivation:MissingUserId"));
    if (!resetCode.trim()) return toast.error(localize("Auth:Recovery:EnterCode"));
    setSubmitting(true);
    try {
      await AuthService.verifyPasswordResetToken({ userId: resetUserId, resetToken: resetCode.trim() });
      setResetVerified(true);
      toast.success(localize("Auth:Recovery:CodeVerified"));
    } catch (error) {
      toast.error(error.message || localize("Auth:Recovery:InvalidOrExpiredCode"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (event) => {
    event.preventDefault();
    if (resetPassword.length < 6) return toast.error(localize("Auth:Validation:PasswordTooShort"));
    if (resetPassword !== resetConfirmPassword) return toast.error(localize("Auth:Validation:PasswordsDoNotMatch"));
    setSubmitting(true);
    try {
      await AuthService.resetPassword({
        userId: resetUserId,
        resetToken: resetCode.trim(),
        password: resetPassword,
      });
      toast.success(localize("Auth:Recovery:PasswordChanged"));
      setMode("login");
      setPassword("");
      setResetCode("");
      setResetPassword("");
      setResetConfirmPassword("");
    } catch (error) {
      toast.error(error.message || localize("Auth:Recovery:ChangePasswordError"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div dir={direction} className="flex min-h-screen items-center justify-center bg-[linear-gradient(135deg,#8bd2f4,#eaf4ff)] px-4 py-8">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:min-h-[650px] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-blue-600 to-sky-400 p-10 text-white lg:flex">
          <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full border border-white/20" />
          <div className="absolute -left-12 -top-12 h-56 w-56 rounded-full border border-white/20" />
          <div className="relative flex items-center gap-3 text-xl font-bold"><span className="grid h-11 w-11 place-items-center rounded-xl bg-white/15"><Plus /></span>{localize("Auth:Landing:ClinicName")} </div>
          <div className="relative space-y-5">
            <div className="mx-auto grid h-64 w-64 place-items-center rounded-full bg-white/15 text-8xl">{localize("Auth:Common:ToothIcon")}</div>
            <h1 className="text-center text-3xl font-bold">{localize("Auth:Landing:Headline")}</h1>
            <p className="text-center leading-8 text-blue-50">{localize("Auth:Landing:Description")}</p>
          </div>
          <div className="relative flex justify-center gap-6 text-sm text-blue-50"><span className="flex items-center gap-2"><CheckCircle2 size={17}/>{localize("Auth:Landing:TrustedCare")} </span><span className="flex items-center gap-2"><Syringe size={17}/>{localize("Auth:Landing:OngoingFollowUp")} </span></div>
        </section>

        <section className="flex min-w-0 flex-col justify-center px-5 py-8 sm:px-10 lg:px-14">
          <div className="mb-7 flex items-center gap-3 lg:hidden"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-600 text-white"><Plus /></span><span className="text-lg font-bold text-slate-900">{localize("Auth:Landing:ClinicName")}</span></div>

          {mode === "login" && <>
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900">{localize("Auth:Login:WelcomeBack")}</h2>
              <p className="mt-2 text-sm text-slate-500">{localize("Auth:Landing:LoginOrRegister")}</p>
            </div>
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
              <button type="button" onClick={() => setMode("register")} className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-500 hover:bg-white">{localize("Auth:Registration:NewPatient")}</button>
              <button type="button" className="rounded-lg bg-white px-3 py-3 text-sm font-semibold text-blue-600 shadow-sm">{localize("Auth:Registration:RegisteredPatient")}</button>
            </div>
            <form onSubmit={handleLogin} className="space-y-5">
              <Field id="identifier" label={localize("Auth:Login:IdentifierPlaceholder")} value={identifier} onChange={(e) => setIdentifier(e.target.value)} autoComplete="username" placeholder={localize("Auth:Registration:AccountDetails")} />
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-xs font-semibold text-slate-600">{localize("Auth:Form:Password")}</Label>
                <div className="relative"><Input id="login-password" className={fieldClass + " pl-11"} type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" /><button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute left-3 top-3 text-slate-400" aria-label={localize("Auth:Form:TogglePasswordVisibility")}>{showPassword ? <Eye size={18}/> : <EyeOff size={18}/>}</button></div>
              </div>
              <button type="button" onClick={() => { setForgotEmail(identifier.includes("@") ? identifier : ""); setMode("forgot"); }} className="text-sm text-blue-600 hover:underline">{localize("Auth:Recovery:ForgotPassword")}</button>
              <Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-blue-600 text-base hover:bg-blue-700">{submitting ? localize("Auth:Messages:LoggingIn") : localize("Auth:Login:Title")}</Button>
              <button type="button" onClick={() => setMode("code")} className="flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-blue-600 hover:underline"><Smartphone size={17}/>{localize("Auth:Login:WithCode")} </button>
            </form>
          </>}

          {mode === "register" && <>
            <button type="button" onClick={() => setMode("login")} className="mb-5 flex items-center gap-2 self-start text-sm text-blue-600"><ArrowRight size={17}/>{localize("Auth:Actions:BackToLogin")} </button>
            <h2 className="text-2xl font-bold text-slate-900">{localize("Auth:Registration:PatientAccount")}</h2>
            <p className="mb-5 mt-2 text-sm text-slate-500">{localize("Auth:Registration:Description")}</p>
            <form onSubmit={handleRegister} className="grid max-h-[62vh] grid-cols-1 gap-4 overflow-y-auto px-1 sm:grid-cols-2">
              <div className="sm:col-span-2"><Field id="fullName" label={localize("Auth:Form:FullName")} value={register.fullName} onChange={(e) => updateRegister("fullName", e.target.value)} autoComplete="name" /></div>
              <Field id="userName" label={localize("Auth:Form:Username")} value={register.userName} onChange={(e) => updateRegister("userName", e.target.value)} autoComplete="username" />
              <Field id="email" label={localize("Auth:Form:Email")} type="email" value={register.email} onChange={(e) => updateRegister("email", e.target.value)} autoComplete="email" />
              <Field id="phoneNumber" label={localize("Auth:Form:PhoneNumber")} type="tel" value={register.phoneNumber} onChange={(e) => updateRegister("phoneNumber", e.target.value)} autoComplete="tel" />
              <Field id="dateOfBirth" label={localize("Auth:Form:DateOfBirth")} type="date" value={register.dateOfBirth} onChange={(e) => updateRegister("dateOfBirth", e.target.value)} />
              <div className="space-y-2"><Label htmlFor="gender" className="text-xs font-semibold text-slate-600">{localize("Auth:Form:Gender")}</Label><select id="gender" value={register.gender} onChange={(e) => updateRegister("gender", e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm"><option value="1">{localize("Auth:Gender:Male")}</option><option value="2">{localize("Auth:Gender:Female")}</option></select></div>
              <Field id="address" label={localize("Auth:Form:Address")} value={register.address} onChange={(e) => updateRegister("address", e.target.value)} />
              <Field id="register-password" label={localize("Auth:Form:Password")} type="password" value={register.password} onChange={(e) => updateRegister("password", e.target.value)} autoComplete="new-password" />
              <Field id="confirmPassword" label={localize("Auth:Form:ConfirmPassword")} type="password" value={register.confirmPassword} onChange={(e) => updateRegister("confirmPassword", e.target.value)} autoComplete="new-password" />
              <div className="pt-2 sm:col-span-2"><Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-blue-600 hover:bg-blue-700">{submitting ? localize("Auth:Messages:CreatingAccount") : localize("Auth:Registration:PatientAccountTitle")}</Button></div>
            </form>
          </>}

          {mode === "alreadyHavePatient" && <>
            <button type="button" onClick={() => navigate("patientPin")} className="mb-5 flex items-center gap-2 self-start text-sm text-blue-600"><ArrowRight size={17}/>{localize("Auth:Actions:BackToPinVerification")} </button>
            <h2 className="text-2xl font-bold text-slate-900">{localize("Auth:Registration:CompleteTitle")}</h2>
            <p className="mb-5 mt-2 text-sm text-slate-500">{localize("Auth:PatientActivation:LoginHint")}</p>
            <form onSubmit={handleRegisterExistingPatient} className="space-y-4">
              <Field id="existing-userName" label={localize("Auth:Form:Username")} value={register.userName} onChange={(e) => updateRegister("userName", e.target.value)} autoComplete="username" />
              <Field id="existing-email" label={localize("Auth:Form:Email")} type="email" value={register.email} onChange={(e) => updateRegister("email", e.target.value)} autoComplete="email" />
              <Field id="existing-password" label={localize("Auth:Form:Password")} type="password" value={register.password} onChange={(e) => updateRegister("password", e.target.value)} autoComplete="new-password" />
              <Field id="existing-confirm-password" label={localize("Auth:Form:ConfirmPassword")} type="password" value={register.confirmPassword} onChange={(e) => updateRegister("confirmPassword", e.target.value)} autoComplete="new-password" />
              <Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-blue-600 hover:bg-blue-700">{submitting ? localize("Auth:Messages:CreatingAccount") : localize("Auth:PatientActivation:CreateAndLinkAccount")}</Button>
            </form>
          </>}

          {mode === "forgot" && <>
            <button type="button" onClick={() => setMode("login")} className="mb-5 flex items-center gap-2 self-start text-sm text-blue-600"><ArrowRight size={17}/>{localize("Auth:Actions:BackToLogin")} </button>
            <div className="mb-6"><div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><Mail/></div><h2 className="text-2xl font-bold text-slate-900">{localize("Auth:Recovery:ForgotPassword")}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{localize("Auth:Recovery:EmailHint")}</p></div>
            <form onSubmit={handleSendResetCode} className="space-y-5"><Field id="forgot-email" label={localize("Auth:Form:Email")} type="email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} autoComplete="email"/><Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-blue-600 hover:bg-blue-700">{submitting ? localize("Auth:Messages:Sending") : localize("Auth:Recovery:SendCode")}</Button></form>
          </>}

          {mode === "reset" && <>
            <button type="button" onClick={() => setMode("forgot")} className="mb-5 flex items-center gap-2 self-start text-sm text-blue-600"><ArrowRight size={17}/>{localize("Auth:Recovery:ChangeEmail")} </button>
            <h2 className="text-2xl font-bold text-slate-900">{localize("Auth:Recovery:Title")}</h2>
            <p className="mb-5 mt-2 text-sm text-slate-500">{localize("Auth:Recovery:CodeHint")}</p>
            {!resetVerified ? <form onSubmit={handleVerifyResetCode} className="space-y-5"><Field id="reset-code" label={localize("Auth:Recovery:Code")} value={resetCode} onChange={(e) => setResetCode(e.target.value)} autoComplete="one-time-code"/><Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-blue-600 hover:bg-blue-700">{submitting ? localize("Auth:Messages:Verifying") : localize("Auth:Recovery:VerifyCode")}</Button></form> : <form onSubmit={handleResetPassword} className="space-y-5"><Field id="new-password" label={localize("Auth:Form:NewPassword")} type="password" value={resetPassword} onChange={(e) => setResetPassword(e.target.value)} autoComplete="new-password"/><Field id="confirm-new-password" label={localize("Auth:Form:ConfirmPassword")} type="password" value={resetConfirmPassword} onChange={(e) => setResetConfirmPassword(e.target.value)} autoComplete="new-password"/><Button type="submit" disabled={submitting} className="h-12 w-full rounded-xl bg-blue-600 hover:bg-blue-700">{submitting ? localize("Auth:Messages:Saving") : localize("Auth:Recovery:ChangePassword")}</Button></form>}
          </>}

          {mode === "code" && <>
            <button type="button" onClick={() => setMode("login")} className="mb-5 flex items-center gap-2 self-start text-sm text-blue-600"><ArrowRight size={17}/>{localize("Auth:Actions:BackToLogin")} </button>
            <div className="mb-6"><div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-blue-600"><Smartphone/></div><h2 className="text-2xl font-bold text-slate-900">{localize("Auth:PatientActivation:ExistingPatientTitle")}</h2><p className="mt-2 text-sm leading-6 text-slate-500">{localize("Auth:PatientActivation:ExistingFileHint")}</p></div>
            <Button type="button" onClick={() => navigate("patientPin")} className="h-12 w-full rounded-xl bg-blue-600 hover:bg-blue-700">{localize("Auth:PatientActivation:GoToPinVerification")}</Button>
          </>}
        </section>
      </div>
    </div>
  );
}
