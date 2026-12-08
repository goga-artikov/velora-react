import React from "react";
import { Box, Button, Container, Stack } from "@mui/material";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import { useHistory } from "react-router-dom";

export default function Advertisement() {
  const history = useHistory();

  return (
    <div className={"ads-frame"}>
      <Container>
        <Stack className={"ads-card"}>
          <Box className={"ads-text"}>
            <h2>The gift of scent</h2>
            <p>
              Not sure what they wear? Our niche collection is a safe place to start,
              and every order over $100 ships free.
            </p>
            <Button
              variant={"outlined"}
              className={"outline-pill light"}
              endIcon={<NorthEastIcon />}
              onClick={() => history.push("/products?collection=NICHE")}
            >
              Shop niche perfumes
            </Button>
          </Box>
          <Box className={"ads-ribbon"} aria-hidden="true" />
        </Stack>
      </Container>
    </div>
  );
}
