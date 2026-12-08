import { useEffect } from "react";
import { Link, useHistory } from "react-router-dom";
import { MapPin } from "lucide-react";
import { Settings } from "./Settings";
import { useGlobals } from "../../components/hooks/useGlobals";

export default function UserPage() {
  const history = useHistory();
  const { authMember } = useGlobals();

  useEffect(() => {
    if (!authMember) history.push("/");
  }, [authMember]);

  if (!authMember) return null;

  return (
    <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pb-24 pt-28 sm:px-8 lg:grid-cols-[320px_1fr]">
      <aside>
        <p className="text-[11px] uppercase tracking-[0.14em] text-stone">My page</p>
        <h1 className="display mt-3 text-6xl sm:text-7xl">{authMember.memberNick}</h1>
        {authMember.memberDesc && (
          <p className="mt-6 text-[14px] leading-relaxed text-stone">{authMember.memberDesc}</p>
        )}
        <dl className="mt-8">
          <div className="spec-row">
            <dt>Phone</dt>
            <dd>{authMember.memberPhone}</dd>
          </div>
          <div className="spec-row">
            <dt>Points</dt>
            <dd>{authMember.memberPoints}</dd>
          </div>
          <div className="spec-row">
            <dt>Address</dt>
            <dd className="flex gap-2">
              <MapPin size={14} strokeWidth={1.4} className="mt-0.5 shrink-0 text-stone" />
              {authMember.memberAddress || "Not added yet"}
            </dd>
          </div>
        </dl>
        <Link to="/orders" className="link-quiet mt-8 inline-block">
          See my orders
        </Link>
      </aside>

      <section>
        <h2 className="mb-6 font-serif text-3xl">Account details</h2>
        <Settings />
      </section>
    </div>
  );
}
