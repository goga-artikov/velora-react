import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveTopUsers } from "./selector";
import { Member } from "../../../lib/types/member";
import { serverApi } from "../../../lib/config";
import SectionHeading from "../../components/product/SectionHeading";
import { PerfumeIcon } from "../../components/icons/PerfumeIcon";

const topUsersRetriever = createSelector(retrieveTopUsers, (topUsers) => ({ topUsers }));

/** TOP USERS: eng ko'p ball to'plagan faol mijozlar */
export default function TopUsers() {
  const { topUsers } = useSelector(topUsersRetriever);

  return (
    <section className="border-t border-line bg-card">
      <div className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 lg:py-28">
        <SectionHeading title="Top users" note="Customers who collected the most points with their orders." />

        {topUsers.length === 0 ? (
          <p className="border-t border-line py-16 text-center text-stone">
            Customers earn points with every order. The leaders will appear here.
          </p>
        ) : (
          <ol className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {topUsers.map((member: Member, index: number) => (
              <li key={member._id} className="flex flex-col bg-paper p-6">
                <div className="flex items-start justify-between">
                  <div className="h-20 w-20 overflow-hidden rounded-full bg-card ring-1 ring-line">
                    {member.memberImage ? (
                      <img src={`${serverApi}/${member.memberImage}`} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="grid h-full w-full place-items-center font-serif text-3xl">
                        {member.memberNick.charAt(0).toUpperCase()}
                      </span>
                    )}
                  </div>
                  <span className="font-serif text-4xl leading-none text-stone/60">{index + 1}</span>
                </div>
                <p className="mt-6 font-serif text-3xl leading-tight">{member.memberNick}</p>
                {member.memberDesc && (
                  <p className="mt-2 line-clamp-2 text-[13px] leading-relaxed text-stone">{member.memberDesc}</p>
                )}
                <p className="mt-auto flex items-center gap-2 pt-6 text-[12px]">
                  <PerfumeIcon size={16} strokeWidth={1.5} />
                  {member.memberPoints} points
                </p>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  );
}
