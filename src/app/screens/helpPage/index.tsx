import React, { SyntheticEvent, useState } from "react";
import { Box, Container, Stack } from "@mui/material";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import TabPanel from "@mui/lab/TabPanel";
import TabContext from "@mui/lab/TabContext";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { faq } from "../../../lib/data/faq";
import { terms } from "../../../lib/data/terms";
import "../../../css/help.css";

export default function HelpPage() {
  const [value, setValue] = useState("1");

  /** HANDLERS **/
  const handleChange = (e: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  return (
    <div className={"help-page"}>
      <Container className={"help-container"}>
        <h1 className={"page-title"}>Help</h1>
        <TabContext value={value}>
          <Box className={"help-menu"}>
            <Tabs value={value} onChange={handleChange} aria-label="Help sections" className={"table_list"}>
              <Tab label="Questions" value={"1"} />
              <Tab label="Rules" value={"2"} />
              <Tab label="Contact" value={"3"} />
            </Tabs>
          </Box>
          <Stack className={"help-main-content"}>
            <TabPanel value={"1"}>
              <Stack className={"accordion-menu"}>
                {faq.map((item, index) => (
                  <Accordion key={item.question} disableGutters elevation={0} className={"help-accordion"}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />} aria-controls={`faq-${index}`} id={`faq-${index}-header`}>
                      <b>{item.question}</b>
                    </AccordionSummary>
                    <AccordionDetails>
                      <p>{item.answer}</p>
                    </AccordionDetails>
                  </Accordion>
                ))}
              </Stack>
            </TabPanel>
            <TabPanel value={"2"}>
              <ol className={"rules-list"}>
                {terms.map((term) => (
                  <li key={term}>{term}</li>
                ))}
              </ol>
            </TabPanel>
            <TabPanel value={"3"}>
              <Stack className={"contact-box"}>
                <b>Velora store</b>
                <p>Gangnam-gu, Seoul</p>
                <p>Come to the store to try a perfume before you buy it, or read the Questions tab for orders and delivery.</p>
              </Stack>
            </TabPanel>
          </Stack>
        </TabContext>
      </Container>
    </div>
  );
}
