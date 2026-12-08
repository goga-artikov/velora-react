import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { CssVarsProvider } from "@mui/joy/styles";
import Card from "@mui/joy/Card";
import CardOverflow from "@mui/joy/CardOverflow";
import AspectRatio from "@mui/joy/AspectRatio";
import Typography from "@mui/joy/Typography";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveTopUsers } from "./selector";
import { Member } from "../../../lib/types/member";
import { memberImage } from "../../../lib/config";

/** REDUX SELECTOR */
const topUsersRetriever = createSelector(retrieveTopUsers, (topUsers) => ({
  topUsers,
}));

export default function ActiveUsers() {
  const { topUsers } = useSelector(topUsersRetriever);

  return (
    <div className={"active-users-frame"}>
      <Container>
        <Stack className={"section-head"}>
          <Box>
            <h2 className={"category-title"}>Top members</h2>
            <p className={"category-sub"}>Members with the most points from paid orders.</p>
          </Box>
        </Stack>
        <CssVarsProvider>
          {topUsers.length !== 0 ? (
            <Box className={"users-grid"}>
              {topUsers.map((member: Member) => (
                <Card key={member._id} variant="plain" className={"user-card"}>
                  <CardOverflow>
                    <AspectRatio ratio="1">
                      <img src={memberImage(member.memberImage)} alt={member.memberNick} loading="lazy" />
                    </AspectRatio>
                  </CardOverflow>
                  <Typography level="title-md" sx={{ mt: 1.5, fontFamily: "Manrope" }}>
                    {member.memberNick}
                  </Typography>
                  <Typography level="body-sm" sx={{ fontFamily: "Manrope", color: "#6b6b6b" }}>
                    {member.memberPoints} points
                  </Typography>
                </Card>
              ))}
            </Box>
          ) : (
            <Box className={"no-data"}>No members yet.</Box>
          )}
        </CssVarsProvider>
      </Container>
    </div>
  );
}
