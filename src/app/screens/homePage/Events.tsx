import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, { Autoplay, Pagination } from "swiper";
import "swiper/css";
import "swiper/css/pagination";
import { CssVarsProvider } from "@mui/joy/styles";
import Card from "@mui/joy/Card";
import Typography from "@mui/joy/Typography";
import { plans } from "../../../lib/data/plans";

SwiperCore.use([Autoplay, Pagination]);

export default function Events() {
  return (
    <div className={"events-frame"}>
      <Container>
        <Stack className={"section-head"}>
          <Box>
            <h2 className={"category-title"}>At Velora</h2>
            <p className={"category-sub"}>What is happening in the store and online.</p>
          </Box>
        </Stack>
        <CssVarsProvider>
          <Swiper
            className={"events-info"}
            slidesPerView={1.15}
            spaceBetween={20}
            breakpoints={{ 700: { slidesPerView: 2.2 }, 1100: { slidesPerView: 3 } }}
            pagination={{ clickable: true }}
            autoplay={{ delay: 4000, disableOnInteraction: true }}
          >
            {plans.map((plan) => (
              <SwiperSlide key={plan.title}>
                <Card variant="plain" className={`event-card tone-${plan.tone}`}>
                  <Typography level="body-xs" className={"event-date"}>
                    {plan.date}
                  </Typography>
                  <Typography level="h4" className={"event-title"}>
                    {plan.title}
                  </Typography>
                  <Typography level="body-sm" className={"event-desc"}>
                    {plan.desc}
                  </Typography>
                  <Stack className={"event-meta"}>
                    <span>{plan.author}</span>
                    <span>{plan.location}</span>
                  </Stack>
                </Card>
              </SwiperSlide>
            ))}
          </Swiper>
        </CssVarsProvider>
      </Container>
    </div>
  );
}
