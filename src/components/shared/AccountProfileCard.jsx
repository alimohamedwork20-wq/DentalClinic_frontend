import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  Loader2,
  Lock,
  LogIn,
  Mail,
  Pencil,
  Phone,
  RefreshCw,
  Save,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { AuthService } from "@/services/AuthService";
import { useLocalization } from "@/context/LocalizationContext";
import { useNavigation } from "@/context/NavigationContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const EMPTY_FORM = {
  userName: "",
  name: "",
  surname: "",
  email: "",
  phoneNumber: "",
  currentPassword: "",
};

const EMPTY_PASSWORD_FORM = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ABP returns validation problems as error.validationErrors[] = { message, members: ["Email"] }.
function readValidationErrors(error) {
  const list = error?.details?.error?.validationErrors;

  if (!Array.isArray(list)) return {};

  return list.reduce((result, item) => {
    const member = String(item?.members?.[0] ?? "").toLowerCase();

    if (member && item?.message) result[member] = item.message;

    return result;
  }, {});
}

/**
 * Profile tab card shared by the patient and the doctor portals.
 *
 * Editable fields come from the ABP account API (GET/PUT /api/account/my-profile).
 * Everything the account API cannot store (gender, birth date, address, medical notes,
 * specialty, bio, ...) is passed in through `readOnlyFields` and shown read-only.
 */
