import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { Link, useHistory } from "react-router-dom";
import { MapPin } from "lucide-react";
import { Settings } from "./Settings";
import { useGlobals } from "../../components/hooks/useGlobals";
import MemberService from "../../services/MemberService";

export default function UserPage() {
  const history = useHistory();
  const { authMember, setAuthMember } = useGlobals();
  const { t } = useTranslation();

  useEffect(() => {
    if (!authMember) history.push("/");
  }, [authMember]);

  // sahifa ochilganda ballar va boshqa ma'lumotlarni bazadan yangilaymiz
  useEffect(() => {
    if (!authMember) return;
    const member = new MemberService();
    member
      .getMemberDetail()
      .then((data) => setAuthMember(data))
      .catch((err) => console.log(err));
  }, []);

  if (!authMember) return null;

  return (
    <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pb-24 pt-28 sm:px-8 lg:grid-cols-[320px_1fr]">
      <aside>
        <p className="text-[11px] uppercase tracking-[0.14em] text-stone">{t("user.eyebrow")}</p>
        <h1 className="display mt-3 text-6xl sm:text-7xl">{authMember.memberNick}</h1>
        {authMember.memberDesc && (
          <p className="mt-6 text-[14px] leading-relaxed text-stone">{authMember.memberDesc}</p>
        )}
        <dl className="mt-8">
          <div className="spec-row">
            <dt>{t("user.phone")}</dt>
            <dd>{authMember.memberPhone}</dd>
          </div>
          <div className="spec-row">
            <dt>{t("user.points")}</dt>
            <dd>{authMember.memberPoints}</dd>
          </div>
          <div className="spec-row">
            <dt>{t("user.address")}</dt>
            <dd className="flex gap-2">
              <MapPin size={14} strokeWidth={1.4} className="mt-0.5 shrink-0 text-stone" />
              {authMember.memberAddress || t("user.notAdded")}
            </dd>
          </div>
        </dl>
        <Link to="/orders" className="link-quiet mt-8 inline-block">
          {t("user.seeOrders")}
        </Link>
      </aside>

      <section>
        <h2 className="mb-6 font-serif text-3xl">{t("user.details")}</h2>
        <Settings />
      </section>
    </div>
  );
}
