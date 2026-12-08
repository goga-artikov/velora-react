import { useTranslation } from "react-i18next";
import { useState } from "react";
import { useGlobals } from "../../components/hooks/useGlobals";
import { Messages, serverApi } from "../../../lib/config";
import { MemberUpdateInput } from "../../../lib/types/member";
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";
import MemberService from "../../services/MemberService";
import { T } from "../../../lib/types/common";

export function Settings() {
  const { authMember, setAuthMember } = useGlobals();
  const { t } = useTranslation();
  const [memberImage, setMemberImage] = useState<string>(
    authMember?.memberImage ? `${serverApi}/${authMember.memberImage}` : "",
  );
  const [memberUpdateInput, setMemberUpdateInput] = useState<MemberUpdateInput>({
    memberNick: authMember?.memberNick,
    memberPhone: authMember?.memberPhone,
    memberAddress: authMember?.memberAddress,
    memberDesc: authMember?.memberDesc,
    memberImage: authMember?.memberImage,
  });

  /** HANDLERS **/
  const memberNickHandler = (e: T) => {
    memberUpdateInput.memberNick = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };
  const memberPhoneHandler = (e: T) => {
    memberUpdateInput.memberPhone = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };
  const memberAddressHandler = (e: T) => {
    memberUpdateInput.memberAddress = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };
  const memberDescriptionHandler = (e: T) => {
    memberUpdateInput.memberDesc = e.target.value;
    setMemberUpdateInput({ ...memberUpdateInput });
  };

  const handleSubmitButton = async () => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      if (
        memberUpdateInput.memberNick === "" ||
        memberUpdateInput.memberPhone === "" ||
        memberUpdateInput.memberAddress === "" ||
        memberUpdateInput.memberDesc === ""
      ) {
        throw new Error(Messages.error3);
      }
      const memberService = new MemberService();
      const updatedMember = await memberService.updateMember(memberUpdateInput);
      setAuthMember(updatedMember);
      await sweetTopSmallSuccessAlert(t("alerts.saved"), 900);
    } catch (err) {
      console.log(err);
      await sweetErrorHandling(err);
    }
  };

  const memberImageViewer = (e: T) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validateImageTypes = ["image/jpg", "image/jpeg", "image/png"];
    if (!validateImageTypes.includes(file.type)) {
      sweetErrorHandling(Messages.error5).then();
      return;
    }

    memberUpdateInput.memberImage = file;
    setMemberUpdateInput({ ...memberUpdateInput });
    setMemberImage(URL.createObjectURL(file));
  };

  return (
    <div className="border border-line bg-card p-6 sm:p-10">
      <div className="flex flex-col gap-6 border-b border-line pb-8 sm:flex-row sm:items-center">
        <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full bg-paper ring-1 ring-line">
          {memberImage ? (
            <img src={memberImage} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="grid h-full w-full place-items-center font-serif text-4xl">
              {authMember?.memberNick.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <p className="text-sm">{t("user.photo")}</p>
          <p className="mt-1 text-[12px] text-stone">{t("user.photoHint")}</p>
          <label className="btn-line mt-4 cursor-pointer px-5 py-2.5">
            {t("user.upload")}
            <input type="file" accept="image/jpeg, image/png" onChange={memberImageViewer} hidden />
          </label>
        </div>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="set-nick" className="mb-1.5 block text-[12px] text-stone">{t("user.username")}</label>
          <input id="set-nick" className="field" value={memberUpdateInput.memberNick ?? ""} onChange={memberNickHandler} />
        </div>
        <div>
          <label htmlFor="set-phone" className="mb-1.5 block text-[12px] text-stone">{t("user.phoneNumber")}</label>
          <input id="set-phone" className="field" value={memberUpdateInput.memberPhone ?? ""} onChange={memberPhoneHandler} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="set-address" className="mb-1.5 block text-[12px] text-stone">{t("user.deliveryAddress")}</label>
          <input
            id="set-address"
            className="field"
            placeholder={t("user.addressPh")}
            value={memberUpdateInput.memberAddress ?? ""}
            onChange={memberAddressHandler}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="set-desc" className="mb-1.5 block text-[12px] text-stone">{t("user.about")}</label>
          <textarea
            id="set-desc"
            rows={4}
            className="field resize-none"
            placeholder={t("user.aboutPh")}
            value={memberUpdateInput.memberDesc ?? ""}
            onChange={memberDescriptionHandler}
          />
        </div>
      </div>

      <div className="mt-8 flex justify-end">
        <button type="button" className="btn-ink" onClick={handleSubmitButton}>
          {t("user.save")}
        </button>
      </div>
    </div>
  );
}
