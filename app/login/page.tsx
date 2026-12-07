"use client"
import { useState } from "react";
import PageCard from "../components/pageCard";
import { SignupForm } from "../ui/signup";
import { LoginForm } from "../ui/login";

export default function LoginPage() {
    const [signUp, setSignUp] = useState<boolean>(false)
    return <PageCard>

        {signUp ? <>
            <h1 className="text-g font-medium">Sign up</h1>
            <SignupForm></SignupForm>
        </> : <>
            <h1 className="text-g font-medium text-3xl font-round">Log in</h1>
            <LoginForm></LoginForm>
        </>}
    </PageCard>
}