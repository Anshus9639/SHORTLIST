export type AuthFieldErrors = Record<string, string[]>;

export type AuthActionState = {
  status: "idle" | "error" | "success";
  message?: string;
  fieldErrors?: AuthFieldErrors;
  /** Present on signup success so the UI can confirm which inbox to check. */
  email?: string;
};