export default function AccountProfileCard({
  subtitleKey,
  subtitleFallback,
  fallbackName = "",
  avatarUrl = "",
  AvatarIcon = UserRound,
  readOnlyFields = [],
  readOnlyTitleKey,
  readOnlyTitleFallback,
  readOnlyHintKey,
  readOnlyHintFallback,
  noteKey,
  noteFallback,
  onSaved,
}) {
  const { localize } = useLocalization();
  const { navigate } = useNavigation();

  const t = useCallback((key, fallback) => localize(key, fallback), [localize]);

  const [profile, setProfile] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | ready | unauthorized | error
  const [loadError, setLoadError] = useState("");

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);

  const [passwordOpen, setPasswordOpen] = useState(false);
  const [passwordForm, setPasswordForm] = useState(EMPTY_PASSWORD_FORM);
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordError, setPasswordError] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);

  const loadProfile = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setStatus("loading");
        setLoadError("");
      }

      try {
        const result = await AuthService.getMyProfile();

        setProfile(result ?? null);
        setStatus("ready");
      } catch (error) {
        if (error?.status === 401) {
          setStatus("unauthorized");
          return;
        }

        setLoadError(
          error?.message || t("AccountProfile:Texts:LoadFailed", "تعذر تحميل بيانات الحساب."),
        );
        setStatus("error");
      }
    },
    [t],
  );

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const displayName =
    [profile?.name, profile?.surname].filter(Boolean).join(" ").trim() || fallbackName;

  const emailChanged = useMemo(() => {
    if (!editing) return false;

    return (form.email || "").trim().toLowerCase() !== (profile?.email || "").trim().toLowerCase();
  }, [editing, form.email, profile?.email]);

  // ABP asks for the current password before it lets a user with a password change the email.
  const needsCurrentPassword = emailChanged && Boolean(profile?.hasPassword);

  const setField = (name, value) => {
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const startEdit = () => {
    setForm({
      userName: profile?.userName ?? "",
      name: profile?.name ?? "",
      surname: profile?.surname ?? "",
      email: profile?.email ?? "",
      phoneNumber: profile?.phoneNumber ?? "",
      currentPassword: "",
    });
    setFieldErrors({});
    setSaveError("");
    setEditing(true);
  };

  const cancelEdit = () => {
    setEditing(false);
    setFieldErrors({});
    setSaveError("");
  };

  const saveProfile = async () => {
    const errors = {};

    if (!form.name.trim() && !form.surname.trim()) {
      errors.name = t("AccountProfile:Texts:NameRequired", "الاسم مطلوب.");
    }

    if (form.email.trim() && !EMAIL_PATTERN.test(form.email.trim())) {
      errors.email = t("AccountProfile:Texts:EmailInvalid", "البريد الإلكتروني غير صالح.");
    }

    if (needsCurrentPassword && !form.currentPassword) {
      errors.currentPassword = t(
        "AccountProfile:Texts:CurrentPasswordRequired",
        "أدخل كلمة المرور الحالية.",
      );
    }

    if (Object.keys(errors).length) {
      setFieldErrors(errors);
      return;
    }

    const payload = {
      userName: form.userName.trim() || null,
      name: form.name.trim() || null,
      surname: form.surname.trim() || null,
      email: form.email.trim() || null,
      phoneNumber: form.phoneNumber.trim() || null,
      concurrencyStamp: profile?.concurrencyStamp ?? null,
    };

    if (needsCurrentPassword) payload.currentPassword = form.currentPassword;

    setSaving(true);
    setSaveError("");
    setFieldErrors({});

    try {
      const result = await AuthService.updateMyProfile(payload);

      setProfile(result ?? { ...profile, ...payload });
      setEditing(false);
      toast.success(t("AccountProfile:Texts:ProfileSaved", "تم حفظ بيانات الحساب."));
      onSaved?.(result);
    } catch (error) {
      if (error?.status === 401) {
        setStatus("unauthorized");
        return;
      }

      const messages = readValidationErrors(error);

      if (messages.name || messages.surname) {
        setFieldErrors((current) => ({
          ...current,
          name: messages.name || messages.surname,
        }));
      }

      if (messages.email) setFieldErrors((current) => ({ ...current, email: messages.email }));
      if (messages.phonenumber)
        setFieldErrors((current) => ({ ...current, phoneNumber: messages.phonenumber }));
      if (messages.currentpassword)
        setFieldErrors((current) => ({ ...current, currentPassword: messages.currentpassword }));

      setSaveError(
        error?.message || t("AccountProfile:Texts:SaveFailed", "تعذر حفظ البيانات. حاول مرة أخرى."),
      );
    } finally {
      setSaving(false);
    }
  };

  const setPasswordField = (name, value) => {
    setPasswordForm((current) => ({ ...current, [name]: value }));
    setPasswordErrors((current) => ({ ...current, [name]: undefined }));
  };

  const changePassword = async () => {
    const errors = {};

    if (profile?.hasPassword && !passwordForm.currentPassword) {
      errors.currentPassword = t(
        "AccountProfile:Texts:CurrentPasswordRequired",
        "أدخل كلمة المرور الحالية.",
      );
    }

    if (passwordForm.newPassword.length < MIN_PASSWORD_LENGTH) {
      errors.newPassword = t(
        "AccountProfile:Texts:PasswordTooShort",
        "كلمة المرور يجب ألا تقل عن 6 أحرف.",
      );
    } else if (profile?.hasPassword && passwordForm.newPassword === passwordForm.currentPassword) {
      errors.newPassword = t(
        "AccountProfile:Texts:PasswordSameAsOld",
        "كلمة المرور الجديدة لا يمكن أن تكون مثل الحالية.",
      );
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      errors.confirmPassword = t(
        "AccountProfile:Texts:PasswordsDoNotMatch",
        "كلمتا المرور غير متطابقتين.",
      );
    }

    if (Object.keys(errors).length) {
      setPasswordErrors(errors);
      return;
    }

    setPasswordSaving(true);
    setPasswordError("");
    setPasswordErrors({});

    try {
      await AuthService.changePassword({
        currentPassword: profile?.hasPassword ? passwordForm.currentPassword : undefined,
        newPassword: passwordForm.newPassword,
      });

      setPasswordForm(EMPTY_PASSWORD_FORM);
      setPasswordOpen(false);
      toast.success(t("AccountProfile:Texts:PasswordChanged", "تم تغيير كلمة المرور."));

      // A password change updates the user row, so the concurrency stamp we hold is stale.
      void loadProfile({ silent: true });
    } catch (error) {
      if (error?.status === 401) {
        setStatus("unauthorized");
        return;
      }

      const messages = readValidationErrors(error);

      if (messages.currentpassword || messages.newpassword) {
        setPasswordErrors({
          currentPassword: messages.currentpassword,
          newPassword: messages.newpassword,
        });
      }

      setPasswordError(
        error?.message || t("AccountProfile:Texts:PasswordChangeFailed", "تعذر تغيير كلمة المرور."),
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  const subtitle = t(subtitleKey, subtitleFallback);

  return (
    <section dir="rtl" className="max-w-3xl rounded-2xl border bg-card p-5 shadow-sm sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-primary/10 text-primary">
            {avatarUrl ? (
              <img src={avatarUrl} alt={displayName} className="h-full w-full object-cover" />
            ) : (
              <AvatarIcon className="h-9 w-9" />
            )}
          </div>

          <div>
            <h2 className="text-xl font-bold">
              {displayName || t("AccountProfile:Texts:MyAccount", "حسابي")}
            </h2>

            <p className="text-sm text-muted-foreground">{subtitle}</p>
          </div>
        </div>

        {status === "ready" &&
          (editing ? (
            <div className="flex gap-2">
              <Button variant="outline" onClick={cancelEdit} disabled={saving}>
                <X className="ml-1 h-4 w-4" />
                {t("AccountProfile:Texts:Cancel", "إلغاء")}
              </Button>

              <Button onClick={saveProfile} disabled={saving}>
                {saving ? (
                  <Loader2 className="ml-1 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="ml-1 h-4 w-4" />
                )}
                {saving
                  ? t("AccountProfile:Texts:Saving", "جارٍ الحفظ…")
                  : t("AccountProfile:Texts:SaveChanges", "حفظ التغييرات")}
              </Button>
            </div>
          ) : (
            <Button onClick={startEdit}>
              <Pencil className="ml-2 h-4 w-4" />
              {t("AccountProfile:Texts:EditProfile", "تعديل الملف")}
            </Button>
          ))}
      </div>

      {status === "loading" && (
        <div className="flex items-center gap-2 rounded-xl bg-secondary/50 p-4 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {t("AccountProfile:Texts:LoadingProfile", "جارٍ تحميل بيانات الحساب…")}
        </div>
      )}

      {status === "unauthorized" && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-destructive">
            <AlertCircle className="h-4 w-4" />
            {t("AccountProfile:Texts:SessionExpired", "انتهت الجلسة. سجّل الدخول من جديد.")}
          </p>

          <Button variant="outline" className="mt-3" onClick={() => navigate("auth")}>
            <LogIn className="ml-2 h-4 w-4" />
            {t("AccountProfile:Texts:LoginAgain", "تسجيل الدخول")}
          </Button>
        </div>
      )}

      {status === "error" && (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 p-4">
          <p className="flex items-center gap-2 text-sm font-medium text-destructive">
            <AlertCircle className="h-4 w-4" />
            {loadError}
          </p>

          <Button variant="outline" className="mt-3" onClick={() => void loadProfile()}>
            <RefreshCw className="ml-2 h-4 w-4" />
            {t("AccountProfile:Texts:Retry", "إعادة المحاولة")}
          </Button>
        </div>
      )}

      {status === "ready" && (
        <>
          {saveError && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {editing ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={t("AccountProfile:Texts:UserName", "اسم المستخدم")}>
                <Input value={form.userName} disabled dir="ltr" className="text-start" />

                <span className="block text-xs font-normal text-muted-foreground">
                  {t(
                    "AccountProfile:Texts:UserNameHint",
                    "اسم المستخدم هو اسم الدخول، ولا يمكن تغييره من هنا.",
                  )}
                </span>
              </Field>

              <Field
                label={t("AccountProfile:Texts:Email", "البريد الإلكتروني")}
                error={fieldErrors.email}
              >
                <Input
                  type="email"
                  dir="ltr"
                  className={cn("text-start", fieldErrors.email && "border-destructive")}
                  value={form.email}
                  onChange={(event) => setField("email", event.target.value)}
                />
              </Field>

              <Field
                label={t("AccountProfile:Texts:FirstName", "الاسم الأول")}
                error={fieldErrors.name}
              >
                <Input
                  className={cn(fieldErrors.name && "border-destructive")}
                  value={form.name}
                  onChange={(event) => setField("name", event.target.value)}
                />
              </Field>

              <Field label={t("AccountProfile:Texts:Surname", "اسم العائلة")}>
                <Input
                  value={form.surname}
                  onChange={(event) => setField("surname", event.target.value)}
                />
              </Field>

              <Field
                label={t("AccountProfile:Texts:PhoneNumber", "رقم الهاتف")}
                error={fieldErrors.phoneNumber}
              >
                <Input
                  type="tel"
                  dir="ltr"
                  className={cn("text-start", fieldErrors.phoneNumber && "border-destructive")}
                  value={form.phoneNumber}
                  onChange={(event) => setField("phoneNumber", event.target.value)}
                />
              </Field>

              {needsCurrentPassword && (
                <Field
                  label={t("AccountProfile:Texts:CurrentPassword", "كلمة المرور الحالية")}
                  error={fieldErrors.currentPassword}
                >
                  <Input
                    type="password"
                    dir="ltr"
                    className={cn(
                      "text-start",
                      fieldErrors.currentPassword && "border-destructive",
                    )}
                    value={form.currentPassword}
                    onChange={(event) => setField("currentPassword", event.target.value)}
                  />

                  <span className="block text-xs font-normal text-muted-foreground">
                    {t(
                      "AccountProfile:Texts:CurrentPasswordForEmail",
                      "مطلوبة لتأكيد تغيير البريد الإلكتروني.",
                    )}
                  </span>
                </Field>
              )}
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2">
              <Info
                icon={UserRound}
                ltr
                label={t("AccountProfile:Texts:UserName", "اسم المستخدم")}
                value={profile?.userName || t("AccountProfile:Texts:NotRegistered", "غير مسجل")}
              />

              <Info
                icon={Mail}
                ltr
                label={t("AccountProfile:Texts:Email", "البريد الإلكتروني")}
                value={profile?.email || t("AccountProfile:Texts:NotRegistered", "غير مسجل")}
              />

              <Info
                icon={Phone}
                ltr
                label={t("AccountProfile:Texts:PhoneNumber", "رقم الهاتف")}
                value={profile?.phoneNumber || t("AccountProfile:Texts:NotRegistered", "غير مسجل")}
              />
            </div>
          )}

          {readOnlyFields.length > 0 && (
            <div className="mt-6 rounded-2xl border border-dashed bg-secondary/30 p-4">
              <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                <Lock className="h-4 w-4 text-primary" />
                {t(readOnlyTitleKey, readOnlyTitleFallback)}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {readOnlyFields.map((field) => (
                  <div
                    key={field.label}
                    className={cn("flex items-start gap-3", field.wide && "sm:col-span-2")}
                  >
                    <span className="rounded-lg bg-card p-2 text-primary">
                      <field.icon className="h-4 w-4" />
                    </span>

                    <div>
                      <p className="text-xs text-muted-foreground">{field.label}</p>
                      <p className="mt-1 text-sm font-medium">{field.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-3 text-xs leading-6 text-muted-foreground">
                {t(readOnlyHintKey, readOnlyHintFallback)}
              </p>
            </div>
          )}

          <div className="mt-6 rounded-2xl border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold">
                  {profile?.hasPassword
                    ? t("AccountProfile:Texts:ChangePassword", "تغيير كلمة المرور")
                    : t("AccountProfile:Texts:SetPassword", "تعيين كلمة المرور")}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {t(
                    "AccountProfile:Texts:ChangePasswordHint",
                    "اختر كلمة مرور قوية لا تقل عن 6 أحرف.",
                  )}
                </p>
              </div>

              <Button variant="outline" size="sm" onClick={() => setPasswordOpen((open) => !open)}>
                {passwordOpen
                  ? t("AccountProfile:Texts:Close", "إغلاق")
                  : profile?.hasPassword
                    ? t("AccountProfile:Texts:ChangePassword", "تغيير كلمة المرور")
                    : t("AccountProfile:Texts:SetPassword", "تعيين كلمة المرور")}
              </Button>
            </div>

            {passwordOpen && (
              <div className="mt-4 space-y-4">
                {passwordError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{passwordError}</span>
                  </div>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  {profile?.hasPassword && (
                    <Field
                      label={t("AccountProfile:Texts:CurrentPassword", "كلمة المرور الحالية")}
                      error={passwordErrors.currentPassword}
                    >
                      <Input
                        type="password"
                        dir="ltr"
                        className={cn(
                          "text-start",
                          passwordErrors.currentPassword && "border-destructive",
                        )}
                        value={passwordForm.currentPassword}
                        onChange={(event) =>
                          setPasswordField("currentPassword", event.target.value)
                        }
                      />
                    </Field>
                  )}

                  <Field
                    label={t("AccountProfile:Texts:NewPassword", "كلمة المرور الجديدة")}
                    error={passwordErrors.newPassword}
                  >
                    <Input
                      type="password"
                      dir="ltr"
                      className={cn(
                        "text-start",
                        passwordErrors.newPassword && "border-destructive",
                      )}
                      value={passwordForm.newPassword}
                      onChange={(event) => setPasswordField("newPassword", event.target.value)}
                    />
                  </Field>

                  <Field
                    label={t("AccountProfile:Texts:ConfirmPassword", "تأكيد كلمة المرور")}
                    error={passwordErrors.confirmPassword}
                  >
                    <Input
                      type="password"
                      dir="ltr"
                      className={cn(
                        "text-start",
                        passwordErrors.confirmPassword && "border-destructive",
                      )}
                      value={passwordForm.confirmPassword}
                      onChange={(event) => setPasswordField("confirmPassword", event.target.value)}
                    />
                  </Field>
                </div>

                <div className="flex justify-end">
                  <Button onClick={changePassword} disabled={passwordSaving}>
                    {passwordSaving ? (
                      <Loader2 className="ml-1 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="ml-1 h-4 w-4" />
                    )}
                    {passwordSaving
                      ? t("AccountProfile:Texts:Saving", "جارٍ الحفظ…")
                      : t("AccountProfile:Texts:ChangePassword", "تغيير كلمة المرور")}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {noteKey && (
            <p className="mt-6 rounded-xl bg-secondary/60 p-3 text-xs leading-6 text-muted-foreground">
              {t(noteKey, noteFallback)}
            </p>
          )}
        </>
      )}
    </section>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      {label}
      {children}
      {error && <span className="block text-xs font-normal text-destructive">{error}</span>}
    </label>
  );
}

function Info({ icon: Icon, label, value, ltr = false }) {
  return (
    <div className="flex items-start gap-3">
      <span className="rounded-lg bg-secondary p-2 text-primary">
        <Icon className="h-4 w-4" />
      </span>

      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="mt-1 truncate text-sm font-medium" dir={ltr ? "ltr" : undefined}>
          {value}
        </p>
      </div>
    </div>
  );
}
