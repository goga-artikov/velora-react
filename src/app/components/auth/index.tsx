import React, { useState } from "react";
import { Backdrop, Box, Fab, Fade, Modal, Stack, TextField } from "@mui/material";
import LoginIcon from "@mui/icons-material/Login";
import { T } from "../../../lib/types/common";
import MemberService from "../../services/MemberService";
import { LoginInput, MemberInput } from "../../../lib/types/member";
import { Messages } from "../../../lib/config";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { useGlobals } from "../hooks/useGlobals";

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
  setSignupOpen: (isOpen: boolean) => void;
  setLoginOpen: (isOpen: boolean) => void;
}

export default function AuthenticationModal(props: AuthenticationModalProps) {
  const { signupOpen, loginOpen, handleSignupClose, handleLoginClose, setSignupOpen, setLoginOpen } = props;
  const { setAuthMember } = useGlobals();
  const [memberNick, setMemberNick] = useState<string>("");
  const [memberPhone, setMemberPhone] = useState<string>("");
  const [memberPassword, setMemberPassword] = useState<string>("");

  /** HANDLERS **/

  const handleUsername = (e: T) => setMemberNick(e.target.value);
  const handlePhone = (e: T) => setMemberPhone(e.target.value);
  const handlePassword = (e: T) => setMemberPassword(e.target.value);

  const handlePasswordKeyDown = (e: T) => {
    if (e.key === "Enter") {
      if (signupOpen) handleSignupRequest().then();
      if (loginOpen) handleLoginRequest().then();
    }
  };

  // login <-> signup oynasini almashtirish
  const switchToSignup = () => {
    handleLoginClose();
    setSignupOpen(true);
  };
  const switchToLogin = () => {
    handleSignupClose();
    setLoginOpen(true);
  };

  const handleSignupRequest = async () => {
    try {
      const isFulfill = memberNick !== "" && memberPhone !== "" && memberPassword !== "";
      if (!isFulfill) throw new Error(Messages.error3);

      const signupInput: MemberInput = {
        memberNick: memberNick,
        memberPhone: memberPhone,
        memberPassword: memberPassword,
      };

      const member = new MemberService();
      const result = await member.signup(signupInput);

      setAuthMember(result);
      handleSignupClose();
    } catch (err) {
      console.log(err);
      handleSignupClose();
      sweetErrorHandling(err).then();
    }
  };

  const handleLoginRequest = async () => {
    try {
      const isFulfill = memberNick !== "" && memberPassword !== "";
      if (!isFulfill) throw new Error(Messages.error3);

      const loginInput: LoginInput = { memberNick, memberPassword };
      const member = new MemberService();
      const result = await member.login(loginInput);

      setAuthMember(result);
      handleLoginClose();
    } catch (err) {
      console.log(err);
      handleLoginClose();
      sweetErrorHandling(err).then();
    }
  };

  const renderSide = (title: string, text: string) => (
    <Box className={"auth-side"}>
      <span className={"brand-logo light"}>
        <b>Vel</b>ora
      </span>
      <Box>
        <h3>{title}</h3>
        <p>{text}</p>
      </Box>
    </Box>
  );

  return (
    <div>
      <Modal
        aria-labelledby="signup-title"
        className={"auth-modal"}
        open={signupOpen}
        onClose={handleSignupClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 500 }}
      >
        <Fade in={signupOpen}>
          <Stack className={"auth-paper"} direction={"row"}>
            {renderSide("Join Velora", "Every paid order earns you a point. Top members appear on the home page.")}
            <Stack className={"auth-form"}>
              <h2 id="signup-title">Create an account</h2>
              <TextField label="Nickname" variant="outlined" onChange={handleUsername} />
              <TextField label="Phone number" variant="outlined" onChange={handlePhone} />
              <TextField
                label="Password"
                type={"password"}
                variant="outlined"
                onChange={handlePassword}
                onKeyDown={handlePasswordKeyDown}
              />
              <Fab variant="extended" color="primary" className={"auth-submit"} onClick={handleSignupRequest}>
                <LoginIcon sx={{ mr: 1 }} />
                Sign up
              </Fab>
              <button className={"text-link"} onClick={switchToLogin}>
                Already have an account? Log in
              </button>
            </Stack>
          </Stack>
        </Fade>
      </Modal>

      <Modal
        aria-labelledby="login-title"
        className={"auth-modal"}
        open={loginOpen}
        onClose={handleLoginClose}
        closeAfterTransition
        BackdropComponent={Backdrop}
        BackdropProps={{ timeout: 500 }}
      >
        <Fade in={loginOpen}>
          <Stack className={"auth-paper"} direction={"row"}>
            {renderSide("Welcome back", "Log in to order, pay and follow your deliveries.")}
            <Stack className={"auth-form"}>
              <h2 id="login-title">Log in</h2>
              <TextField label="Nickname" variant="outlined" value={memberNick} onChange={handleUsername} />
              <TextField
                label="Password"
                type={"password"}
                variant="outlined"
                value={memberPassword}
                onChange={handlePassword}
                onKeyDown={handlePasswordKeyDown}
              />
              <Fab variant="extended" color="primary" className={"auth-submit"} onClick={handleLoginRequest}>
                <LoginIcon sx={{ mr: 1 }} />
                Log in
              </Fab>
              <button className={"text-link"} onClick={switchToSignup}>
                No account yet? Sign up
              </button>
            </Stack>
          </Stack>
        </Fade>
      </Modal>
    </div>
  );
}
