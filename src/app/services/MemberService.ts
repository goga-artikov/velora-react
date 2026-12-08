import axios from "axios";
import { serverApi } from "../../lib/config";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberUpdateInput,
} from "../../lib/types/member";

class MemberService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getTopUsers(): Promise<Member[]> {
    try {
      const url = this.path + "/member/top-users";
      const result = await axios.get(url);
      console.log("getTopUsers:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getTopUsers", err);
      throw err;
    }
  }

  /**
   * Roli: Do'kon (admin) ma'lumotlarini serverdan olish.
   */
  public async getAdmin(): Promise<Member> {
    try {
      const url = this.path + "/member/admin";
      const result = await axios.get(url);
      console.log("getAdmin:", result);

      const admin: Member = result.data;
      return admin;
    } catch (err) {
      console.log("Error, getAdmin", err);
      throw err;
    }
  }

  public async signup(input: MemberInput, image?: File | null): Promise<Member> {
    try {
      const url = this.path + "/member/signup";
      // rasm bo'lsa FormData (multipart), bo'lmasa oddiy JSON
      let body: MemberInput | FormData = input;
      if (image) {
        const formData = new FormData();
        formData.append("memberNick", input.memberNick);
        formData.append("memberPhone", input.memberPhone);
        formData.append("memberPassword", input.memberPassword);
        formData.append("memberImage", image);
        body = formData;
      }
      const result = await axios.post(url, body, { withCredentials: true });
      console.log("signup:", result);

      const member: Member = result.data.member;
      console.log("member:", member);
      localStorage.setItem("memberData", JSON.stringify(member));

      return member;
    } catch (err) {
      console.log("Error, signup:", err);
      throw err;
    }
  }

  public async login(input: LoginInput): Promise<Member> {
    try {
      const url = this.path + "/member/login";
      const result = await axios.post(url, input, { withCredentials: true });
      const member: Member = result.data.member;
      localStorage.setItem("memberData", JSON.stringify(member));
      return member;
    } catch (err) {
      console.log("Error, login:", err);
      throw err;
    }
  }

  public async logout(): Promise<boolean> {
    try {
      const url = this.path + "/member/logout";
      const result = await axios.post(url, {}, { withCredentials: true });
      console.log("logout:", result);

      localStorage.removeItem("memberData");
      return result.data.logout;
    } catch (err) {
      console.log("Error, logout:", err);
      throw err;
    }
  }

  /** Bazadagi eng so'nggi ma'lumot (masalan, to'lovdan keyin oshgan ball) */
  public async getMemberDetail(): Promise<Member> {
    try {
      const result = await axios.get(`${this.path}/member/detail`, { withCredentials: true });
      const member: Member = result.data;
      localStorage.setItem("memberData", JSON.stringify(member));
      return member;
    } catch (err) {
      console.log("Error, getMemberDetail:", err);
      throw err;
    }
  }

  public async updateMember(input: MemberUpdateInput): Promise<Member> {
    try {
      const formData = new FormData();
      formData.append("memberNick", input.memberNick || "");
      formData.append("memberPhone", input.memberPhone || "");
      formData.append("memberAddress", input.memberAddress || "");
      formData.append("memberDesc", input.memberDesc || "");
      if (input.memberImage instanceof File) {
        formData.append("memberImage", input.memberImage);
      } else {
        formData.append("memberImage", input.memberImage || "");
      }

      const result = await axios.post(`${this.path}/member/update`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      console.log("updateMember:", result);

      const member: Member = result.data;
      localStorage.setItem("memberData", JSON.stringify(member));
      return member;
    } catch (err) {
      console.log("Error, updateMember:", err);
      throw err;
    }
  }
}

export default MemberService;
