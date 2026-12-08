import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Camera, X } from "lucide-react";
import { T } from "../../../lib/types/common";
import MemberService from "../../services/MemberService";
import { LoginInput, MemberInput } from "../../../lib/types/member";
import { Messages } from "../../../lib/config";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { useGlobals } from "../hooks/useGlobals";
import Hills from "../product/Hills";

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
  setSignupOpen: (isOpen: boolean) => void;
  setLoginOpen: (isOpen: boolean) => void;
}

export default function AuthenticationModal(props: AuthenticationModalProps) {
  const { signupOpen, loginOpen, handleSignupClose, handleLoginClose, setSignupOpen, setLoginOpen } = props;
  const { setAuthMember } = useGlobals();
  const { t } = useTranslation();
  const [memberNick, setMemberNick] = useState<string>("");
  const [memberPhone, setMemberPhone] = useState<string>("");
  const [memberPassword, setMemberPassword] = useState<string>("");
  const [memberImage, setMemberImage] = useState<File | null>(null); // ixtiyoriy profil rasmi
  const [imagePreview, setImagePreview] = useState<string>("");

  const open = signupOpen || loginOpen;
  const close = () => (signupOpen ? handleSignupClose() : handleLoginClose());

  // Esc bilan yopish
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  /** HANDLERS **/

  const handleUsername = (e: T) => setMemberNick(e.target.value);
  const handlePhone = (e: T) => setMemberPhone(e.target.value);
  const handlePassword = (e: T) => setMemberPassword(e.target.value);

  // rasm tanlanganda: turini tekshiramiz va oldindan ko'rsatamiz
  const handleImage = (e: T) => {
    const file: File | undefined = e.target.files?.[0];
    if (!file) return;
    const validateImageTypes = ["image/jpg", "image/jpeg", "image/png"];
    if (!validateImageTypes.includes(file.type)) {
      sweetErrorHandling(new Error(Messages.error5)).then();
      return;
    }
    setMemberImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handlePasswordKeyDown = (e: T) => {
    if (e.key === "Enter") {
      if (signupOpen) handleSignupRequest().then();
      if (loginOpen) handleLoginRequest().then();
    }
  };

  const handleSignupRequest = async () => {
    try {
      // 3 ta maydon ham to'ldirilganini tekshiramiz
      const isFulfill = memberNick !== "" && memberPhone !== "" && memberPassword !== "";
      if (!isFulfill) throw new Error(Messages.error3);

      const signupInput: MemberInput = {
        memberNick: memberNick,
        memberPhone: memberPhone,
        memberPassword: memberPassword,
      };

      const member = new MemberService();
      const result = await member.signup(signupInput, memberImage);

      setAuthMember(result);
      setMemberImage(null);
      setImagePreview("");
      handleSignupClose();
    } catch (err) {
      console.log(err);
      handleSignupClose();
      sweetErrorHandling(err).then();
    }
  };

  const handleLoginRequest = async () => {
    try {
      const isFulfill = memberNick !== "" && memberPassword !== "";
      if (!isFulfill) throw new Error(Messages.error3);

      const loginInput: LoginInput = { memberNick, memberPassword };
      const member = new MemberService();
      const result = await member.login(loginInput);

      setAuthMember(result);
      handleLoginClose();
    } catch (err) {
      console.log(err);
      handleLoginClose();
      sweetErrorHandling(err).then();
    }
  };

  const switchMode = () => {
    if (signupOpen) {
      setSignupOpen(false);
      setLoginOpen(true);
    } else {
      setLoginOpen(false);
      setSignupOpen(true);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true" aria-labelledby="auth-title">
      <div data-clickable className="fade-in absolute inset-0 bg-ink/50" onClick={close} />

      <div className="fade-in relative grid w-full max-w-3xl overflow-hidden bg-paper md:grid-cols-2">
        {/* chap: manzara */}
        <div className="grain relative hidden min-h-[460px] md:block">
          <Hills className="absolute inset-0 h-full w-full" />
          <p className="display absolute inset-x-0 bottom-10 text-center text-6xl text-paper">Velora</p>
        </div>

        {/* o'ng: forma */}
        <div className="relative p-8 sm:p-10">
          <button type="button" aria-label={t("auth.close")} onClick={close} className="absolute right-5 top-5 text-stone hover:text-ink">
            <X size={20} strokeWidth={1.4} />
          </button>

          <h2 id="auth-title" className="font-serif text-4xl">
            {signupOpen ? t("auth.signupTitle") : t("auth.loginTitle")}
          </h2>
          <p className="mt-2 text-sm text-stone">
            {signupOpen ? t("auth.signupText") : t("auth.loginText")}
          </p>

          <div className="mt-8 space-y-4">
            {signupOpen && (
              <label className="flex w-fit items-center gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-card ring-1 ring-line">
                  {imagePreview ? (
                    <img src={imagePreview} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Camera size={18} strokeWidth={1.4} className="text-stone" />
                  )}
                </span>
                <span className="text-[13px]">
                  <span className="underline underline-offset-4">{imagePreview ? t("auth.changePhoto") : t("auth.addPhoto")}</span>
                  <span className="block text-[12px] text-stone">{t("auth.photoHint")}</span>
                </span>
                <input type="file" accept="image/jpeg, image/png" onChange={handleImage} hidden />
              </label>
            )}
            <div>
              <label htmlFor="auth-nick" className="mb-1.5 block text-[12px] text-stone">{t("auth.username")}</label>
              <input id="auth-nick" className="field" autoComplete="username" value={memberNick} onChange={handleUsername} />
            </div>
            {signupOpen && (
              <div>
                <label htmlFor="auth-phone" className="mb-1.5 block text-[12px] text-stone">{t("auth.phone")}</label>
                <input id="auth-phone" className="field" autoComplete="tel" placeholder="010 1234 5678" value={memberPhone} onChange={handlePhone} />
              </div>
            )}
            <div>
              <label htmlFor="auth-password" className="mb-1.5 block text-[12px] text-stone">{t("auth.password")}</label>
              <input
                id="auth-password"
                type="password"
                className="field"
                autoComplete={signupOpen ? "new-password" : "current-password"}
                value={memberPassword}
                onChange={handlePassword}
                onKeyDown={handlePasswordKeyDown}
              />
            </div>
          </div>

          <button
            type="button"
            className="btn-ink mt-8 w-full"
            onClick={signupOpen ? handleSignupRequest : handleLoginRequest}
          >
            {signupOpen ? t("auth.createAccount") : t("auth.login")}
          </button>

          <p className="mt-6 text-center text-[13px] text-stone">
            {signupOpen ? t("auth.haveAccount") : t("auth.newHere")}{" "}
            <button type="button" onClick={switchMode} className="text-ink underline underline-offset-4">
              {signupOpen ? t("auth.login") : t("auth.createLink")}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
