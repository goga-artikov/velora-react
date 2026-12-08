import React, { useState } from "react";
import { Box, Button, Stack } from "@mui/material";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import { useGlobals } from "../../components/hooks/useGlobals";
import { MemberUpdateInput } from "../../../lib/types/member";
import { T } from "../../../lib/types/common";
import { Messages, memberImage as memberImagePath } from "../../../lib/config";
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from "../../../lib/sweetAlert";
import MemberService from "../../services/MemberService";

export function Settings() {
  const { authMember, setAuthMember } = useGlobals();
  const [memberImage, setMemberImage] = useState<string>(memberImagePath(authMember?.memberImage));
  const [memberUpdateInput, setMemberUpdateInput] = useState<MemberUpdateInput>({
    memberNick: authMember?.memberNick,
    memberPhone: authMember?.memberPhone,
    memberAddress: authMember?.memberAddress,
    memberDesc: authMember?.memberDesc,
    memberImage: authMember?.memberImage,
  });

  /** HANDLERS **/

  const inputHandler = (field: keyof MemberUpdateInput) => (e: T) => {
    setMemberUpdateInput({ ...memberUpdateInput, [field]: e.target.value });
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

      const member = new MemberService();
      const result = await member.updateMember(memberUpdateInput);
      setAuthMember(result);

      await sweetTopSmallSuccessAlert("Saved", 700);
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  const memberImageViewer = (e: T) => {
    const file = e.target.files[0];
    if (!file) return;
    const fileType = file.type;
    const validateImageTypes = ["image/jpg", "image/jpeg", "image/png"];

    if (!validateImageTypes.includes(fileType)) {
      sweetErrorHandling(new Error(Messages.error5)).then();
    } else {
      setMemberUpdateInput({ ...memberUpdateInput, memberImage: file });
      setMemberImage(URL.createObjectURL(file));
    }
  };

  return (
    <Box className={"settings"}>
      <Stack className={"member-media-frame"}>
        <img src={memberImage} className={"mb-image"} alt="" />
        <Stack className={"media-change-box"}>
          <span>Profile photo</span>
          <p>JPG, JPEG or PNG</p>
          <Button component="label" variant={"outlined"} className={"outline-pill"} startIcon={<CloudUploadOutlinedIcon />}>
            Upload
            <input type="file" hidden accept="image/png, image/jpeg, image/jpg" onChange={memberImageViewer} />
          </Button>
        </Stack>
      </Stack>

      <Stack className={"input-frame"}>
        <label className={"long-input"}>
          <span className={"spec-label"}>Nickname</span>
          <input className={"spec-input"} type="text" value={memberUpdateInput.memberNick ?? ""} onChange={inputHandler("memberNick")} />
        </label>
        <Stack className={"short-inputs"}>
          <label className={"short-input"}>
            <span className={"spec-label"}>Phone</span>
            <input className={"spec-input"} type="text" value={memberUpdateInput.memberPhone ?? ""} onChange={inputHandler("memberPhone")} />
          </label>
          <label className={"short-input"}>
            <span className={"spec-label"}>Address</span>
            <input className={"spec-input"} type="text" placeholder="Where should we deliver?" value={memberUpdateInput.memberAddress ?? ""} onChange={inputHandler("memberAddress")} />
          </label>
        </Stack>
        <label className={"long-input"}>
          <span className={"spec-label"}>About you</span>
          <textarea className={"spec-textarea"} placeholder="Your favourite notes, for example" value={memberUpdateInput.memberDesc ?? ""} onChange={inputHandler("memberDesc")} />
        </label>
      </Stack>

      <Box className={"save-box"}>
        <Button variant={"contained"} className={"save-button"} onClick={handleSubmitButton}>
          Save changes
        </Button>
      </Box>
    </Box>
  );
}
