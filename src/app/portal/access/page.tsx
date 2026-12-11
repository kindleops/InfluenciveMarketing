import { SignInScreen } from "@/components/account/SignInScreen";

export const metadata = { title: "Sign in" };

/** Client sign-in (kept at this address for existing links); the public address is /sign-in. */
export default function AccessPage() {
  return <SignInScreen />;
}
