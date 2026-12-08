import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Link } from "react-router-dom";
import { useGlobals } from "../hooks/useGlobals";

export default function Footer() {
  const { authMember } = useGlobals();

  return (
    <div className={"footer"}>
      <Container>
        <Stack className={"footer-top"}>
          <Stack className={"footer-brand"}>
            <span className={"brand-logo light"}>
              <b>Vel</b>ora
            </span>
            <p>
              Original perfumes from the great houses, delivered to your door. Free
              delivery on orders over $100.
            </p>
          </Stack>

          <Stack className={"footer-cols"}>
            <Stack className={"footer-col"}>
              <span className={"footer-title"}>Shop</span>
              <Link to={"/products?collection=MEN"}>For him</Link>
              <Link to={"/products?collection=WOMEN"}>For her</Link>
              <Link to={"/products?collection=UNISEX"}>Unisex</Link>
              <Link to={"/products?collection=NICHE"}>Niche</Link>
            </Stack>
            <Stack className={"footer-col"}>
              <span className={"footer-title"}>Account</span>
              {authMember && <Link to={"/orders"}>Orders</Link>}
              {authMember && <Link to={"/member-page"}>My page</Link>}
              <Link to={"/help"}>Help</Link>
            </Stack>
            <Stack className={"footer-col"}>
              <span className={"footer-title"}>Contact</span>
              <span>Gangnam-gu, Seoul</span>
              <Link to={"/help"}>Questions and answers</Link>
            </Stack>
          </Stack>
        </Stack>
        <Box className={"footer-bottom"}>© {new Date().getFullYear()} Velora. All rights reserved.</Box>
      </Container>
    </div>
  );
}
