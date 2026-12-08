import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveTopUsers } from "./selector";
import { Member } from "../../../lib/types/member";
import { serverApi } from "../../../lib/config";
import SectionHeading from "../../components/product/SectionHeading";

const topUsersRetriever = createSelector(retrieveTopUsers, (topUsers) => ({ topUsers }));

/** Avatar: rasm bo'lsa rasm, bo'lmasa ismning bosh harfi (yashil fonda) */
function Avatar({ member, className }: { member: Member; className: string }) {
  return (
    <div className={`overflow-hidden bg-moss text-paper ${className}`}>
      {member.memberImage ? (
        <img src={`${serverApi}/${member.memberImage}`} alt="" className="h-full w-full object-cover" />
      ) : (
        <span className="grid h-full w-full place-items-center font-serif font-light leading-none">
          {member.memberNick.charAt(0).toUpperCase()}
        </span>
      )}
    </div>
  );
}

/** TOP USERS: eng ko'p ball to'plagan faol mijozlar */
export default function TopUsers() {
  const { topUsers } = useSelector(topUsersRetriever);
  const { t } = useTranslation();
  const [leader, ...others] = topUsers;
  const maxPoints = leader?.memberPoints || 1; // chiziq uzunligi liderga nisbatan

  return (
    <section className="border-t border-line bg-card">
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:py-28">
        <SectionHeading title={t("top.title")} note={t("top.note")} />

        {!leader ? (
          <p className="border-t border-line py-16 text-center text-stone">
            {t("top.empty")}
          </p>
        ) : (
          <div className="grid gap-10 border-t border-line pt-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
            {/* 1-o'rin: katta portret */}
            <article className="grid grid-cols-[auto_1fr] gap-6 sm:gap-8">
              <Avatar member={leader} className="aspect-[4/5] w-36 text-7xl sm:w-48 sm:text-8xl" />
              <div className="flex flex-col">
                <p className="text-[12px] text-stone">{t("top.first")}</p>
                <p className="mt-2 font-serif text-5xl leading-none sm:text-6xl">{leader.memberNick}</p>
                {leader.memberDesc && (
                  <p className="mt-4 font-serif text-xl italic leading-snug text-ink/80">“{leader.memberDesc}”</p>
                )}
                <p className="mt-auto pt-6 text-[13px]">
                  <span className="font-serif text-3xl">{leader.memberPoints}</span>
                  <span className="ml-2 text-stone">{t("top.points")}</span>
                </p>
              </div>
            </article>

            {/* qolganlar: ingichka chiziqli ro'yxat */}
            {others.length > 0 && (
              <ol className="divide-y divide-line border-y border-line" start={2}>
                {others.map((member: Member, index: number) => (
                  <li key={member._id} className="grid grid-cols-[2rem_auto_1fr_auto] items-center gap-4 py-5 sm:gap-6">
                    <span className="font-serif text-2xl italic text-stone">{index + 2}</span>
                    <Avatar member={member} className="h-12 w-12 rounded-full text-2xl" />
                    <div className="min-w-0">
                      <p className="truncate font-serif text-2xl leading-tight">{member.memberNick}</p>
                      {member.memberDesc && (
                        <p className="mt-0.5 truncate text-[13px] text-stone">{member.memberDesc}</p>
                      )}
                    </div>
                    <div className="w-24 text-right sm:w-32">
                      <p className="text-[13px]">
                        {member.memberPoints} <span className="text-stone">{t("top.pts")}</span>
                      </p>
                      <div className="mt-2 h-px bg-line">
                        <div className="ml-auto h-px bg-ink" style={{ width: `${(member.memberPoints / maxPoints) * 100}%` }} />
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
