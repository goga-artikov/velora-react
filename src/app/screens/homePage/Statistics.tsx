import React from "react";
import { Container, Stack } from "@mui/material";
import Divider from "../../components/divider";

const stats = [
  { value: "16", label: "Original perfumes" },
  { value: "4", label: "Collections" },
  { value: "$100", label: "Free delivery from" },
  { value: "1 pt", label: "For every paid order" },
];

export default function Statistics() {
  return (
    <div className={"static-frame"}>
      <Container>
        <Stack className={"info"}>
          {stats.map((stat, index) => (
            <React.Fragment key={stat.label}>
              {index !== 0 && <Divider height="48" width="1" bg="#e6e4e1" />}
              <Stack className={"static-box"}>
                <span className={"static-num"}>{stat.value}</span>
                <span className={"static-text"}>{stat.label}</span>
              </Stack>
            </React.Fragment>
          ))}
        </Stack>
      </Container>
    </div>
  );
}
