import i18n from "./i18n";
export const serverApi: string = `${import.meta.env.VITE_API_URL}`;

// Xabarlar tanlangan tilda qaytadi (getter har safar i18n'dan o'qiydi)
export const Messages = {
  get error1() { return i18n.t("errors.e1"); },
  get error2() { return i18n.t("errors.e2"); },
  get error3() { return i18n.t("errors.e3"); },
  get error4() { return i18n.t("errors.e4"); },
  get error5() { return i18n.t("errors.e5"); },
};
