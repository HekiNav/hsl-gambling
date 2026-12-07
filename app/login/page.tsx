"use client"
import { useState } from "react";
import PageCard from "../components/pageCard";
import { SignupForm } from "../ui/signup";
import { LoginForm } from "../ui/login";
import Button from "../components/button";

export default function LoginPage() {
    const [signUp, setSignUp] = useState<boolean>(false)
    return <>
        <PageCard>

            {signUp ? <>
                <h1 className="text-g font-medium text-3xl font-round mb-8">Sign up</h1>
                <SignupForm></SignupForm>
            </> : <>
                <h1 className="text-g font-medium text-3xl font-round mb-8">Log in</h1>
                <LoginForm></LoginForm>
            </>}
        </PageCard>
        <div className="mx-auto w-100 text-center font-round">
            {signUp ? <p>Already have an account?</p> : <p>No account yet?</p>}
            <Button className="mt-4 bg-white text-blue! border-30 border-1" onClick={() => setSignUp(!signUp)}>{signUp ? "Log in" : "Create account"}</Button>
        </div>
    </>
}