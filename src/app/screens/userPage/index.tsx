import React, { useEffect } from "react";
import { Box, Container, Stack } from "@mui/material";
import { useHistory } from "react-router-dom";
import { Settings } from "./Settings";
import { useGlobals } from "../../components/hooks/useGlobals";
import { memberImage } from "../../../lib/config";
import "../../../css/userPage.css";

export default function UserPage() {
  const history = useHistory();
  const { authMember } = useGlobals();

  useEffect(() => {
    if (!authMember) history.push("/");
  }, [authMember]);

  if (!authMember) return null;

  return (
    <div className={"user-page"}>
      <Container>
        <Stack className={"my-page-frame"}>
          <Stack className={"my-page-left"}>
            <h1 className={"page-title"}>My page</h1>
            <Box className={"menu-content"}>
              <Settings />
            </Box>
          </Stack>

          <Stack className={"my-page-right"}>
            <Box className={"order-info-box"}>
              <Stack className={"member-box"}>
                <img src={memberImage(authMember.memberImage)} className={"order-user-avatar"} alt="" />
                <span className={"order-user-name"}>{authMember.memberNick}</span>
                <span className={"order-user-prof"}>{authMember.memberPoints} points</span>
                <span className={"user-desc"}>{authMember.memberDesc || "No description yet."}</span>
              </Stack>
            </Box>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
